import { randomUUID } from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { CATEGORIES, cityStats, DEPARTMENT_FOR, findInsights, PRIORITIES, STATUSES, TARGET_HOURS, withNumbers } from '../src/lib/city';
import type { CivicAlert, ProblemStatus, Report } from '../src/types';
import { answerQuestion, assist, duplicates, triage, type Ask } from './ai';
import { openStore } from './store';

class UserError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
const words = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const need = (value: unknown, max: number, name: string) => words(value, max) || fail(`Please fill in: ${name}.`);
function fail(message: string, status = 400): never { throw new UserError(message, status); }
function pick<T extends string>(value: unknown, allowed: readonly T[], name: string): T {
  return allowed.includes(value as T) ? (value as T) : fail(`Unknown ${name}.`);
}
function coordinates(body: any) {
  const { lat, lng } = body ?? {};
  if (typeof lat !== 'number' || typeof lng !== 'number' || Math.abs(lat) > 90 || Math.abs(lng) > 180) fail('Please choose a place on the map.');
  return { lat, lng };
}
/** A photo is a web address or a small picture inside the request. */
function photo(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'string' && value.length < 3_000_000 && (/^https:\/\/\S+$/.test(value) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value))) return value;
  return fail('This photo cannot be used. Please use a JPG, PNG or WebP picture.');
}

