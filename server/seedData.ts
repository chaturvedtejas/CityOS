import { Report, Department, Worker, CivicAlert, CityInsight } from '../src/types';

export const initialDepartments: Department[] = [
  {
    id: 'dept-roads',
    name: 'Roads & Infrastructure',
    code: 'ROADS',
    icon: 'Road',
    head: 'Eng. Ramesh Kumar',
    totalStaff: 48,
    activeWorkers: 32,
    openIssues: 42,
    resolvedThisMonth: 184,
    avgResolutionHours: 36,
  },
  {
    id: 'dept-electric',
    name: 'Electricity & Street Lighting',
    code: 'ELEC',
    icon: 'Lightbulb',
    head: 'Sunita Sharma',
    totalStaff: 36,
    activeWorkers: 24,
    openIssues: 19,
    resolvedThisMonth: 156,
    avgResolutionHours: 18,
  },
  {
    id: 'dept-water',
    name: 'Water Supply & Drainage',
    code: 'WATER',
    icon: 'Droplets',
    head: 'Arun Deshmukh',
    totalStaff: 42,
    activeWorkers: 28,
    openIssues: 28,
    resolvedThisMonth: 142,
    avgResolutionHours: 24,
  },
  {
    id: 'dept-waste',
    name: 'Solid Waste Management',
    code: 'WASTE',
    icon: 'Trash2',
    head: 'Meera Nair',
    totalStaff: 64,
    activeWorkers: 52,
    openIssues: 15,
    resolvedThisMonth: 310,
    avgResolutionHours: 12,
  },
  {
    id: 'dept-traffic',
    name: 'Traffic & Signals',
    code: 'TRAFFIC',
    icon: 'TrafficCone',
    head: 'Insp. Vikram Rao',
    totalStaff: 28,
    activeWorkers: 18,
    openIssues: 11,
    resolvedThisMonth: 89,
    avgResolutionHours: 14,
  },
  {
    id: 'dept-safety',
    name: 'Public Safety & Hazards',
    code: 'SAFETY',
    icon: 'ShieldAlert',
    head: 'Ananya Roy',
    totalStaff: 30,
    activeWorkers: 20,
    openIssues: 8,
    resolvedThisMonth: 74,
    avgResolutionHours: 8,
  },
  {
    id: 'dept-parks',
    name: 'Parks & Urban Greenery',
    code: 'PARKS',
    icon: 'Trees',
    head: 'Devendra Patel',
    totalStaff: 22,
    activeWorkers: 14,
    openIssues: 12,
    resolvedThisMonth: 62,
    avgResolutionHours: 48,
  },
  {
    id: 'dept-building',
    name: 'Public Buildings & Works',
    code: 'BUILD',
    icon: 'Building2',
    head: 'Pooja Hegde',
    totalStaff: 18,
    activeWorkers: 12,
    openIssues: 7,
    resolvedThisMonth: 41,
    avgResolutionHours: 56,
  }
];

export const initialWorkers: Worker[] = [
  {
    id: 'w-101',
    name: 'Suresh Patil',
    departmentId: 'dept-electric',
    departmentName: 'Electricity & Street Lighting',
    phone: '+91 98451 22341',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    activeTasksCount: 2,
    status: 'on_duty',
    currentLat: 12.9716,
    currentLng: 77.5946,
  },
  {
    id: 'w-102',
    name: 'Kavita Sundaram',
    departmentId: 'dept-roads',
    departmentName: 'Roads & Infrastructure',
    phone: '+91 98451 88920',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    activeTasksCount: 3,
    status: 'on_duty',
    currentLat: 12.9784,
    currentLng: 77.6408,
  },
  {
    id: 'w-103',
    name: 'Mohammed Aslam',
    departmentId: 'dept-water',
    departmentName: 'Water Supply & Drainage',
    phone: '+91 98452 44109',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    activeTasksCount: 1,
    status: 'on_duty',
    currentLat: 12.9352,
    currentLng: 77.6245,
  },
  {
    id: 'w-104',
    name: 'Deepak Varma',
    departmentId: 'dept-waste',
    departmentName: 'Solid Waste Management',
    phone: '+91 98453 11874',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    activeTasksCount: 2,
    status: 'on_duty',
    currentLat: 12.9279,
    currentLng: 77.6834,
  },
  {
    id: 'w-105',
    name: 'Rajesh Goud',
    departmentId: 'dept-traffic',
    departmentName: 'Traffic & Signals',
    phone: '+91 98454 99281',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    activeTasksCount: 1,
    status: 'on_duty',
    currentLat: 12.9912,
    currentLng: 77.5684,
  }
];

