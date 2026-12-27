export type UserRole = 'citizen' | 'worker' | 'admin';

export type ProblemCategory = 
  | 'road' 
  | 'light' 
  | 'garbage' 
  | 'water' 
  | 'traffic' 
  | 'safety' 
  | 'park' 
  | 'building' 
  | 'other';

export type ProblemPriority = 'critical' | 'high' | 'medium' | 'low';

export type ProblemStatus = 
  | 'reported' 
  | 'reviewed' 
  | 'assigned' 
  | 'in_progress' 
  | 'resolved';

export interface LocationInfo {
  address: string;
  landmark?: string;
  area: string;
  lat: number;
  lng: number;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  status: ProblemStatus;
  actor: string;
  note: string;
}

export interface Report {
  id: string;
  ticketNumber: string; // e.g. CITY-2026-001245
  title: string;
  description: string;
  category: ProblemCategory;
  priority: ProblemPriority;
  status: ProblemStatus;
  location: LocationInfo;
  photoUrl?: string;
  proofOfWorkPhotoUrl?: string;
  completionNotes?: string;
  citizenName?: string;
  citizenPhone?: string;
  citizenEmail?: string;
  anonymous: boolean;
  departmentId?: string;
  assignedWorkerId?: string | null;
  assignedWorkerName?: string | null;
  duplicatesCount: number;
  mergedReportIds?: string[];
  upvotes: number;
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  slaHours: number;
  /** Ticket number of the report this one was merged into. */
  mergedInto?: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  /** The three numbers below are counted from the reports. */
  openIssues?: number;
  resolvedIssues?: number;
  avgResolutionHours?: number | null;
}

export interface Worker {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  phone: string;
  status: 'on_duty' | 'off_duty' | 'on_break';
}

export interface CivicAlert {
  id: string;
  type: 'emergency' | 'warning' | 'info' | 'maintenance';
  title: string;
  message: string;
  affectedAreas: string[];
  validUntil: string;
  isSimulated: boolean;
  createdAt: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
}

export interface CityInsight {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium';
  area: string;
  actionableRecommendation: string;
  relatedReportIds: string[];
}

export interface CityStats {
  totalReports: number;
  openProblems: number;
  criticalProblems: number;
  resolvedThisWeek: number;
  /** null means that nothing has been repaired yet. */
  avgResolutionHours: number | null;
  onTimePercent: number | null;
  categoryCounts: Record<ProblemCategory, number>;
  trend: { day: string; reported: number; resolved: number }[];
}

export interface DuplicateMatch {
  id: string;
  ticketNumber: string;
  title: string;
  confidenceScore: number;
  reason: string;
  distanceMeters: number;
}

export interface AiTriageResult {
  category: ProblemCategory;
  suggestedPriority: ProblemPriority;
  suggestedDepartment: string;
  urgencyReason: string;
  identifiedHazards: string[];
  cleanSummary: string;
  source: 'ai' | 'rules';
}

export interface QueryAnswer {
  summary: string;
  source: 'ai' | 'rules';
  matchedReports: Report[];
}
