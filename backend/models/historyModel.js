import db from '../config/database.js';

export function mapHistoryRow(row) {
  if (!row) return null;
  return {
    caseId: row.history_id,
    emergencyId: row.emergency_id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    emergencyType: row.emergency_type,
    priority: row.priority,
    ambulanceId: row.ambulance_id || 'AMB-01',
    driverName: row.driver_name,
    pickupLocation: row.pickup_location,
    hospitalName: row.hospital_name,
    totalDistanceKm: Number(row.total_distance_km),
    responseTimeMins: Number(row.response_time_mins),
    completedAt: row.completion_time,
    outcomeNote: row.outcome_note,
    completionStatus: row.completion_status,
  };
}

export function findAllHistory() {
  const rows = db
    .prepare('SELECT * FROM emergency_history ORDER BY completion_time DESC, history_id DESC')
    .all();
  return rows.map(mapHistoryRow);
}
