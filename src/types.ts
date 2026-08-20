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
  estimatedResolution?: string;
  aiSuggestedCategory?: ProblemCategory;
  aiConfidence?: number;
  aiTriageNotes?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  icon: string;
  head: string;
  totalStaff: number;
  activeWorkers: number;
  openIssues: number;
  resolvedThisMonth: number;
  avgResolutionHours: number;
}

export interface Worker {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  phone: string;
  avatar: string;
  activeTasksCount: number;
  status: 'on_duty' | 'off_duty' | 'on_break';
  currentLat: number;
  currentLng: number;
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
  category: ProblemCategory;
  impact: 'Critical' | 'High' | 'Medium' | 'Low';
  recommendation: string;
  timestamp: string;
}

export interface CityStats {
  problemsToday: number;
  resolvedToday: number;
  openProblems: number;
  criticalProblems: number;
  avgResolutionDays: number;
  slaCompliancePercent: number;
  categoryCounts: Record<ProblemCategory, number>;
  statusCounts: Record<ProblemStatus, number>;
  priorityCounts: Record<ProblemPriority, number>;
  recentActivity: Array<{
    id: string;
    ticketNumber: string;
    action: string;
    time: string;
    category: ProblemCategory;
  }>;
}

export interface DuplicateMatch {
  existingReport: Report;
  confidenceScore: number; // 0 to 100
  distanceMeters: number;
  similarityReason: string;
}

export interface AiTriageResult {
  category: ProblemCategory;
  suggestedPriority: ProblemPriority;
  suggestedDepartment: string;
  urgencyReason: string;
  identifiedHazards: string[];
  cleanSummary: string;
  confidenceScore: number;
}