export const initialAlerts: CivicAlert[] = [
  {
    id: 'alt-01',
    type: 'warning',
    title: 'Monsoon Heavy Rain & Drainage Advisory',
    message: 'Meteorological department predicts heavy showers in East and South zones between 4 PM and 9 PM. Rapid response drainage squads have been placed on standby.',
    affectedAreas: ['Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield'],
    validUntil: '2026-08-21T23:59:59Z',
    isSimulated: true,
    createdAt: '2026-08-20T06:00:00Z',
    priority: 'high'
  },
  {
    id: 'alt-02',
    type: 'maintenance',
    title: 'Scheduled Water Supply Pipeline Interruption',
    message: 'Main line valve replacement scheduled for Koramangala 4th Block on Thursday 10:00 AM to 4:00 PM. Water tankers deployed for emergency backup.',
    affectedAreas: ['Koramangala', 'Ejipura'],
    validUntil: '2026-08-21T18:00:00Z',
    isSimulated: true,
    createdAt: '2026-08-19T14:30:00Z',
    priority: 'medium'
  },
  {
    id: 'alt-03',
    type: 'info',
    title: 'Major Junction Flyover Resurfacing Complete',
    message: 'Resurfacing work at Old Airport Road junction has been completed 2 days ahead of schedule. Normal traffic flow restored.',
    affectedAreas: ['HAL', 'Domlur', 'Indiranagar'],
    validUntil: '2026-08-22T12:00:00Z',
    isSimulated: true,
    createdAt: '2026-08-19T09:15:00Z',
    priority: 'low'
  }
];

