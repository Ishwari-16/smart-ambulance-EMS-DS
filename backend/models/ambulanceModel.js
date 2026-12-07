import db from '../config/database.js';

export function mapAmbulanceRow(row) {
  if (!row) return null;
  let equipment = [];
  try {
    equipment = JSON.parse(row.equipment_json || '[]');
  } catch {
    equipment = [];
  }
  return {
    id: row.ambulance_id,
    plateNumber: row.plate_number,
    driverName: row.driver_name,
    driverContact: row.driver_contact,
    vehicleType: row.vehicle_type,
    currentLocationId: row.current_location_id,
    currentLocationName: row.current_location,
    status: row.status,
    assignedEmergencyId: row.assigned_emergency_id || undefined,
    assignedPatientName: row.assigned_patient_name || undefined,
    equipment,
    totalTripsCompleted: row.total_trips_completed,
    joinedAt: row.joined_at,
  };
}

export function findAllAmbulances() {
  const rows = db.prepare('SELECT * FROM ambulances ORDER BY ambulance_id ASC').all();
  return rows.map(mapAmbulanceRow);
}

export function findAvailableAmbulances() {
  const rows = db
    .prepare("SELECT * FROM ambulances WHERE status = 'Available' ORDER BY ambulance_id ASC")
    .all();
  return rows.map(mapAmbulanceRow);
}

export function findAmbulanceById(ambulanceId) {
  const row = db.prepare('SELECT * FROM ambulances WHERE ambulance_id = ?').get(ambulanceId);
  return mapAmbulanceRow(row);
}

export function createAmbulance(data) {
  db.prepare(`
    INSERT INTO ambulances (
      ambulance_id, plate_number, driver_name, driver_contact, vehicle_type,
      current_location_id, current_location, status, equipment_json,
      total_trips_completed, joined_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.id,
    data.plateNumber,
    data.driverName,
    data.driverContact || '',
    data.vehicleType || 'ALS (Advanced Life Support)',
    data.currentLocationId || 'H1',
    data.currentLocationName,
    data.status || 'Available',
    JSON.stringify(data.equipment || []),
    Number(data.totalTripsCompleted || 0),
    data.joinedAt || new Date().toISOString().slice(0, 10)
  );
  return findAmbulanceById(data.id);
}

export function updateAmbulance(ambulanceId, updates) {
  const existing = findAmbulanceById(ambulanceId);
  if (!existing) return null;

  const nextStatus = updates.status || existing.status;
  const shouldClearAssignment = nextStatus === 'Available';

  db.prepare(`
    UPDATE ambulances
    SET driver_name = ?,
        driver_contact = ?,
        vehicle_type = ?,
        current_location_id = ?,
        current_location = ?,
        status = ?,
        assigned_emergency_id = ?,
        assigned_patient_name = ?
    WHERE ambulance_id = ?
  `).run(
    updates.driverName ?? existing.driverName,
    updates.driverContact ?? existing.driverContact,
    updates.vehicleType ?? existing.vehicleType,
    updates.currentLocationId ?? existing.currentLocationId,
    updates.currentLocationName ?? existing.currentLocationName,
    nextStatus,
    shouldClearAssignment ? null : existing.assignedEmergencyId ?? null,
    shouldClearAssignment ? null : existing.assignedPatientName ?? null,
    ambulanceId
  );

  return findAmbulanceById(ambulanceId);
}
