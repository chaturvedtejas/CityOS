import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cityStats, distanceInMetres, findInsights, findSimilar, guessCategory, mapPosition, NEIGHBOURHOODS, readQuestion, triageByRules, withNumbers } from '../src/lib/city';
import type { Report } from '../src/types';
import { sampleCity } from '../server/store';

const now = Date.parse('2026-05-10T12:00:00Z');
const city = sampleCity(now);
const report = (extra: Partial<Report>): Report => ({ ...structuredClone(city.reports[0]), status: 'reported', resolvedAt: undefined, ...extra });
const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

test('the sample dates move with today', () => {
  assert.equal(Math.max(...city.reports.map((r) => Date.parse(r.createdAt))) < now, true);
  assert.equal(cityStats(city.reports, now).trend.reduce((n, d) => n + d.reported, 0), city.reports.length);
});

test('statistics are counted, never invented', () => {
  const empty = cityStats([], now);
  assert.deepEqual([empty.totalReports, empty.avgResolutionHours, empty.onTimePercent], [0, null, null]);
  const stats = cityStats([
    report({ status: 'resolved', createdAt: ago(20), resolvedAt: ago(10), slaHours: 12 }),
    report({ status: 'resolved', createdAt: ago(50), resolvedAt: ago(20), slaHours: 12 }),
    report({ status: 'resolved', createdAt: ago(50), resolvedAt: ago(49), slaHours: 12, mergedInto: 'CITY-1' }),
    report({ priority: 'critical', createdAt: ago(1) }),
  ], now);
  assert.deepEqual([stats.avgResolutionHours, stats.onTimePercent, stats.openProblems, stats.criticalProblems, stats.resolvedThisWeek], [20, 50, 1, 1, 2]);
});

test('department numbers follow the reports', () => {
  const roads = withNumbers(city.departments, city.reports).find((d) => d.id === 'dept-roads')!;
  assert.equal(roads.openIssues, city.reports.filter((r) => r.departmentId === 'dept-roads' && r.status !== 'resolved').length);
});

test('categories are read from whole words', () => {
  assert.equal(guessCategory('Big pothole on the road'), 'road');
  assert.equal(guessCategory('The street light is broken'), 'light');
  assert.equal(guessCategory('A cabinet was combined and parked'), undefined);
});

test('rules give a priority with an honest reason', () => {
  assert.equal(triageByRules('Water pipe burst').suggestedPriority, 'critical');
  assert.equal(triageByRules('Broken bench').suggestedPriority, 'high');
  assert.equal(triageByRules('Paint is old').suggestedPriority, 'medium');
  assert.match(triageByRules('Water pipe burst').urgencyReason, /burst/);
});

test('only close and similar open reports count as duplicates', () => {
  const r = city.reports[0];
  const draft = { title: r.title, description: r.description, category: r.category, lat: r.location.lat, lng: r.location.lng };
  assert.equal(findSimilar(draft, city.reports)[0].id, r.id);
  assert.deepEqual(findSimilar({ ...draft, lat: 13.2 }, city.reports), []);
  assert.deepEqual(findSimilar(draft, [{ ...r, status: 'resolved' }]), []);
});

test('questions become filters', () => {
  const critical = readQuestion('Show open critical reports', city.reports);
  assert.ok(critical.matched.length && critical.matched.every((r) => r.priority === 'critical' && r.status !== 'resolved'));
  assert.equal(readQuestion('unresolved garbage in Indiranagar', city.reports).filters.status, 'open');
  assert.equal(readQuestion('unresolved garbage in Indiranagar', city.reports).filters.area, 'Indiranagar');
  assert.equal(readQuestion('What has been fixed?', city.reports).filters.status, 'resolved');
});

test('insights point to real reports', () => {
  const ids = new Set(city.reports.map((r) => r.id));
  const list = findInsights(city.reports, now);
  assert.ok(list.length);
  assert.ok(list.every((i) => i.relatedReportIds.length && i.relatedReportIds.every((id) => ids.has(id))));
  assert.deepEqual(findInsights([], now), []);
});

test('places are measured and drawn from their coordinates', () => {
  assert.ok(Math.abs(distanceInMetres({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }) - 111195) < 5);
  const [west, east] = [NEIGHBOURHOODS[5], NEIGHBOURHOODS[3]].map((n) => parseFloat(mapPosition(n).left));
  assert.ok(west < east);
});