export const initialReports: Report[] = [
  {
    id: 'rep-1001',
    ticketNumber: 'CITY-2026-001245',
    title: 'Deep hazardous pothole near 100ft Road bus stop',
    description: 'A deep crater has formed in the middle lane right where buses stop. Two two-wheelers skidded this morning during rain.',
    category: 'road',
    priority: 'critical',
    status: 'in_progress',
    location: {
      address: 'Near Bus Stop 14, 100ft Road, Indiranagar',
      landmark: 'Opposite Metro Pillar 182',
      area: 'Indiranagar',
      lat: 12.9784,
      lng: 77.6408,
    },
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Aditya Rao',
    citizenPhone: '+91 98450 11223',
    citizenEmail: 'aditya.rao@gmail.com',
    anonymous: false,
    departmentId: 'dept-roads',
    assignedWorkerId: 'w-102',
    assignedWorkerName: 'Kavita Sundaram',
    duplicatesCount: 3,
    mergedReportIds: ['rep-1001-dup1', 'rep-1001-dup2'],
    upvotes: 24,
    timeline: [
      {
        id: 't-1',
        timestamp: '2026-08-19T08:30:00Z',
        status: 'reported',
        actor: 'Citizen (Aditya Rao)',
        note: 'Report submitted via CityOS Mobile Portal with photo and location.'
      },
      {
        id: 't-2',
        timestamp: '2026-08-19T09:00:00Z',
        status: 'reviewed',
        actor: 'City Operations AI & Triage Desk',
        note: 'Triaged as CRITICAL priority due to arterial bus route & multiple slip hazard reports.'
      },
      {
        id: 't-3',
        timestamp: '2026-08-19T10:15:00Z',
        status: 'assigned',
        actor: 'Admin (Eng. Ramesh Kumar)',
        note: 'Assigned to Ward 82 Road Surface Squad (Lead: Kavita Sundaram).'
      },
      {
        id: 't-4',
        timestamp: '2026-08-20T07:45:00Z',
        status: 'in_progress',
        actor: 'Worker (Kavita Sundaram)',
        note: 'Cold-mix asphalt truck on site. Safety cones and barricades placed.'
      }
    ],
    createdAt: '2026-08-19T08:30:00Z',
    updatedAt: '2026-08-20T07:45:00Z',
    slaHours: 24,
    estimatedResolution: '2026-08-20T14:00:00Z'
  },
  {
    id: 'rep-1002',
    ticketNumber: 'CITY-2026-001246',
    title: 'Flickering street light creating dark hazard zone',
    description: 'The pole streetlight number EL-402 has been non-functional and sparking intermittently for 3 nights, leaving pedestrian crosswalk pitch dark.',
    category: 'light',
    priority: 'high',
    status: 'assigned',
    location: {
      address: '5th Cross, 8th Main, Koramangala 4th Block',
      landmark: 'Near Bethany High School',
      area: 'Koramangala',
      lat: 12.9352,
      lng: 77.6245,
    },
    photoUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Sneha Kulkarni',
    citizenPhone: '+91 98452 99881',
    anonymous: false,
    departmentId: 'dept-electric',
    assignedWorkerId: 'w-101',
    assignedWorkerName: 'Suresh Patil',
    duplicatesCount: 1,
    mergedReportIds: [],
    upvotes: 14,
    timeline: [
      {
        id: 't-10',
        timestamp: '2026-08-19T19:20:00Z',
        status: 'reported',
        actor: 'Citizen (Sneha Kulkarni)',
        note: 'Report submitted. Photo shows non-functioning pole in front of school lane.'
      },
      {
        id: 't-11',
        timestamp: '2026-08-19T20:00:00Z',
        status: 'reviewed',
        actor: 'Triage System',
        note: 'Categorized to Electricity & Street Lighting. High priority due to school pedestrian zone.'
      },
      {
        id: 't-12',
        timestamp: '2026-08-20T08:00:00Z',
        status: 'assigned',
        actor: 'Admin (Sunita Sharma)',
        note: 'Assigned to Suresh Patil for LED driver and cable insulation replacement.'
      }
    ],
    createdAt: '2026-08-19T19:20:00Z',
    updatedAt: '2026-08-20T08:00:00Z',
    slaHours: 24,
    estimatedResolution: '2026-08-20T18:00:00Z'
  },
  {
    id: 'rep-1003',
    ticketNumber: 'CITY-2026-001247',
    title: 'Drinking water pipeline rupture flooding sidewalk',
    description: 'Clean drinking water is gushing out of an underground pipeline fracture and flooding the footpath and road shoulder.',
    category: 'water',
    priority: 'critical',
    status: 'reviewed',
    location: {
      address: 'Outer Ring Road Service Rd, Sector 2',
      landmark: 'Near HSR BDA Complex',
      area: 'HSR Layout',
      lat: 12.9121,
      lng: 77.6446,
    },
    photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Pradeep Gowda',
    citizenPhone: '+91 97410 88231',
    anonymous: false,
    departmentId: 'dept-water',
    assignedWorkerId: null,
    assignedWorkerName: null,
    duplicatesCount: 2,
    mergedReportIds: [],
    upvotes: 31,
    timeline: [
      {
        id: 't-20',
        timestamp: '2026-08-20T06:15:00Z',
        status: 'reported',
        actor: 'Citizen (Pradeep Gowda)',
        note: 'Reported with GPS location. Major clean water loss occurring.'
      },
      {
        id: 't-21',
        timestamp: '2026-08-20T06:30:00Z',
        status: 'reviewed',
        actor: 'Triage System',
        note: 'Flagged as CRITICAL: Potable water conservation & road erosion risk.'
      }
    ],
    createdAt: '2026-08-20T06:15:00Z',
    updatedAt: '2026-08-20T06:30:00Z',
    slaHours: 12,
    estimatedResolution: '2026-08-20T16:00:00Z'
  },
  {
    id: 'rep-1004',
    ticketNumber: 'CITY-2026-001248',
    title: 'Commercial garbage dumped on corner vacant plot',
    description: 'Several sacks of unsegregated restaurant waste and plastic packaging have accumulated overnight, creating foul smell and stray animal gathering.',
    category: 'garbage',
    priority: 'medium',
    status: 'in_progress',
    location: {
      address: '12th Main Road, HAL 2nd Stage',
      landmark: 'Next to Community Park Gate 3',
      area: 'Indiranagar',
      lat: 12.9698,
      lng: 77.6492,
    },
    photoUrl: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Anonymous Citizen',
    citizenPhone: '',
    anonymous: true,
    departmentId: 'dept-waste',
    assignedWorkerId: 'w-104',
    assignedWorkerName: 'Deepak Varma',
    duplicatesCount: 0,
    mergedReportIds: [],
    upvotes: 9,
    timeline: [
      {
        id: 't-30',
        timestamp: '2026-08-19T11:00:00Z',
        status: 'reported',
        actor: 'Citizen (Anonymous)',
        note: 'Reported without identity disclosure.'
      },
      {
        id: 't-31',
        timestamp: '2026-08-19T12:00:00Z',
        status: 'assigned',
        actor: 'Admin (Meera Nair)',
        note: 'Scheduled for afternoon waste compactor pickup.'
      },
      {
        id: 't-32',
        timestamp: '2026-08-20T08:15:00Z',
        status: 'in_progress',
        actor: 'Worker (Deepak Varma)',
        note: 'Sanitation team arrived with loader. Sanitization spray to follow after clearance.'
      }
    ],
    createdAt: '2026-08-19T11:00:00Z',
    updatedAt: '2026-08-20T08:15:00Z',
    slaHours: 24,
    estimatedResolution: '2026-08-20T13:00:00Z'
  },
  {
    id: 'rep-1005',
    ticketNumber: 'CITY-2026-001249',
    title: 'Broken pedestrian guardrail at busy traffic island',
    description: 'Vehicle collided with pedestrian metal guardrail last night. Twisted iron bars are protruding into walking path.',
    category: 'safety',
    priority: 'high',
    status: 'resolved',
    location: {
      address: 'Trinity Circle Traffic Island, MG Road',
      landmark: 'Near Trinity Metro Station Entrance B',
      area: 'Central Business District',
      lat: 12.9729,
      lng: 77.6186,
    },
    photoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
    proofOfWorkPhotoUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80',
    completionNotes: 'Damaged 4-meter guardrail section cut and removed. New reinforced safety barricade welded and yellow reflective tape installed.',
    citizenName: 'Karthik Narayanan',
    citizenPhone: '+91 99801 77210',
    anonymous: false,
    departmentId: 'dept-safety',
    assignedWorkerId: 'w-102',
    assignedWorkerName: 'Kavita Sundaram',
    duplicatesCount: 1,
    mergedReportIds: [],
    upvotes: 18,
    timeline: [
      {
        id: 't-40',
        timestamp: '2026-08-18T07:00:00Z',
        status: 'reported',
        actor: 'Citizen (Karthik Narayanan)',
        note: 'Reported hazard.'
      },
      {
        id: 't-41',
        timestamp: '2026-08-18T07:30:00Z',
        status: 'assigned',
        actor: 'Triage Desk',
        note: 'Fast-tracked to public safety fabrication squad.'
      },
      {
        id: 't-42',
        timestamp: '2026-08-18T09:00:00Z',
        status: 'in_progress',
        actor: 'Worker (Kavita Sundaram)',
        note: 'Work commenced with portable welding unit.'
      },
      {
        id: 't-43',
        timestamp: '2026-08-18T13:30:00Z',
        status: 'resolved',
        actor: 'Worker (Kavita Sundaram)',
        note: 'Work completed. Photographic verification verified by supervisor.'
      }
    ],
    createdAt: '2026-08-18T07:00:00Z',
    updatedAt: '2026-08-18T13:30:00Z',
    resolvedAt: '2026-08-18T13:30:00Z',
    slaHours: 12
  },
  {
    id: 'rep-1006',
    ticketNumber: 'CITY-2026-001250',
    title: 'Traffic signal timer stuck on permanent red',
    description: 'Signal controller board glitch causing northbound lane to stay red for over 10 minutes, causing 1.5km backup towards ITPL.',
    category: 'traffic',
    priority: 'critical',
    status: 'assigned',
    location: {
      address: 'Hope Farm Junction, Whitefield Main Road',
      landmark: 'Hope Farm Circle',
      area: 'Whitefield',
      lat: 12.9845,
      lng: 77.7512,
    },
    photoUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Rohan Mehta',
    citizenPhone: '+91 98455 33219',
    anonymous: false,
    departmentId: 'dept-traffic',
    assignedWorkerId: 'w-105',
    assignedWorkerName: 'Rajesh Goud',
    duplicatesCount: 5,
    mergedReportIds: [],
    upvotes: 45,
    timeline: [
      {
        id: 't-50',
        timestamp: '2026-08-20T07:10:00Z',
        status: 'reported',
        actor: 'Citizen (Rohan Mehta)',
        note: 'Severe peak hour gridlock reported.'
      },
      {
        id: 't-51',
        timestamp: '2026-08-20T07:20:00Z',
        status: 'assigned',
        actor: 'Admin (Insp. Vikram Rao)',
        note: 'Assigned to field technician Rajesh Goud for logic board reset.'
      }
    ],
    createdAt: '2026-08-20T07:10:00Z',
    updatedAt: '2026-08-20T07:20:00Z',
    slaHours: 4,
    estimatedResolution: '2026-08-20T09:30:00Z'
  },
  {
    id: 'rep-1007',
    ticketNumber: 'CITY-2026-001251',
    title: 'Fallen tree bough blocking park jogging track',
    description: 'Large eucalyptus branch snapped during thunderstorm and is blocking the inner walking path. No injuries reported.',
    category: 'park',
    priority: 'low',
    status: 'reported',
    location: {
      address: 'Cubbon Park, Near Bamboo Grove Track',
      landmark: 'Near High Court Gate',
      area: 'Central Business District',
      lat: 12.9763,
      lng: 77.5929,
    },
    photoUrl: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=600&auto=format&fit=crop&q=80',
    citizenName: 'Maya Sen',
    citizenPhone: '+91 99001 22340',
    anonymous: false,
    departmentId: 'dept-parks',
    assignedWorkerId: null,
    assignedWorkerName: null,
    duplicatesCount: 0,
    mergedReportIds: [],
    upvotes: 6,
    timeline: [
      {
        id: 't-60',
        timestamp: '2026-08-20T06:45:00Z',
        status: 'reported',
        actor: 'Citizen (Maya Sen)',
        note: 'Morning walker reported path obstruction.'
      }
    ],
    createdAt: '2026-08-20T06:45:00Z',
    updatedAt: '2026-08-20T06:45:00Z',
    slaHours: 48
  }
];