export function createApp({ ask = null, dataFile }: { ask?: Ask | null; dataFile?: string } = {}) {
  const store = openStore(dataFile);
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // There is no login, so other websites must not be able to change the data or use your API key.
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    let ok = !origin;
    try { ok ||= new URL(origin!).host === req.headers.host; } catch { /* not a valid address */ }
    if (!ok || req.headers['sec-fetch-site'] === 'cross-site') return void res.status(403).json({ error: 'Requests from other websites are not allowed.' });
    next();
  });

  const find = (id: unknown): Report =>
    store.city.reports.find((r) => r.id === id || r.ticketNumber === String(id).toUpperCase()) ?? fail('Report not found.', 404);
  /** Phone and email stay on the server. */
  const open = ({ citizenPhone, citizenEmail, ...report }: Report) => report;
  const log = (report: Report, actor: string, note: string, status: ProblemStatus = report.status) => {
    report.updatedAt = new Date().toISOString();
    report.timeline.push({ id: randomUUID(), timestamp: report.updatedAt, status, actor, note });
  };

  app.get('/api/health', (_req, res) => { res.json({ status: 'ok', ai: Boolean(ask) }); });
  app.get('/api/stats', (_req, res) => { res.json(cityStats(store.city.reports)); });
  app.get('/api/insights', (_req, res) => { res.json(findInsights(store.city.reports)); });
  app.get('/api/departments', (_req, res) => { res.json(withNumbers(store.city.departments, store.city.reports)); });
  app.get('/api/workers', (_req, res) => { res.json(store.city.workers); });
  app.get('/api/alerts', (_req, res) => { res.json(store.city.alerts); });
  app.get('/api/reports', (_req, res) => {
    res.json([...store.city.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(open));
  });
  app.get('/api/reports/:id', (req, res) => { res.json(open(find(req.params.id))); });

  app.post('/api/reports', (req, res) => {
    const body = req.body ?? {};
    const now = new Date().toISOString();
    const category = pick(body.category, CATEGORIES, 'category');
    const priority = body.priority === undefined ? 'medium' : pick(body.priority, PRIORITIES, 'priority');
    const anonymous = body.anonymous === true;
    const name = anonymous ? '' : words(body.citizenName, 80);
    const last = Math.max(1000, ...store.city.reports.map((r) => Number(r.ticketNumber.split('-')[2])));
    const report: Report = {
      id: randomUUID(),
      ticketNumber: `CITY-${now.slice(0, 4)}-${String(last + 1).padStart(6, '0')}`,
      title: need(body.title, 150, 'title'),
      description: need(body.description, 2000, 'description'),
      category, priority, status: 'reported',
      location: {
        ...coordinates(body.location), address: need(body.location?.address, 200, 'address'),
        landmark: words(body.location?.landmark, 200), area: need(body.location?.area, 80, 'area'),
      },
      photoUrl: photo(body.photoUrl),
      citizenName: name || 'Anonymous Citizen',
      citizenPhone: anonymous ? undefined : words(body.citizenPhone, 30) || undefined,
      citizenEmail: anonymous ? undefined : words(body.citizenEmail, 120) || undefined,
      anonymous,
      departmentId: DEPARTMENT_FOR[category],
      assignedWorkerId: null, assignedWorkerName: null,
      duplicatesCount: 0, mergedReportIds: [], upvotes: 1, timeline: [],
      createdAt: now, updatedAt: now, slaHours: TARGET_HOURS[priority],
    };
    log(report, `Citizen (${name || 'Anonymous'})`, 'Report sent.');
    store.city.reports.push(report);
    store.save();
    res.status(201).json(open(report));
  });

  app.patch('/api/reports/:id', (req, res) => {
    const report = find(req.params.id);
    const body = req.body ?? {};
    // Check everything first, so that a bad request changes nothing.
    if (report.mergedInto) fail(`This report was merged into ${report.mergedInto}.`, 409);
    const priority = body.priority === undefined ? report.priority : pick(body.priority, PRIORITIES, 'priority');
    const status = body.status === undefined ? report.status : pick(body.status, STATUSES, 'status');
    const departmentId = body.departmentId === undefined ? report.departmentId : pick(body.departmentId, store.city.departments.map((d) => d.id), 'department');
    const workerId = body.assignedWorkerId === undefined ? report.assignedWorkerId : body.assignedWorkerId || null;
    const worker = workerId ? store.city.workers.find((w) => w.id === workerId) ?? fail('Unknown worker.') : null;
    const proof = photo(body.proofOfWorkPhotoUrl);
    const notes = words(body.completionNotes, 2000) || report.completionNotes;
    const closing = status === 'resolved' && report.status !== 'resolved';
    if (closing && !notes) fail('Please describe what was done before you close the report.');

    const changes = [
      status !== report.status && `Status: ${status.replace('_', ' ')}.`,
      priority !== report.priority && `Priority: ${priority}.`,
      workerId !== report.assignedWorkerId && (worker ? `Assigned to ${worker.name}.` : 'Worker removed.'),
    ].filter(Boolean).join(' ');
    if (priority !== report.priority) report.slaHours = TARGET_HOURS[priority];
    Object.assign(report, {
      status, priority, departmentId, assignedWorkerId: workerId, assignedWorkerName: worker?.name ?? null,
      completionNotes: notes, proofOfWorkPhotoUrl: proof ?? report.proofOfWorkPhotoUrl,
      resolvedAt: closing ? new Date().toISOString() : status === 'resolved' ? report.resolvedAt : undefined,
    });
    const note = words(body.note, 1000) || changes;
    if (note) log(report, words(body.actorName, 80) || 'City staff', note);
    store.save();
    res.json(open(report));
  });

  app.post('/api/reports/:id/merge', (req, res) => {
    const main = find(req.params.id);
    const copy = find(req.body?.duplicateId);
    if (main === copy) fail('A report cannot be merged into itself.');
    if (main.status === 'resolved' || copy.status === 'resolved') fail('Only open reports can be merged.', 409);
    copy.status = 'resolved';
    copy.mergedInto = main.ticketNumber;
    copy.resolvedAt = new Date().toISOString();
    log(copy, 'City staff', `Merged into ${main.ticketNumber}. ${words(req.body?.reason, 300)}`.trim());
    main.duplicatesCount += 1 + copy.duplicatesCount;
    main.mergedReportIds.push(copy.ticketNumber, ...copy.mergedReportIds);
    main.upvotes += copy.upvotes;
    log(main, 'City staff', `Report ${copy.ticketNumber} was merged into this one.`);
    store.save();
    res.json({ primaryReport: open(main), mergedTicket: copy.ticketNumber });
  });

  app.post('/api/reports/:id/upvote', (req, res) => {
    const report = find(req.params.id);
    if (report.status === 'resolved') fail('This report is already closed.', 409);
    report.upvotes += 1;
    store.save();
    res.json({ id: report.id, upvotes: report.upvotes });
  });

  app.post('/api/alerts', (req, res) => {
    const body = req.body ?? {};
    const areas = Array.isArray(body.affectedAreas) ? body.affectedAreas.map((a: unknown) => words(a, 80)).filter(Boolean).slice(0, 20) : [];
    const alert: CivicAlert = {
      id: randomUUID(),
      title: need(body.title, 150, 'title'), message: need(body.message, 1000, 'message'),
      type: pick(body.type ?? 'warning', ['emergency', 'warning', 'info', 'maintenance'], 'alert type'),
      priority: pick(body.priority ?? 'medium', PRIORITIES, 'priority'),
      affectedAreas: areas.length ? areas : ['Citywide'],
      createdAt: new Date().toISOString(), validUntil: new Date(Date.now() + 48 * 3_600_000).toISOString(), isSimulated: false,
    };
    store.city.alerts.unshift(alert);
    store.save();
    res.status(201).json(alert);
  });

  app.post('/api/reset-demo', (_req, res) => { store.reset(); res.json({ status: 'ok' }); });

  app.post('/api/ai/triage', async (req, res) => {
    const body = req.body ?? {};
    const picture = photo(body.photoUrl)?.match(/^data:([^;]+);base64,(.+)$/);
    const description = words(body.description, 2000);
    if (!description && !picture) fail('Please describe the problem or add a photo first.');
    const category = body.category === undefined ? undefined : pick(body.category, CATEGORIES, 'category');
    res.json(await triage(ask, description, category, picture ? { mimeType: picture[1], data: picture[2] } : undefined));
  });
  app.post('/api/ai/duplicate-check', async (req, res) => {
    const body = req.body ?? {};
    const draft = { title: words(body.title, 150), description: words(body.description, 2000), category: pick(body.category, CATEGORIES, 'category'), ...coordinates(body) };
    res.json(await duplicates(ask, draft, store.city));
  });
  app.post('/api/ai/query', async (req, res) => {
    const answer = await answerQuestion(ask, need(req.body?.query, 500, 'question'), store.city);
    res.json({ ...answer, matchedReports: answer.matchedReports.map(open) });
  });
  app.post('/api/ai/assistant', async (req, res) => {
    const role = pick(req.body?.role ?? 'citizen', ['citizen', 'worker', 'admin'], 'role');
    res.json({ reply: await assist(ask, need(req.body?.message, 1000, 'message'), role, store.city) });
  });

  app.use('/api', (_req, res) => { res.status(404).json({ error: 'Not found.' }); });
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    if (err instanceof UserError) return void res.status(err.status).json({ error: err.message });
    if (err.type && err.status < 500) return void res.status(err.status).json({ error: err.status === 413 ? 'The photo is too large.' : 'The request could not be read.' });
    console.error(`[CityOS] ${req.method} ${req.path}:`, err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}
