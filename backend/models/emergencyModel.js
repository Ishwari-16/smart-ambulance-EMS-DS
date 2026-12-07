import db from '../config/database.js';

export function mapEmergencyRow(row) {
  if (!row) return null;
  return {
    id: row.emergency_id,
    patientId: row.patient_id,
    patientName: row.patient_name || 'Unknown Patient',
    age: row.patient_age ?? 0,
    contact: row.patient_contact || '',
    emergencyType: row.emergency_type,
    locationId: row.location_id,
    locationName: row.location,
    priority: row.priority,
    status: row.status,
    assignedAmbulanceId: row.ambulance_id || undefined,
    assignedAmbulancePlate: row.ambulance_plate || undefined,
    driverName: row.driver_name || undefined,
    destinationHospitalId: row.destination_hospital_id || undefined,
    destinationHospitalName: row.destination_hospital_name || undefined,
    reportedAt: row.created_at,
    dispatchedAt: row.dispatched_at || undefined,
    completedAt: row.completed_at || undefined,
    notes: row.notes || '',
    calculatedDistanceKm:
      row.calculated_distance_km !== null && row.calculated_distance_km !== undefined
        ? Number(row.calculated_distance_km)
        : undefined,
    estimatedArrivalMins:
      row.estimated_arrival_mins !== null && row.estimated_arrival_mins !== undefined
        ? Number(row.estimated_arrival_mins)
        : undefined,
  };
}

const BASE_EMERGENCY_SELECT = `
  SELECT
    e.*,
    p.name AS patient_name,
    p.age AS patient_age,
    p.contact AS patient_contact,
    a.plate_number AS ambulance_plate,
    a.driver_name AS driver_name
  FROM emergencies e
  LEFT JOIN patients p ON e.patient_id = p.patient_id
  LEFT JOIN ambulances a ON e.ambulance_id = a.ambulance_id
`;

export function findAllEmergencies() {
  const rows = db.prepare(`${BASE_EMERGENCY_SELECT} ORDER BY e.created_at DESC`).all();
  return rows.map(mapEmergencyRow);
}

export function findEmergencyById(emergencyId) {
  const row = db
    .prepare(`${BASE_EMERGENCY_SELECT} WHERE e.emergency_id = ?`)
    .get(emergencyId);
  return mapEmergencyRow(row);
}

