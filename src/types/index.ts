export type PriorityLevel = 'P1' | 'P2' | 'P3' | 'P4';

export type EmergencyStatus = 'Pending' | 'Assigned' | 'Completed' | 'Cancelled';

export type AmbulanceStatus = 'Available' | 'Assigned' | 'On the Way' | 'Busy' | 'Completed';

export type UserRole = 'Admin' | 'Dispatcher' | 'Hospital Staff';

export type AccountStatus = 'Approved' | 'Pending';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status?: AccountStatus;
  createdAt?: string;
}

export type VehicleType = 'ALS (Advanced Life Support)' | 'BLS (Basic Life Support)' | 'MICU (Mobile ICU)' | 'First Responder';

export type EmergencyType = 
  | 'Cardiac Arrest'
  | 'Severe Road Accident'
  | 'Acute Stroke'
  | 'Major Trauma / Bleeding'
  | 'Respiratory Distress'
  | 'Severe Burn'
  | 'Unconscious / Seizure'
  | 'Fracture / Fall'
  | 'Other Emergency';

export interface Patient {
  id: string; // e.g., PAT-101
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contact: string;
  bloodGroup: string;
  address: string;
  medicalHistory: string;
  allergies?: string;
  emergencyContact: string;
  createdAt: string;
}

export interface EmergencyRequest {
  id: string; // e.g., EMR-501
  patientId: string;
  patientName: string;
  age: number;
  contact: string;
  emergencyType: EmergencyType;
  locationId: string; // Location node ID
  locationName: string;
  priority: PriorityLevel;
  status: EmergencyStatus;
  assignedAmbulanceId?: string;
  assignedAmbulancePlate?: string;
  driverName?: string;
  destinationHospitalId?: string;
  destinationHospitalName?: string;
  reportedAt: string;
  dispatchedAt?: string;
  completedAt?: string;
  notes?: string;
  calculatedDistanceKm?: number;
  estimatedArrivalMins?: number;
}

export interface Ambulance {
  id: string; // e.g., AMB-01
  plateNumber: string;
  driverName: string;
  driverContact: string;
  vehicleType: VehicleType;
  currentLocationId: string;
  currentLocationName: string;
  status: AmbulanceStatus;
  assignedEmergencyId?: string;
  assignedPatientName?: string;
  equipment: string[];
  totalTripsCompleted: number;
  joinedAt: string;
}

export interface GraphNode {
  id: string;
  name: string;
  shortCode: string;
  type: 'hospital' | 'station' | 'junction' | 'zone';
  x: number; // SVG coordinate
  y: number; // SVG coordinate
  description: string;
  isHub?: boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  distanceKm: number;
  avgTimeMins: number;
  roadName: string;
}

export interface DijkstraStep {
  step: number;
  currentNode: string;
  currentNodeName: string;
  visitedNodes: string[];
  unvisitedNodes: string[];
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
  explanation: string;
  relaxedEdge?: { from: string; to: string; weight: number };
}

export interface RouteResult {
  source: string;
  sourceName: string;
  destination: string;
  destinationName: string;
  path: string[];
  pathNames: string[];
  edgesTraversed: GraphEdge[];
  totalDistanceKm: number;
  totalTimeMins: number;
  steps: DijkstraStep[];
}

export interface CompletedEmergency {
  caseId: string;
  emergencyId: string;
  patientId: string;
  patientName: string;
  emergencyType: EmergencyType;
  priority: PriorityLevel;
  ambulanceId: string;
  driverName: string;
  pickupLocation: string;
  hospitalName: string;
  totalDistanceKm: number;
  responseTimeMins: number;
  completedAt: string;
  outcomeNote: string;
}

export interface SystemAction {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  dsaConcept: 'Priority Queue (Heap)' | 'Linked List' | 'Queue (FIFO)' | 'Graph (Dijkstra)' | 'Stack (LIFO)';
}

export interface SimulationState {
  isActive: boolean;
  intervalMs: number;
  lastUpdatedTime: string;
  eventLog: string[];
}
