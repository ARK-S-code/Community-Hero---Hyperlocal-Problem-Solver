export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type IssueStatus = 'Pending' | 'In Progress' | 'Resolved';

export interface RepairEstimate {
  cost: number;
  time: string;
  materials: string[];
}

export interface Collaborator {
  id: string;
  name: string;
  active: boolean;
  lat: number;
  lng: number;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  riskLevel: RiskLevel;
  riskJustification: string;
  status: IssueStatus;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  postalCode: string;
  createdAt: string;
  upvotes: number;
  reportedBy: string;
  mediaUrl: string;
  metadataStripped: boolean;
  trustVerified: boolean;
  historicalClimateMatch: string;
  repairEstimate: RepairEstimate;
  legalEscalationBrief: string;
  simulatedCollaborators: Collaborator[];
}

export interface UserProfile {
  name: string;
  email: string;
  points: number;
  tier: 'Bronze Hero' | 'Silver Hero' | 'Gold Hero' | 'Platinum Hero' | 'Mythic Hero';
  avatarUrl: string;
  postalCode: string;
  createdAt: string;
  totalReports: number;
  totalFixes: number;
  isGuest: boolean;
  isLoggedIn: boolean;
  password?: string;
  country?: string;
  state?: string;
  city?: string;
  level?: number;
  levelName?: string;
  xp?: number;
  maxXp?: number;
}

export interface DailyMilestone {
  id: string;
  title: string;
  pointsReward: number;
  completed: boolean;
}

export interface SectorRisk {
  sectorId: string;
  name: string;
  historicalReportsCount: number;
  failureRiskPercent: number;
  primaryRiskType: string;
  lat: number;
  lng: number;
  radius: number; // in meters/pixels for visualization
}
