import { GoogleGenAI } from '@google/genai';
import { ProblemCategory, ProblemPriority, ProblemStatus, AiTriageResult, Report } from '../src/types';

// Lazy client initialization with User-Agent telemetry
let genAiClient: GoogleGenAI | null = null;

function getGenAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!genAiClient) {
    genAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAiClient;
}

/**
 * Smart Triage for citizen reports: Analyzes description / image / location
 * and suggests category, priority, department, and concise civic summary.
 */
export async function triageCivicProblem(params: {
  description: string;
  category?: string;
  locationArea?: string;
  imageMimeType?: string;
  imageBase64?: string;
}): Promise<AiTriageResult> {
  const ai = getGenAi();
  const { description, category, locationArea, imageBase64, imageMimeType } = params;

  // Fallback heuristic if no Gemini API key
  const fallbackResult = generateHeuristicTriage(description, category, locationArea);

  if (!ai) {
    return fallbackResult;
  }

  try {
    const prompt = `You are CityOS AI Triage Engine for municipal civic management.
Analyze the following civic problem report:
Description: "${description}"
User Selected Category: "${category || 'Unspecified'}"
Location Area: "${locationArea || 'Citywide'}"

Return a JSON object conforming strictly to this format:
{
  "category": "road" | "light" | "garbage" | "water" | "traffic" | "safety" | "park" | "building" | "other",
  "suggestedPriority": "critical" | "high" | "medium" | "low",
  "suggestedDepartment": "dept-roads" | "dept-electric" | "dept-water" | "dept-waste" | "dept-traffic" | "dept-safety" | "dept-parks" | "dept-building",
  "urgencyReason": "Short explanation of safety or public impact",
  "identifiedHazards": ["hazard 1", "hazard 2"],
  "cleanSummary": "Concise 1-sentence title/summary of the issue",
  "confidenceScore": 85
}

Rules for priority:
- "critical": Imminent life safety risk, major road cave-in, deep flooding near hospital/school, high-voltage wire down, severe peak gridlock.
- "high": Arterial road pothole, dark pedestrian crossing, drinking water pipeline burst, broken safety guardrail.
- "medium": Commercial garbage accumulation, clogged storm drain, broken playground swing.
- "low": Non-hazardous cosmetic issue, park bench repair, fallen small branch not blocking road.
Do not output markdown code blocks, just raw JSON.`;

    const contents: any[] = [];
    if (imageBase64 && imageMimeType) {
      contents.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    contents.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: { parts: contents.length > 1 ? contents : [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text?.trim() || '';
    const parsed = JSON.parse(text);

    return {
      category: parsed.category || fallbackResult.category,
      suggestedPriority: parsed.suggestedPriority || fallbackResult.suggestedPriority,
      suggestedDepartment: parsed.suggestedDepartment || fallbackResult.suggestedDepartment,
      urgencyReason: parsed.urgencyReason || fallbackResult.urgencyReason,
      identifiedHazards: Array.isArray(parsed.identifiedHazards) ? parsed.identifiedHazards : fallbackResult.identifiedHazards,
      cleanSummary: parsed.cleanSummary || fallbackResult.cleanSummary,
      confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 90,
    };
  } catch (err) {
    console.warn('Gemini triage fallback triggered:', err);
    return fallbackResult;
  }
}

/**
 * Intelligent duplicate checker comparing new report against existing reports
 */
export async function checkDuplicatesWithAI(
  newReport: { title: string; description: string; category: ProblemCategory; lat: number; lng: number; area: string },
  existingReports: Report[]
): Promise<Array<{ id: string; ticketNumber: string; title: string; confidenceScore: number; reason: string; distanceMeters: number }>> {
  // First calculate geographic distance (Haversine formula)
  const nearbyCandidates = existingReports
    .filter((r) => r.status !== 'resolved')
    .map((r) => {
      const dist = calculateHaversineDistance(newReport.lat, newReport.lng, r.location.lat, r.location.lng);
      return { report: r, distanceMeters: Math.round(dist) };
    })
    // Filter candidates within 800 meters or exact same area and category
    .filter((c) => c.distanceMeters <= 800 || (c.report.location.area.toLowerCase() === newReport.area.toLowerCase() && c.report.category === newReport.category));

  if (nearbyCandidates.length === 0) return [];

  const ai = getGenAi();
  if (!ai) {
    // Rule-based text similarity
    return nearbyCandidates
      .map((c) => {
        let score = 0;
        if (c.report.category === newReport.category) score += 40;
        if (c.distanceMeters < 150) score += 45;
        else if (c.distanceMeters < 400) score += 25;

        // Keyword overlap
        const wordsA = new Set(`${newReport.title} ${newReport.description}`.toLowerCase().split(/\W+/));
        const wordsB = new Set(`${c.report.title} ${c.report.description}`.toLowerCase().split(/\W+/));
        let common = 0;
        wordsA.forEach((w) => {
          if (w.length > 3 && wordsB.has(w)) common++;
        });
        if (common >= 2) score += 20;

        score = Math.min(score, 98);
        return {
          id: c.report.id,
          ticketNumber: c.report.ticketNumber,
          title: c.report.title,
          confidenceScore: score,
          distanceMeters: c.distanceMeters,
          reason: `Located ${c.distanceMeters}m away in ${c.report.location.area} with matching category "${c.report.category}".`,
        };
      })
      .filter((m) => m.confidenceScore >= 60);
  }

  try {
    const prompt = `You are CityOS Duplicate Detection Engine.
Compare this NEW report against CANDIDATES nearby.
NEW REPORT:
- Title: ${newReport.title}
- Description: ${newReport.description}
- Category: ${newReport.category}
- Area: ${newReport.area}

CANDIDATES:
${nearbyCandidates.map((c, idx) => `[${idx}] ID: ${c.report.id} | Ticket: ${c.report.ticketNumber} | Title: "${c.report.title}" | Desc: "${c.report.description}" | Category: ${c.report.category} | Dist: ${c.distanceMeters}m`).join('\n')}

For each candidate, assess if it likely reports the exact same civic occurrence or physical defect.
Return a JSON array:
[
  {
    "index": number,
    "confidenceScore": number (0 to 100),
    "reason": "1-sentence explanation of spatial and semantic match"
  }
]
Filter out any candidates below 50 confidence. Raw JSON only.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.1 },
    });

    const parsed = JSON.parse(response.text || '[]');
    return parsed
      .map((item: any) => {
        const candidate = nearbyCandidates[item.index];
        if (!candidate) return null;
        return {
          id: candidate.report.id,
          ticketNumber: candidate.report.ticketNumber,
          title: candidate.report.title,
          confidenceScore: item.confidenceScore,
          distanceMeters: candidate.distanceMeters,
          reason: item.reason || `${candidate.distanceMeters}m away with similar problem details.`,
        };
      })
      .filter(Boolean)
      .filter((m: any) => m.confidenceScore >= 60);
  } catch (err) {
    console.warn('AI duplicate check fallback:', err);
    return nearbyCandidates.slice(0, 2).map((c) => ({
      id: c.report.id,
      ticketNumber: c.report.ticketNumber,
      title: c.report.title,
      confidenceScore: 75,
      distanceMeters: c.distanceMeters,
      reason: `Proximity match (${c.distanceMeters}m away) in ${c.report.location.area}.`,
    }));
  }
}

/**
 * Natural Language Query Engine for Administrators
 * Translates questions like "Show critical potholes in Koramangala" into structured data filters and summary
 */
export async function executeNaturalLanguageQuery(
  query: string,
  allReports: Report[]
): Promise<{
  summary: string;
  matchedReports: Report[];
  appliedFilters: {
    category?: string;
    priority?: string;
    status?: string;
    area?: string;
  };
}> {
  const qLower = query.toLowerCase();

  // Basic NLP filter extractor as instant base
  const detectedCategory = (['road', 'light', 'garbage', 'water', 'traffic', 'safety', 'park', 'building'] as ProblemCategory[]).find(
    (c) => qLower.includes(c) || (c === 'light' && (qLower.includes('street') || qLower.includes('lamp') || qLower.includes('bulb'))) || (c === 'road' && (qLower.includes('pothole') || qLower.includes('asphalt'))) || (c === 'garbage' && (qLower.includes('waste') || qLower.includes('trash') || qLower.includes('dump'))) || (c === 'water' && (qLower.includes('pipe') || qLower.includes('leak') || qLower.includes('flood')))
  );

  const detectedPriority = (['critical', 'high', 'medium', 'low'] as ProblemPriority[]).find((p) => qLower.includes(p));

  const detectedStatus = (['reported', 'reviewed', 'assigned', 'in_progress', 'resolved'] as ProblemStatus[]).find(
    (s) => qLower.includes(s) || (s === 'resolved' && (qLower.includes('fixed') || qLower.includes('completed') || qLower.includes('closed'))) || (s === 'in_progress' && (qLower.includes('active') || qLower.includes('working')))
  );

  const areaList = ['indiranagar', 'koramangala', 'whitefield', 'hsr layout', 'central business district', 'mg road', 'hal', 'jayanagar'];
  const detectedArea = areaList.find((a) => qLower.includes(a));

  let filtered = allReports.filter((r) => {
    if (detectedCategory && r.category !== detectedCategory) return false;
    if (detectedPriority && r.priority !== detectedPriority) return false;
    if (detectedStatus && r.status !== detectedStatus) return false;
    if (detectedArea && !r.location.area.toLowerCase().includes(detectedArea) && !r.location.address.toLowerCase().includes(detectedArea)) return false;
    return true;
  });

  const ai = getGenAi();
  if (!ai) {
    return {
      summary: `Found ${filtered.length} reports matching your criteria in the CityOS database.`,
      matchedReports: filtered,
      appliedFilters: {
        category: detectedCategory,
        priority: detectedPriority,
        status: detectedStatus,
        area: detectedArea,
      },
    };
  }

  try {
    const prompt = `You are CityOS Data Query Engine for city administrators.
Admin asked: "${query}"
Database contains ${allReports.length} total records.
Filtered candidate count: ${filtered.length}.
Candidate details:
${filtered.slice(0, 10).map((r) => `- [${r.ticketNumber}] ${r.title} | Area: ${r.location.area} | Cat: ${r.category} | Pri: ${r.priority} | Status: ${r.status}`).join('\n')}

Provide:
1. A clear, factual 2-sentence executive summary answering the question accurately with exact counts.
Return JSON:
{
  "summary": "...",
  "filterSummary": "..."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.2 },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      summary: parsed.summary || `Found ${filtered.length} matching reports based on your inquiry.`,
      matchedReports: filtered,
      appliedFilters: {
        category: detectedCategory,
        priority: detectedPriority,
        status: detectedStatus,
        area: detectedArea,
      },
    };
  } catch (err) {
    return {
      summary: `Found ${filtered.length} records matching your query.`,
      matchedReports: filtered,
      appliedFilters: {
        category: detectedCategory,
        priority: detectedPriority,
        status: detectedStatus,
        area: detectedArea,
      },
    };
  }
}

/**
 * CityOS Assistant conversational response grounded on live reports and municipal knowledge
 */
export async function getCityOsAssistantResponse(
  message: string,
  role: 'citizen' | 'worker' | 'admin',
  contextData: { reports: Report[]; alerts: any[]; stats: any }
): Promise<string> {
  const ai = getGenAi();

  const unresolvedCount = contextData.reports.filter((r) => r.status !== 'resolved').length;
  const criticalCount = contextData.reports.filter((r) => r.priority === 'critical' && r.status !== 'resolved').length;

  if (!ai) {
    if (message.toLowerCase().includes('status') || message.toLowerCase().includes('track')) {
      return `To track a report, please enter your Ticket ID (e.g. CITY-2026-001245) in the 'Track My Report' search tab. Our database currently tracks ${contextData.reports.length} total municipal incidents.`;
    }
    if (message.toLowerCase().includes('pothole') || message.toLowerCase().includes('road')) {
      const roadIssues = contextData.reports.filter((r) => r.category === 'road');
      return `There are currently ${roadIssues.length} road-related reports logged in the system. The Roads & Infrastructure Department is actively addressing critical sectors.`;
    }
    return `CityOS is operating normally. We have ${unresolvedCount} active civic issues across city zones with ${criticalCount} flagged as critical priority. How can I assist you with reporting, tracking, or department workflows?`;
  }

  try {
    const prompt = `You are the official CityOS AI Civic Assistant for municipal governance.
User role: "${role.toUpperCase()}".
User message: "${message}"

Current Live CityOS State:
- Total reports: ${contextData.reports.length}
- Open/Active reports: ${unresolvedCount}
- Critical priority reports: ${criticalCount}
- Active emergency alerts: ${contextData.alerts.length}
- Sample recent tickets: ${contextData.reports.slice(0, 6).map((r) => `[${r.ticketNumber}]: ${r.title} (${r.category}, ${r.priority}, status: ${r.status}, area: ${r.location.area})`).join('; ')}

Instructions:
- If user is a CITIZEN: Be friendly, helpful, concise, reassuring, and guide them on how to report or track issues.
- If user is a WORKER: Focus on task assignments, safety protocols, and field resolution steps.
- If user is an ADMIN: Provide analytical, concise, data-backed municipal insights and operational guidance.
- Ground your answers in the actual data provided. Never fabricate tickets or emergency alerts.
- Keep responses within 2 to 4 concise paragraphs or bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: { temperature: 0.3 },
    });

    return response.text?.trim() || 'CityOS Assistant is standing by to help with any civic queries.';
  } catch (err) {
    console.error('Assistant error:', err);
    return `CityOS Assistant is currently operating in offline mode. There are ${unresolvedCount} active civic issues currently registered in the database.`;
  }
}

// Helper: Haversine distance in meters
function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Heuristic fallback when Gemini is not called
function generateHeuristicTriage(description: string, category?: string, area?: string): AiTriageResult {
  const descLower = (description || '').toLowerCase();

  let detectedCat: ProblemCategory = (category as ProblemCategory) || 'other';
  if (descLower.includes('pothole') || descLower.includes('road') || descLower.includes('asphalt') || descLower.includes('crater')) {
    detectedCat = 'road';
  } else if (descLower.includes('light') || descLower.includes('lamp') || descLower.includes('dark') || descLower.includes('wire')) {
    detectedCat = 'light';
  } else if (descLower.includes('garbage') || descLower.includes('trash') || descLower.includes('waste') || descLower.includes('dump') || descLower.includes('bin')) {
    detectedCat = 'garbage';
  } else if (descLower.includes('water') || descLower.includes('leak') || descLower.includes('pipe') || descLower.includes('flood') || descLower.includes('drain')) {
    detectedCat = 'water';
  } else if (descLower.includes('traffic') || descLower.includes('signal') || descLower.includes('jam') || descLower.includes('gridlock')) {
    detectedCat = 'traffic';
  } else if (descLower.includes('danger') || descLower.includes('accident') || descLower.includes('safety') || descLower.includes('hazard') || descLower.includes('guardrail')) {
    detectedCat = 'safety';
  } else if (descLower.includes('tree') || descLower.includes('park') || descLower.includes('branch') || descLower.includes('bench')) {
    detectedCat = 'park';
  }

  let priority: ProblemPriority = 'medium';
  const isCritical = descLower.includes('burst') || descLower.includes('flood') || descLower.includes('high voltage') || descLower.includes('fire') || descLower.includes('hospital') || descLower.includes('severe') || descLower.includes('cave-in');
  const isHigh = descLower.includes('deep') || descLower.includes('skid') || descLower.includes('accident') || descLower.includes('pedestrian') || descLower.includes('broken rail') || descLower.includes('school');

  if (isCritical) priority = 'critical';
  else if (isHigh) priority = 'high';

  const deptMap: Record<ProblemCategory, string> = {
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

  return {
    category: detectedCat,
    suggestedPriority: priority,
    suggestedDepartment: deptMap[detectedCat] || 'dept-roads',
    urgencyReason: priority === 'critical' || priority === 'high' ? 'High public safety impact or vital corridor disruption' : 'Standard municipal maintenance queue',
    identifiedHazards: priority === 'critical' ? ['Vehicle collision risk', 'Pedestrian safety hazard'] : ['Public inconvenience'],
    cleanSummary: description.length > 50 ? description.substring(0, 50) + '...' : description || 'Reported Civic Issue',
    confidenceScore: 88,
  };
}
