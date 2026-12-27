// Rules and numbers without React or Express, used by the page and the server.
import type { AiTriageResult, CityInsight, CityStats, Department, ProblemCategory, ProblemPriority, ProblemStatus, Report } from '../types';

export const CATEGORIES: ProblemCategory[] = ['road', 'light', 'garbage', 'water', 'traffic', 'safety', 'park', 'building', 'other'];
export const PRIORITIES: ProblemPriority[] = ['critical', 'high', 'medium', 'low'];
export const STATUSES: ProblemStatus[] = ['reported', 'reviewed', 'assigned', 'in_progress', 'resolved'];
export const TARGET_HOURS: Record<ProblemPriority, number> = { critical: 12, high: 24, medium: 48, low: 72 };
export const DEPARTMENT_FOR: Record<ProblemCategory, string> = {
  road: 'dept-roads', light: 'dept-electric', garbage: 'dept-waste', water: 'dept-water', traffic: 'dept-traffic',
  safety: 'dept-safety', park: 'dept-parks', building: 'dept-building', other: 'dept-roads',
};

export const NEIGHBOURHOODS = [
  { area: 'Indiranagar', address: '100ft Road, Near Metro Station', lat: 12.9784, lng: 77.6408 },
  { area: 'Koramangala', address: '80ft Road, 4th Block', lat: 12.9352, lng: 77.6245 },
  { area: 'HSR Layout', address: '27th Main, Sector 2', lat: 12.9121, lng: 77.6446 },
  { area: 'Whitefield', address: 'Hope Farm Circle, ITPL Main Rd', lat: 12.9845, lng: 77.7512 },
  { area: 'Central Business District', address: 'MG Road, Trinity Circle', lat: 12.9729, lng: 77.6186 },
  { area: 'Malleshwaram', address: '8th Cross, Margosa Road', lat: 13.0068, lng: 77.5713 },
  { area: 'Jayanagar', address: '4th Block Complex, 11th Main', lat: 12.9299, lng: 77.5824 },
];

/** Place on the simple map, in percent from the top left. The map covers central Bangalore. */
export function mapPosition({ lat, lng }: { lat: number; lng: number }) {
  const inside = (n: number) => Math.min(96, Math.max(4, n));
  return { left: `${inside(((lng - 77.55) / 0.23) * 100)}%`, top: `${inside(((13.02 - lat) / 0.125) * 100)}%` };
}

export function distanceInMetres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return Math.round(2 * 6371000 * Math.asin(Math.sqrt(h)));
}

const WORDS: [ProblemCategory, RegExp][] = [
  ['road', /\b(potholes?|roads?|asphalt|craters?)\b/i],
  ['light', /\b((street ?)?lights?|(street ?)?lighting|(street ?)?lamps?|bulbs?|wires?)\b/i],
  ['garbage', /\b(garbage|trash|waste|rubbish|dump(ed|ing|s)?|bins?)\b/i],
  ['water', /\b(water|leak(s|ing|age)?|pipe(s|line)?|flood(s|ed|ing)?|drain(s|age)?|sewage)\b/i],
  ['traffic', /\b(traffic|signals?|jam(s|med)?|gridlock)\b/i],
  ['safety', /\b(safety|guardrails?|railings?|accidents?|hazards?|manholes?)\b/i],
  ['park', /\b(parks?|trees?|branch(es)?|bench(es)?|playgrounds?)\b/i],
  ['building', /\b(buildings?|walls?|construction)\b/i],
];
/** The category whose words appear most often in the text. */
export function guessCategory(text: string): ProblemCategory | undefined {
  const scored = WORDS.map(([category, words]) => ({ category, hits: text.match(new RegExp(words.source, 'gi'))?.length ?? 0 }));
  const best = scored.reduce((a, b) => (b.hits > a.hits ? b : a));
  return best.hits ? best.category : undefined;
}

/** First look at a report by simple word rules. Used when there is no AI. */
export function triageByRules(description: string, chosen?: ProblemCategory): AiTriageResult {
  const category = guessCategory(description) ?? chosen ?? 'other';
  const critical = description.match(/\b(burst|flood(ed|ing)?|high voltage|live wire|fire|collapsed?|electrocut\w*|cave[- ]?in|open manhole)\b/i);
  const high = description.match(/\b(deep|skid(ded)?|accidents?|pedestrians?|broken|sparking|school|hospital|dark)\b/i);
  const reason = (critical ?? high)?.[0];
  return {
    category,
    suggestedPriority: critical ? 'critical' : high ? 'high' : 'medium',
    suggestedDepartment: DEPARTMENT_FOR[category],
    urgencyReason: reason ? `The text mentions "${reason.toLowerCase()}".` : 'Nothing in the text points to an urgent danger.',
    identifiedHazards: [],
    cleanSummary: description.trim().slice(0, 80),
    source: 'rules',
  };
}

const keywords = (text: string) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? []);
type Draft = Pick<Report, 'title' | 'description' | 'category'> & { lat: number; lng: number };

/** Open reports nearby that may be the same problem, most similar first. */
export function findSimilar(draft: Draft, reports: Report[]) {
  const mine = keywords(`${draft.title} ${draft.description}`);
  return reports
    .filter((r) => r.status !== 'resolved')
    .map((r) => ({ report: r, distanceMeters: distanceInMetres(draft, r.location) }))
    .filter((c) => c.distanceMeters <= 800)
    .map(({ report, distanceMeters }) => {
      const same = report.category === draft.category;
      const shared = [...keywords(`${report.title} ${report.description}`)].filter((w) => mine.has(w));
      const score = (same ? 40 : 0) + (distanceMeters < 150 ? 40 : distanceMeters < 400 ? 25 : 10) + Math.min(shared.length * 5, 20);
      return {
        id: report.id, ticketNumber: report.ticketNumber, title: report.title, description: report.description, distanceMeters, confidenceScore: score,
        reason: `${distanceMeters} m away${same ? ', same kind of problem' : ''}${shared.length ? `, both mention ${shared.slice(0, 3).join(', ')}` : ''}.`,
      };
    })
    .filter((c) => c.confidenceScore >= 60)
    .sort((a, b) => b.confidenceScore - a.confidenceScore);
}

