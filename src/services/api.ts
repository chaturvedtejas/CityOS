import type { AiTriageResult, CityInsight, CityStats, CivicAlert, Department, DuplicateMatch, QueryAnswer, Report, Worker } from '../types';

async function call<T>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method,
    ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  }).catch(() => {
    throw new Error('The server could not be reached.');
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

const VOTES = 'cityos_votes';
/** Remembers in this browser which reports you already supported. */
export const hasVoted = (id: string) => (localStorage.getItem(VOTES) ?? '').split(',').includes(id);

export const api = {
  getStats: () => call<CityStats>('stats'),
  getReports: () => call<Report[]>('reports'),
  getReportById: (id: string) => call<Report>(`reports/${encodeURIComponent(id)}`),
  createReport: (data: {
    title: string; description: string; category: string; priority?: string; photoUrl?: string;
    location: { address: string; landmark?: string; area: string; lat: number; lng: number };
    citizenName?: string; citizenPhone?: string; anonymous: boolean;
  }) => call<Report>('reports', data),
  updateReport: (id: string, changes: {
    status?: string; priority?: string; departmentId?: string; assignedWorkerId?: string | null;
    proofOfWorkPhotoUrl?: string; completionNotes?: string; actorName?: string; note?: string;
  }) => call<Report>(`reports/${encodeURIComponent(id)}`, changes, 'PATCH'),
  mergeDuplicateReport: (id: string, duplicateId: string, reason?: string) =>
    call<{ primaryReport: Report; mergedTicket: string }>(`reports/${encodeURIComponent(id)}/merge`, { duplicateId, reason }),
  upvoteReport: async (id: string) => {
    const result = await call<{ id: string; upvotes: number }>(`reports/${encodeURIComponent(id)}/upvote`, {});
    localStorage.setItem(VOTES, [localStorage.getItem(VOTES), id].filter(Boolean).join(','));
    return result;
  },
  getDepartments: () => call<Department[]>('departments'),
  getWorkers: () => call<Worker[]>('workers'),
  getAlerts: () => call<CivicAlert[]>('alerts'),
  createAlert: (data: { title: string; message: string; type: string; affectedAreas: string[]; priority: string }) =>
    call<CivicAlert>('alerts', data),
  getInsights: () => call<CityInsight[]>('insights'),
  triage: (data: { description: string; category?: string; photoUrl?: string }) => call<AiTriageResult>('ai/triage', data),
  checkDuplicates: (data: { title: string; description: string; category: string; lat: number; lng: number }) =>
    call<DuplicateMatch[]>('ai/duplicate-check', data),
  queryNaturalLanguage: (query: string) => call<QueryAnswer>('ai/query', { query }),
  askAssistant: (message: string, role: string) => call<{ reply: string }>('ai/assistant', { message, role }),
  resetDemoData: () => call('reset-demo', {}),
};
