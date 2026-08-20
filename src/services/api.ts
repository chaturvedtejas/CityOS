import { Report, Department, Worker, CivicAlert, CityInsight, CityStats, AiTriageResult } from '../types';

export const api = {
  // Stats & Health
  async getHealth() {
    const res = await fetch('/api/health');
    return res.json();
  },

  async getStats(): Promise<CityStats> {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to load city stats');
    return res.json();
  },

  // Reports
  async getReports(params?: {
    status?: string;
    category?: string;
    priority?: string;
    departmentId?: string;
    workerId?: string;
    area?: string;
    search?: string;
  }): Promise<Report[]> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val) query.append(key, val);
      });
    }
    const res = await fetch(`/api/reports?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
  },

  async getReportById(id: string): Promise<Report> {
    const res = await fetch(`/api/reports/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('Report not found');
    return res.json();
  },

  async createReport(data: {
    title: string;
    description: string;
    category: string;
    priority?: string;
    location: {
      address: string;
      landmark?: string;
      area: string;
      lat: number;
      lng: number;
    };
    photoUrl?: string;
    citizenName?: string;
    citizenPhone?: string;
    citizenEmail?: string;
    anonymous: boolean;
    aiTriageData?: any;
  }): Promise<Report> {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to submit civic report');
    }
    return res.json();
  },

  async updateReport(id: string, updates: {
    status?: string;
    priority?: string;
    departmentId?: string;
    assignedWorkerId?: string | null;
    proofOfWorkPhotoUrl?: string;
    completionNotes?: string;
    actorName?: string;
    note?: string;
  }): Promise<Report> {
    const res = await fetch(`/api/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update report');
    return res.json();
  },

  async mergeDuplicateReport(primaryId: string, duplicateId: string, reason?: string) {
    const res = await fetch(`/api/reports/${primaryId}/merge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ duplicateId, reason }),
    });
    if (!res.ok) throw new Error('Failed to merge duplicate report');
    return res.json();
  },

  async upvoteReport(id: string): Promise<{ id: string; upvotes: number }> {
    const res = await fetch(`/api/reports/${id}/upvote`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to upvote report');
    return res.json();
  },

  // Departments & Workers
  async getDepartments(): Promise<Department[]> {
    const res = await fetch('/api/departments');
    if (!res.ok) throw new Error('Failed to fetch departments');
    return res.json();
  },

  async getWorkers(departmentId?: string): Promise<Worker[]> {
    const url = departmentId ? `/api/workers?departmentId=${departmentId}` : '/api/workers';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch workers');
    return res.json();
  },

  // Alerts & Insights
  async getAlerts(): Promise<CivicAlert[]> {
    const res = await fetch('/api/alerts');
    if (!res.ok) throw new Error('Failed to fetch civic alerts');
    return res.json();
  },

  async createAlert(data: {
    title: string;
    message: string;
    type: string;
    affectedAreas: string[];
    priority: string;
  }): Promise<CivicAlert> {
    const res = await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to broadcast alert');
    return res.json();
  },

  async getInsights(): Promise<CityInsight[]> {
    const res = await fetch('/api/insights');
    if (!res.ok) throw new Error('Failed to fetch city insights');
    return res.json();
  },

  // AI Services
  async analyzePhoto(payload: {
    description: string;
    category?: string;
    locationArea?: string;
    imageBase64?: string;
    imageMimeType?: string;
  }): Promise<AiTriageResult> {
    const res = await fetch('/api/ai/analyze-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('AI analysis failed');
    return res.json();
  },

  async checkDuplicates(payload: {
    title: string;
    description: string;
    category: string;
    lat: number;
    lng: number;
    area: string;
  }): Promise<Array<{ id: string; ticketNumber: string; title: string; confidenceScore: number; reason: string; distanceMeters: number }>> {
    const res = await fetch('/api/ai/duplicate-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Duplicate check failed');
    return res.json();
  },

  async queryNaturalLanguage(query: string) {
    const res = await fetch('/api/ai/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error('Natural language query failed');
    return res.json();
  },

  async askAssistant(message: string, role: string) {
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, role }),
    });
    if (!res.ok) throw new Error('Assistant query failed');
    return res.json();
  },

  async resetDemoData() {
    const res = await fetch('/api/reset-demo', { method: 'POST' });
    return res.json();
  },
};