/** Finds filters such as category, priority, status and area in a question. */
export function readQuestion(question: string, reports: Report[]) {
  const q = question.toLowerCase();
  const areas = [...new Set([...NEIGHBOURHOODS.map((n) => n.area), ...reports.map((r) => r.location.area)])];
  const filters = {
    category: guessCategory(question),
    priority: PRIORITIES.find((p) => new RegExp(`\\b${p}\\b(?! (street|road)s?\\b)`).test(q)),
    status: /\b(unresolved|not (resolved|fixed)|open|pending|active)\b/.test(q) ? 'open' as const
      : /\b(resolved|fixed|completed|closed)\b/.test(q) ? 'resolved' as const
        : /\bin progress\b/.test(q) ? 'in_progress' as const
          : /\b(assigned|reviewed)\b/.exec(q)?.[1] as ProblemStatus | undefined,
    area: areas.find((a) => q.includes(a.toLowerCase())),
  };
  const matched = reports.filter((r) =>
    (!filters.category || r.category === filters.category)
    && (!filters.priority || r.priority === filters.priority)
    && (!filters.status || (filters.status === 'open' ? r.status !== 'resolved' : r.status === filters.status))
    && (!filters.area || r.location.area === filters.area));
  return { filters, matched };
}

const HOUR = 3_600_000;
const time = (iso: string) => new Date(iso).getTime();
const dayKey = (t: number) => new Date(t).toDateString();
const tally = <K extends string>(keys: K[], values: K[]) =>
  Object.fromEntries(keys.map((k) => [k, values.filter((v) => v === k).length])) as Record<K, number>;
const round = (n: number) => Math.round(n * 10) / 10;
const average = (list: number[]) => (list.length ? round(list.reduce((a, b) => a + b, 0) / list.length) : null);

/** Really repaired reports. A report that was closed because it was merged is not a repair. */
const repaired = (reports: Report[]) => reports.filter((r) => r.status === 'resolved' && r.resolvedAt && !r.mergedInto);
const hoursToFix = (r: Report) => (time(r.resolvedAt!) - time(r.createdAt)) / HOUR;

/** Every number on the home page and the dashboard. null means that there is no data yet. */
export function cityStats(reports: Report[], now = Date.now()): CityStats {
  const done = repaired(reports);
  const open = reports.filter((r) => r.status !== 'resolved');
  const hours = average(done.map(hoursToFix));
  return {
    totalReports: reports.length,
    openProblems: open.length,
    criticalProblems: open.filter((r) => r.priority === 'critical').length,
    resolvedThisWeek: done.filter((r) => now - time(r.resolvedAt!) < 7 * 24 * HOUR).length,
    avgResolutionHours: hours,
    onTimePercent: done.length ? Math.round((done.filter((r) => hoursToFix(r) <= r.slaHours).length / done.length) * 100) : null,
    categoryCounts: tally(CATEGORIES, reports.map((r) => r.category)),
    trend: Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      const day = date.toDateString();
      return {
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        reported: reports.filter((r) => dayKey(time(r.createdAt)) === day).length,
        resolved: done.filter((r) => dayKey(time(r.resolvedAt!)) === day).length,
      };
    }),
  };
}

export const withNumbers = (departments: Department[], reports: Report[]) => departments.map((d) => {
  const mine = reports.filter((r) => r.departmentId === d.id);
  return { ...d, openIssues: mine.filter((r) => r.status !== 'resolved').length, resolvedIssues: repaired(mine).length, avgResolutionHours: average(repaired(mine).map(hoursToFix)) };
});

/** Things worth looking at, found by counting the reports. */
export function findInsights(reports: Report[], now = Date.now()): CityInsight[] {
  const open = reports.filter((r) => r.status !== 'resolved');
  const ids = (list: Report[]) => list.map((r) => r.id);
  const count = (n: number) => `${n} report${n === 1 ? '' : 's'}`;
  const found: CityInsight[] = [];
  const add = (id: string, severity: CityInsight['severity'], area: string, title: string, description: string, action: string, list: Report[]) => {
    if (list.length) found.push({ id, severity, area, title, description, actionableRecommendation: action, relatedReportIds: ids(list) });
  };

  const waiting = open.filter((r) => ['critical', 'high'].includes(r.priority) && !r.assignedWorkerId);
  add('unassigned', 'high', 'All areas', 'Urgent reports without a worker', `${count(waiting.length)} with high or critical priority and nobody assigned.`, 'Assign a worker to these first.', waiting);
  const late = open.filter((r) => now - time(r.createdAt) > r.slaHours * HOUR);
  add('late', 'high', 'All areas', 'Past the target time', `${count(late.length)} still open after the target time.`, 'Check what blocks the repair and tell the citizens.', late);
  for (const area of new Set(open.map((r) => r.location.area))) {
    const here = open.filter((r) => r.location.area === area);
    if (here.length >= 2) add(`area-${area}`, 'medium', area, `Several open reports in ${area}`, `${count(here.length)} open here: ${[...new Set(here.map((r) => r.category))].join(', ')}.`, 'Check if one visit can handle more than one of them.', here);
  }
  return found;
}