export const initialInsights: CityInsight[] = [
  {
    id: 'ins-01',
    title: 'High Streetlight Failure Cluster in Ward 84',
    description: '14 streetlight issues reported within a 400m radius in Koramangala 4th Block over the last 14 days.',
    category: 'light',
    impact: 'High',
    recommendation: 'Suspected underground feeder cable degradation. Recommend proactive transformer substation inspection rather than individual bulb replacements.',
    timestamp: '2026-08-20T05:00:00Z'
  },
  {
    id: 'ins-02',
    title: 'Road Damage Surge Post Monsoon Rains (+34%)',
    description: 'Pothole and asphalt degradation reports increased by 34% in East Zone following this week\'s precipitation.',
    category: 'road',
    impact: 'Critical',
    recommendation: 'Deploy mobile cold-mix asphalt quick-patch units to arterial corridors (100ft Rd, Outer Ring Rd, Sarjapur Rd) during off-peak hours.',
    timestamp: '2026-08-19T18:00:00Z'
  },
  {
    id: 'ins-03',
    title: 'Solid Waste Weekend Accumulation Spike',
    description: 'Commercial area garbage complaints peak between Saturday 8 PM and Sunday 11 AM around restaurant clusters.',
    category: 'garbage',
    impact: 'Medium',
    recommendation: 'Introduce targeted late-night 11 PM commercial waste collection route for Indiranagar 100ft Road and Koramangala 80ft Road.',
    timestamp: '2026-08-19T12:30:00Z'
  }
];
