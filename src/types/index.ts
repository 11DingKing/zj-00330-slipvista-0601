export interface District {
  id: string;
  name: string;
  totalCrossings: number;
}

export type CrossingStatus = 'completed' | 'inProgress' | 'pending';

export interface Crossing {
  id: string;
  districtId: string;
  name: string;
  status: CrossingStatus;
  material: string;
  area: number;
  completedAt: string;
  complaintsBefore: number;
  complaintsAfter: number;
}

export interface Material {
  id: string;
  name: string;
  color: string;
}

export type TimeRange = 'week' | 'month';

export interface DashboardState {
  districts: District[];
  crossings: Crossing[];
  materials: Material[];
  timeRange: TimeRange;
  selectedDistrictId: string | null;
  lastUpdated: number;
  refreshTick: number;
}

export interface DashboardActions {
  setTimeRange: (range: TimeRange) => void;
  setSelectedDistrict: (id: string | null) => void;
  triggerRefresh: () => void;
  resetData: () => void;
}

export interface DistrictStats {
  districtId: string;
  districtName: string;
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  coverage: number;
  rank: number;
}

export interface MaterialStats {
  materialId: string;
  materialName: string;
  color: string;
  count: number;
  area: number;
  percentage: number;
}

export interface TrendDataPoint {
  label: string;
  count: number;
  date: Date;
}

export interface ComplaintData {
  districtName: string;
  before: number;
  after: number;
  reduction: number;
}

export interface CompletionItem {
  id: string;
  districtName: string;
  crossingName: string;
  materialName: string;
  area: number;
  completedAt: Date;
}
