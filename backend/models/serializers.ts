import type {
  Patient,
  Ambulance,
  EmergencyRequest,
  CompletedEmergency,
  AmbulanceStatus,
  EmergencyStatus,
  PriorityLevel,
  EmergencyType,
  VehicleType,
} from '../../src/types/index.ts';

export interface DbUserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: 'Admin' | 'Dispatcher' | 'Hospital Staff';
  status: 'Approved' | 'Pending';
  created_at: string;
}

export interface DbPatientRow {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contact: string;
  blood_group: string;
  address: string;
  medical_history: string;
  allergies: string | null;
  emergency_contact: string;
  created_at: string;
}

export interface DbAmbulanceRow {
  id: string;
  plate_number: string;
  driver_name: string;
  driver_contact: string;
  vehicle_type: string;
  current_location_id: string;
  current_location_name: string;
  status: string;
  assigned_emergency_id: string | null;
  assigned_patient_name: string | null;
  equipment_json: string;
  total_trips_completed: number;
  joined_at: string;
}

export interface DbEmergencyRow {
  id: string;
  patient_id: string;
  patient_name: string;
  age: number;
  contact: string;
  emergency_type: string;
  location_id: string;
  location_name: string;
  priority: string;
  status: string;
  assigned_ambulance_id: string | null;
  assigned_ambulance_plate: string | null;
  driver_name: string | null;
  destination_hospital_id: string | null;
  destination_hospital_name: string | null;
  reported_at: string;
  dispatched_at: string | null;
  completed_at: string | null;
  notes: string | null;
  calculated_distance_km: number | null;
  estimated_arrival_mins: number | null;
}

export interface DbHistoryRow {
  case_id: string;
  emergency_id: string;
  patient_id: string;
  patient_name: string;
  emergency_type: string;
  priority: string;
  ambulance_id: string;
  driver_name: string;
  pickup_location: string;
  hospital_name: string;
  total_distance_km: number;
  response_time_mins: number;
  completed_at: string;
  outcome_note: string;
}

export function serializeUser(row: DbUserRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status || 'Approved',
    createdAt: row.created_at,
  };
}

export function serializePatient(row: DbPatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    gender: row.gender,
    contact: row.contact,
    bloodGroup: row.blood_group,
    address: row.address,
    medicalHistory: row.medical_history,
    allergies: row.allergies || '',
    emergencyContact: row.emergency_contact,
    createdAt: row.created_at,
  };
}

export function serializeAmbulance(row: DbAmbulanceRow): Ambulance {
  let equipment: string[] = [];
  try {
    equipment = JSON.parse(row.equipment_json || '[]');
  } catch {
    equipment = [];
  }
  return {
    id: row.id,
    plateNumber: row.plate_number,
    driverName: row.driver_name,
    driverContact: row.driver_contact,
    vehicleType: row.vehicle_type as VehicleType,
    currentLocationId: row.current_location_id,
    currentLocationName: row.current_location_name,
    status: row.status as AmbulanceStatus,
    assignedEmergencyId: row.assigned_emergency_id || undefined,
    assignedPatientName: row.assigned_patient_name || undefined,
    equipment,
    totalTripsCompleted: row.total_trips_completed,
    joinedAt: row.joined_at,
  };
}

export function serializeEmergency(row: DbEmergencyRow): EmergencyRequest {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    age: row.age,
    contact: row.contact,
    emergencyType: row.emergency_type as EmergencyType,
    locationId: row.location_id,
    locationName: row.location_name,
    priority: row.priority as PriorityLevel,
    status: row.status as EmergencyStatus,
    assignedAmbulanceId: row.assigned_ambulance_id || undefined,
    assignedAmbulancePlate: row.assigned_ambulance_plate || undefined,
    driverName: row.driver_name || undefined,
    destinationHospitalId: row.destination_hospital_id || undefined,
    destinationHospitalName: row.destination_hospital_name || undefined,
    reportedAt: row.reported_at,
    dispatchedAt: row.dispatched_at || undefined,
    completedAt: row.completed_at || undefined,
    notes: row.notes || undefined,
    calculatedDistanceKm: row.calculated_distance_km ?? undefined,
    estimatedArrivalMins: row.estimated_arrival_mins ?? undefined,
  };
}

export function serializeHistory(row: DbHistoryRow): CompletedEmergency {
  return {
    caseId: row.case_id,
    emergencyId: row.emergency_id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    emergencyType: row.emergency_type as EmergencyType,
    priority: row.priority as PriorityLevel,
    ambulanceId: row.ambulance_id,
    driverName: row.driver_name,
    pickupLocation: row.pickup_location,
    hospitalName: row.hospital_name,
    totalDistanceKm: row.total_distance_km,
    responseTimeMins: row.response_time_mins,
    completedAt: row.completed_at,
    outcomeNote: row.outcome_note,
  };
}
