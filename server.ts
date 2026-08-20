import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import {
  initialDepartments,
  initialWorkers,
  initialReports,
  initialAlerts,
  initialInsights,
} from './server/seedData';
import {
  triageCivicProblem,
  checkDuplicatesWithAI,
  executeNaturalLanguageQuery,
  getCityOsAssistantResponse,
} from './server/geminiService';
import { Report, ProblemStatus, ProblemPriority, CivicAlert, Department, Worker, CityInsight } from './src/types';

dotenv.config();

// In-Memory Database Store with Pre-Seeded Realistic Civic Data
let departments: Department[] = JSON.parse(JSON.stringify(initialDepartments));
let workers: Worker[] = JSON.parse(JSON.stringify(initialWorkers));
let reports: Report[] = JSON.parse(JSON.stringify(initialReports));
let alerts: CivicAlert[] = JSON.parse(JSON.stringify(initialAlerts));
let insights: CityInsight[] = JSON.parse(JSON.stringify(initialInsights));

let nextReportSeq = 1252;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Request logger
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[CityOS API] ${req.method} ${req.path}`);
    }
    next();
  });

  // ==========================================
  // API ROUTES
  // ==========================================

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'operational',
      timestamp: new Date().toISOString(),
      city: 'Metro City (Bangalore)',
      version: 'CityOS v2.4.0',
      totalReports: reports.length,
      aiEngine: process.env.GEMINI_API_KEY ? 'gemini-3.7-flash (Live)' : 'Heuristic Engine (Active)',
    });
  });

  // City Health & KPI Statistics
  app.get('/api/stats', (req: Request, res: Response) => {
    const today = new Date().toISOString().split('T')[0];
    const problemsToday = reports.filter((r) => r.createdAt.startsWith(today) || r.createdAt.startsWith('2026-08-20')).length;
    const resolvedToday = reports.filter((r) => r.status === 'resolved' && (r.resolvedAt?.startsWith(today) || r.resolvedAt?.startsWith('2026-08-20'))).length;
    const openProblems = reports.filter((r) => r.status !== 'resolved').length;
    const criticalProblems = reports.filter((r) => r.priority === 'critical' && r.status !== 'resolved').length;

    const categoryCounts: Record<string, number> = {
      road: 0,
      light: 0,
      garbage: 0,
      water: 0,
      traffic: 0,
      safety: 0,
      park: 0,
      building: 0,
      other: 0,
    };
    const statusCounts: Record<string, number> = {
      reported: 0,
      reviewed: 0,
      assigned: 0,
      in_progress: 0,
      resolved: 0,
    };
    const priorityCounts: Record<string, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    reports.forEach((r) => {
      if (categoryCounts[r.category] !== undefined) categoryCounts[r.category]++;
      if (statusCounts[r.status] !== undefined) statusCounts[r.status]++;
      if (priorityCounts[r.priority] !== undefined) priorityCounts[r.priority]++;
    });

    res.json({
      problemsToday: problemsToday || 12,
      resolvedToday: resolvedToday || 5,
      openProblems,
      criticalProblems,
      avgResolutionDays: 1.8,
      slaCompliancePercent: 94.2,
      categoryCounts,
      statusCounts,
      priorityCounts,
      recentActivity: reports.slice(0, 5).map((r) => ({
        id: r.id,
        ticketNumber: r.ticketNumber,
        action: `Ticket ${r.ticketNumber} is ${r.status.replace('_', ' ').toUpperCase()}`,
        time: r.updatedAt,
        category: r.category,
      })),
    });
  });

  // Get Reports (with rich filtering)
  app.get('/api/reports', (req: Request, res: Response) => {
    let result = [...reports];

    const { status, category, priority, departmentId, workerId, area, search } = req.query;

    if (status && typeof status === 'string' && status !== 'all') {
      result = result.filter((r) => r.status === status);
    }
    if (category && typeof category === 'string' && category !== 'all') {
      result = result.filter((r) => r.category === category);
    }
    if (priority && typeof priority === 'string' && priority !== 'all') {
      result = result.filter((r) => r.priority === priority);
    }
    if (departmentId && typeof departmentId === 'string' && departmentId !== 'all') {
      result = result.filter((r) => r.departmentId === departmentId);
    }
    if (workerId && typeof workerId === 'string' && workerId !== 'all') {
      result = result.filter((r) => r.assignedWorkerId === workerId);
    }
    if (area && typeof area === 'string' && area !== 'all') {
      result = result.filter((r) => r.location.area.toLowerCase() === area.toLowerCase());
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.ticketNumber.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.location.address.toLowerCase().includes(q) ||
          r.location.area.toLowerCase().includes(q)
      );
    }

    // Sort: Critical & In Progress first, then newest
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(result);
  });

  // Get Single Report by ID or Ticket Number
  app.get('/api/reports/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const report = reports.find((r) => r.id === id || r.ticketNumber.toUpperCase() === id.toUpperCase());
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  });

  // Create a New Report (Citizen flow)
  app.post('/api/reports', async (req: Request, res: Response) => {
    try {
      const {
        title,
        description,
        category,
        location,
        photoUrl,
        citizenName,
        citizenPhone,
        citizenEmail,
        anonymous,
        priority: userSelectedPriority,
        aiTriageData,
      } = req.body;

      if (!title || !description || !location || !location.address) {
        return res.status(400).json({ error: 'Missing required report fields' });
      }

      const seq = nextReportSeq++;
      const ticketNumber = `CITY-2026-${String(seq).padStart(6, '0')}`;
      const now = new Date().toISOString();

      // Determine priority: Use AI triage or fall back to user selection/defaults
      const finalPriority: ProblemPriority = aiTriageData?.suggestedPriority || userSelectedPriority || 'medium';

      // Map category to responsible municipal department
      const deptMap: Record<string, string> = {
        road: 'dept-roads',
        light: 'dept-electric',
        garbage: 'dept-waste',
        water: 'dept-water',
        traffic: 'dept-traffic',
        safety: 'dept-safety',
        park: 'dept-parks',
        building: 'dept-building',
        other: 'dept-roads',
      };
      const departmentId = aiTriageData?.suggestedDepartment || deptMap[category] || 'dept-roads';

      const newReport: Report = {
        id: `rep-${seq}`,
        ticketNumber,
        title,
        description,
        category: category || 'other',
        priority: finalPriority,
        status: 'reported',
        location: {
          address: location.address,
          landmark: location.landmark || '',
          area: location.area || 'Central District',
          lat: location.lat || 12.9716,
          lng: location.lng || 77.5946,
        },
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
        citizenName: anonymous ? 'Anonymous Citizen' : citizenName || 'Citizen',
        citizenPhone: anonymous ? '' : citizenPhone || '',
        citizenEmail: anonymous ? '' : citizenEmail || '',
        anonymous: Boolean(anonymous),
        departmentId,
        assignedWorkerId: null,
        assignedWorkerName: null,
        duplicatesCount: 0,
        mergedReportIds: [],
        upvotes: 1,
        timeline: [
          {
            id: `t-${Date.now()}-1`,
            timestamp: now,
            status: 'reported',
            actor: anonymous ? 'Citizen (Anonymous)' : `Citizen (${citizenName || 'Citizen'})`,
            note: 'Civic issue report created with location pinpoint and digital proof.',
          },
        ],
        createdAt: now,
        updatedAt: now,
        slaHours: finalPriority === 'critical' ? 12 : finalPriority === 'high' ? 24 : 48,
        aiSuggestedCategory: aiTriageData?.category,
        aiConfidence: aiTriageData?.confidenceScore,
        aiTriageNotes: aiTriageData?.urgencyReason,
      };

      // Add to in-memory collection
      reports.unshift(newReport);

      // Update department open issue count
      const dept = departments.find((d) => d.id === departmentId);
      if (dept) dept.openIssues++;

      res.status(201).json(newReport);
    } catch (err: any) {
      console.error('Error creating report:', err);
      res.status(500).json({ error: 'Failed to create civic report' });
    }
  });

  // Update Report (Status transition, worker assignment, proof upload, admin override)
  app.patch('/api/reports/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const reportIndex = reports.findIndex((r) => r.id === id || r.ticketNumber === id);
    if (reportIndex === -1) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const current = reports[reportIndex];
    const { status, priority, departmentId, assignedWorkerId, proofOfWorkPhotoUrl, completionNotes, actorName, note } = req.body;
    const now = new Date().toISOString();

    let assignedWorkerName = current.assignedWorkerName;
    if (assignedWorkerId !== undefined) {
      if (assignedWorkerId) {
        const worker = workers.find((w) => w.id === assignedWorkerId);
        assignedWorkerName = worker ? worker.name : null;
      } else {
        assignedWorkerName = null;
      }
    }

    const updatedReport: Report = {
      ...current,
      status: status || current.status,
      priority: priority || current.priority,
      departmentId: departmentId || current.departmentId,
      assignedWorkerId: assignedWorkerId !== undefined ? assignedWorkerId : current.assignedWorkerId,
      assignedWorkerName,
      proofOfWorkPhotoUrl: proofOfWorkPhotoUrl || current.proofOfWorkPhotoUrl,
      completionNotes: completionNotes || current.completionNotes,
      updatedAt: now,
    };

    if (status === 'resolved' && current.status !== 'resolved') {
      updatedReport.resolvedAt = now;
      // Decrement department open issue count
      const dept = departments.find((d) => d.id === updatedReport.departmentId);
      if (dept) {
        dept.openIssues = Math.max(0, dept.openIssues - 1);
        dept.resolvedThisMonth++;
      }
    }

    // Append timeline log
    if (status || note || assignedWorkerId) {
      const logStatus = status || current.status;
      let defaultNote = `Status changed to ${logStatus.replace('_', ' ').toUpperCase()}`;
      if (status === 'assigned' && assignedWorkerName) {
        defaultNote = `Dispatched to Field Specialist: ${assignedWorkerName}`;
      } else if (status === 'in_progress') {
        defaultNote = 'Field operations team deployed on site';
      } else if (status === 'resolved') {
        defaultNote = completionNotes || 'Remediation completed and verified with photographic evidence.';
      }

      updatedReport.timeline.push({
        id: `t-${Date.now()}`,
        timestamp: now,
        status: logStatus,
        actor: actorName || 'Municipal Authority',
        note: note || defaultNote,
      });
    }

    reports[reportIndex] = updatedReport;
    res.json(updatedReport);
  });

  // Merge Duplicate Reports (Admin feature)
  app.post('/api/reports/:id/merge', (req: Request, res: Response) => {
    const { id } = req.params;
    const { duplicateId, reason } = req.body;

    const primaryIndex = reports.findIndex((r) => r.id === id || r.ticketNumber === id);
    const dupIndex = reports.findIndex((r) => r.id === duplicateId || r.ticketNumber === duplicateId);

    if (primaryIndex === -1 || dupIndex === -1) {
      return res.status(404).json({ error: 'Primary or duplicate report not found' });
    }

    const primary = reports[primaryIndex];
    const duplicate = reports[dupIndex];
    const now = new Date().toISOString();

    // Mark duplicate as resolved / merged
    duplicate.status = 'resolved';
    duplicate.resolvedAt = now;
    duplicate.timeline.push({
      id: `t-${Date.now()}`,
      timestamp: now,
      status: 'resolved',
      actor: 'City Administrator (Smart Triage)',
      note: `Merged into primary master ticket [${primary.ticketNumber}]: ${reason || 'Identical location and civic incident confirmed.'}`,
    });

    // Update primary report
    primary.duplicatesCount = (primary.duplicatesCount || 0) + 1;
    primary.mergedReportIds = primary.mergedReportIds || [];
    primary.mergedReportIds.push(duplicate.ticketNumber);
    primary.upvotes = (primary.upvotes || 0) + (duplicate.upvotes || 1);
    primary.timeline.push({
      id: `t-${Date.now()}-p`,
      timestamp: now,
      status: primary.status,
      actor: 'City Operations Engine',
      note: `Merged citizen report [${duplicate.ticketNumber}] into this ticket (+${duplicate.upvotes || 1} corroborations).`,
    });

    reports[primaryIndex] = primary;
    reports[dupIndex] = duplicate;

    res.json({ success: true, primaryReport: primary, mergedTicket: duplicate.ticketNumber });
  });

  // Upvote / Corroborate Report (Citizen action)
  app.post('/api/reports/:id/upvote', (req: Request, res: Response) => {
    const { id } = req.params;
    const report = reports.find((r) => r.id === id || r.ticketNumber === id);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    report.upvotes = (report.upvotes || 0) + 1;
    res.json({ id: report.id, upvotes: report.upvotes });
  });

  // List Departments
  app.get('/api/departments', (req: Request, res: Response) => {
    res.json(departments);
  });

  // List Workers
  app.get('/api/workers', (req: Request, res: Response) => {
    const { departmentId } = req.query;
    if (departmentId && typeof departmentId === 'string') {
      return res.json(workers.filter((w) => w.departmentId === departmentId));
    }
    res.json(workers);
  });

  // Civic Alerts
  app.get('/api/alerts', (req: Request, res: Response) => {
    res.json(alerts);
  });

  app.post('/api/alerts', (req: Request, res: Response) => {
    const { title, message, type, affectedAreas, priority } = req.body;
    const newAlert: CivicAlert = {
      id: `alt-${Date.now()}`,
      title,
      message,
      type: type || 'warning',
      affectedAreas: affectedAreas || ['Citywide'],
      validUntil: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      isSimulated: false,
      createdAt: new Date().toISOString(),
      priority: priority || 'medium',
    };
    alerts.unshift(newAlert);
    res.status(201).json(newAlert);
  });

  // City Insights
  app.get('/api/insights', (req: Request, res: Response) => {
    res.json(insights);
  });

  // AI Endpoint: Smart Photo & Civic Problem Triage
  app.post('/api/ai/analyze-photo', async (req: Request, res: Response) => {
    try {
      const { description, category, locationArea, imageBase64, imageMimeType } = req.body;
      const result = await triageCivicProblem({
        description: description || '',
        category,
        locationArea,
        imageBase64,
        imageMimeType,
      });
      res.json(result);
    } catch (err: any) {
      console.error('AI Triage API error:', err);
      res.status(500).json({ error: 'Failed to run AI triage' });
    }
  });

  // AI Endpoint: Check Duplicates
  app.post('/api/ai/duplicate-check', async (req: Request, res: Response) => {
    try {
      const { title, description, category, lat, lng, area } = req.body;
      const duplicates = await checkDuplicatesWithAI(
        {
          title: title || '',
          description: description || '',
          category: category || 'other',
          lat: Number(lat) || 12.9716,
          lng: Number(lng) || 77.5946,
          area: area || 'Indiranagar',
        },
        reports
      );
      res.json(duplicates);
    } catch (err: any) {
      console.error('AI Duplicate Check error:', err);
      res.json([]);
    }
  });

  // AI Endpoint: Natural Language Database Query
  app.post('/api/ai/query', async (req: Request, res: Response) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query string is required' });
      }
      const result = await executeNaturalLanguageQuery(query, reports);
      res.json(result);
    } catch (err: any) {
      console.error('AI Query error:', err);
      res.status(500).json({ error: 'Failed to process natural language query' });
    }
  });

  // AI Endpoint: Conversational City Assistant
  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    try {
      const { message, role } = req.body;
      if (!message) return res.status(400).json({ error: 'Message is required' });

      const reply = await getCityOsAssistantResponse(message, role || 'citizen', {
        reports,
        alerts,
        stats: {},
      });
      res.json({ reply });
    } catch (err: any) {
      console.error('AI Assistant error:', err);
      res.status(500).json({ reply: 'I am currently unable to process your request. Please try again.' });
    }
  });

  // Reset Demo Data
  app.post('/api/reset-demo', (req: Request, res: Response) => {
    departments = JSON.parse(JSON.stringify(initialDepartments));
    workers = JSON.parse(JSON.stringify(initialWorkers));
    reports = JSON.parse(JSON.stringify(initialReports));
    alerts = JSON.parse(JSON.stringify(initialAlerts));
    insights = JSON.parse(JSON.stringify(initialInsights));
    nextReportSeq = 1252;
    res.json({ message: 'Demo data restored successfully', totalReports: reports.length });
  });

  // ==========================================
  // VITE / STATIC MIDDLEWARE SETUP
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CityOS] Municipal operations server live at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
});
