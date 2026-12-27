import fs from 'node:fs';
import path from 'node:path';
import type { CivicAlert, Department, Report, Worker } from '../src/types';
import { initialAlerts, initialDepartments, initialReports, initialWorkers } from './seedData';

export interface City { reports: Report[]; alerts: CivicAlert[]; departments: Department[]; workers: Worker[] }

/** The sample city. Its dates are moved, so that the newest report is always a few hours old. */
export function sampleCity(now = Date.now()): City {
  const shift = now - Date.parse('2026-08-20T10:00:00Z');
  const json = JSON.stringify({ reports: initialReports, alerts: initialAlerts, departments: initialDepartments, workers: initialWorkers });
  return JSON.parse(json, (_key, value) =>
    typeof value === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value) ? new Date(Date.parse(value) + shift).toISOString() : value);
}

/** Keeps the city in memory and in one JSON file. Without a file (tests) it is memory only. */
export function openStore(file?: string) {
  const load = (): City => {
    if (!file || !fs.existsSync(file)) return sampleCity();
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(saved.reports) && Array.isArray(saved.alerts)) return { ...sampleCity(), ...saved };
    } catch { /* handled below */ }
    const copy = `${file}.broken-${Date.now()}`;
    fs.renameSync(file, copy);
    console.error(`[CityOS] The data file could not be read. It was kept as ${copy}.`);
    return sampleCity();
  };
  const store = {
    city: load(),
    save() {
      if (!file) return;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const { reports, alerts } = store.city;
      fs.writeFileSync(`${file}.tmp`, JSON.stringify({ reports, alerts }), { mode: 0o600 });
      fs.renameSync(`${file}.tmp`, file);
    },
    reset() {
      store.city = sampleCity();
      store.save();
    },
  };
  return store;
}