export function createEmergencyWithOptionalPatient({ emergency, patient }) {
  const tx = db.transaction(() => {
    const existingPatient = db
      .prepare('SELECT patient_id FROM patients WHERE patient_id = ?')
      .get(emergency.patientId);

    if (!existingPatient && patient) {
      db.prepare(`
        INSERT INTO patients (
          patient_id, name, age, gender, contact, blood_group, address,
          medical_condition, allergies, emergency_contact, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        patient.id,
        patient.name,
        patient.age,
        patient.gender || 'Male',
        patient.contact,
        patient.bloodGroup || 'O+',
        patient.address || emergency.locationName,
        patient.medicalHistory || emergency.notes || 'Emergency triage intake',
        patient.allergies || 'None',
        patient.emergencyContact || `${patient.name} Kin - ${patient.contact}`,
        new Date().toISOString().replace('T', ' ').slice(0, 16)
      );
    }

    db.prepare(`
      INSERT INTO emergencies (
        emergency_id, patient_id, emergency_type, location_id, location,
        priority, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      emergency.id,
      emergency.patientId,
      emergency.emergencyType,
      emergency.locationId || 'N1',
      emergency.locationName,
      emergency.priority,
      'Pending',
      emergency.notes || '',
      emergency.createdAt || new Date().toISOString()
    );
  });

  tx();
  return findEmergencyById(emergency.id);
}

export function updateEmergencyDetails(emergencyId, updates) {
  const existing = db.prepare('SELECT * FROM emergencies WHERE emergency_id = ?').get(emergencyId);
  if (!existing) return null;

  db.prepare(`
    UPDATE emergencies
    SET emergency_type = ?, location_id = ?, location = ?, priority = ?, notes = ?, status = ?
    WHERE emergency_id = ?
  `).run(
    updates.emergencyType ?? existing.emergency_type,
    updates.locationId ?? existing.location_id,
    updates.locationName ?? existing.location,
    updates.priority ?? existing.priority,
    updates.notes ?? existing.notes,
    updates.status ?? existing.status,
    emergencyId
  );

  return findEmergencyById(emergencyId);
}

export function deleteEmergencyById(emergencyId) {
  const tx = db.transaction(() => {
    const emergency = db
      .prepare('SELECT emergency_id, ambulance_id, status FROM emergencies WHERE emergency_id = ?')
      .get(emergencyId);
    if (!emergency) return false;

    if (emergency.ambulance_id && emergency.status === 'Assigned') {
      db.prepare(`
        UPDATE ambulances
        SET status = 'Available', assigned_emergency_id = NULL, assigned_patient_name = NULL
        WHERE ambulance_id = ?
      `).run(emergency.ambulance_id);
    }

    const res = db.prepare('DELETE FROM emergencies WHERE emergency_id = ?').run(emergencyId);
    return res.changes > 0;
  });

  return tx();
}

export function assignAmbulanceTransactional({
  emergencyId,
  ambulanceId,
  hospitalId,
  hospitalName,
  distanceKm,
  etaMins,
}) {
  const tx = db.transaction(() => {
    const emergency = db
      .prepare(`
        SELECT e.*, p.name AS patient_name
        FROM emergencies e
        LEFT JOIN patients p ON e.patient_id = p.patient_id
        WHERE e.emergency_id = ?
      `)
      .get(emergencyId);

    if (!emergency) {
      return { error: 'Emergency request not found', statusCode: 404 };
    }
    if (emergency.status === 'Completed' || emergency.status === 'Cancelled') {
      return { error: 'Cannot assign an ambulance to a closed emergency', statusCode: 400 };
    }
    if (emergency.status === 'Assigned' && emergency.ambulance_id) {
      return {
        error: `Emergency ${emergencyId} is already assigned to ${emergency.ambulance_id}`,
        statusCode: 409,
      };
    }

    const ambulance = db
      .prepare('SELECT * FROM ambulances WHERE ambulance_id = ?')
      .get(ambulanceId);

    if (!ambulance) {
      return { error: 'Ambulance unit not found', statusCode: 404 };
    }
    if (ambulance.status !== 'Available') {
      return {
        error: `Ambulance ${ambulanceId} is currently ${ambulance.status} and cannot be double-assigned`,
        statusCode: 409,
      };
    }

    const nowIso = new Date().toISOString();

    const ambUpdate = db
      .prepare(`
        UPDATE ambulances
        SET status = 'Assigned',
            assigned_emergency_id = ?,
            assigned_patient_name = ?
        WHERE ambulance_id = ? AND status = 'Available'
      `)
      .run(emergencyId, emergency.patient_name || 'Patient', ambulanceId);

    if (ambUpdate.changes === 0) {
      return {
        error: `Ambulance ${ambulanceId} is no longer available`,
        statusCode: 409,
      };
    }

    db.prepare(`
      UPDATE emergencies
      SET status = 'Assigned',
          ambulance_id = ?,
          destination_hospital_id = ?,
          destination_hospital_name = ?,
          dispatched_at = ?,
          calculated_distance_km = ?,
          estimated_arrival_mins = ?
      WHERE emergency_id = ?
    `).run(ambulanceId, hospitalId, hospitalName, nowIso, distanceKm, etaMins, emergencyId);

    return { ok: true };
  });

  const outcome = tx();
  if (outcome.error) return outcome;
  return { emergency: findEmergencyById(emergencyId) };
}

export function completeEmergencyTransactional({ emergencyId, outcomeNote }) {
  const tx = db.transaction(() => {
    const emergency = db
      .prepare(`
        SELECT e.*, p.name AS patient_name, a.driver_name AS driver_name
        FROM emergencies e
        LEFT JOIN patients p ON e.patient_id = p.patient_id
        LEFT JOIN ambulances a ON e.ambulance_id = a.ambulance_id
        WHERE e.emergency_id = ?
      `)
      .get(emergencyId);

    if (!emergency) {
      return { error: 'Emergency request not found', statusCode: 404 };
    }
    if (emergency.status === 'Completed') {
      return { error: 'Emergency is already completed', statusCode: 400 };
    }

    const completedAtDisplay = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const completedAtIso = new Date().toISOString();

    db.prepare(`
      UPDATE emergencies
      SET status = 'Completed', completed_at = ?
      WHERE emergency_id = ?
    `).run(completedAtIso, emergencyId);

    if (emergency.ambulance_id) {
      db.prepare(`
        UPDATE ambulances
        SET status = 'Available',
            assigned_emergency_id = NULL,
            assigned_patient_name = NULL,
            total_trips_completed = total_trips_completed + 1
        WHERE ambulance_id = ?
      `).run(emergency.ambulance_id);
    }

    const historyId = `CASE-${Math.floor(8825 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    db.prepare(`
      INSERT INTO emergency_history (
        history_id, emergency_id, patient_id, patient_name, emergency_type,
        priority, ambulance_id, driver_name, pickup_location, hospital_name,
        total_distance_km, response_time_mins, completion_status, outcome_note, completion_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      historyId,
      emergency.emergency_id,
      emergency.patient_id,
      emergency.patient_name || 'Patient',
      emergency.emergency_type,
      emergency.priority,
      emergency.ambulance_id || 'AMB-01',
      emergency.driver_name || 'Duty Paramedic',
      emergency.location,
      emergency.destination_hospital_name || 'Central City Hospital (Apex Trauma Hub)',
      Number(emergency.calculated_distance_km || 3.8),
      Number(emergency.estimated_arrival_mins || 6),
      'Resolved',
      outcomeNote || 'Patient stabilized en-route and successfully admitted to trauma reception.',
      completedAtDisplay
    );

    return { ok: true, historyId };
  });

  const outcome = tx();
  if (outcome.error) return outcome;
  return { emergency: findEmergencyById(emergencyId), historyId: outcome.historyId };
}
