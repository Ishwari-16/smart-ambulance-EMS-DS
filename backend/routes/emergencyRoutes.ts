import { Router } from 'express';
import { db } from '../config/db.ts';
import {
  serializeEmergency,
  serializeAmbulance,
  serializePatient,
  serializeHistory,
} from '../models/serializers.ts';
import type {
  DbEmergencyRow,
  DbAmbulanceRow,
  DbPatientRow,
  DbHistoryRow,
} from '../models/serializers.ts';
import { requireAuth, requireRole } from '../utils/auth.ts';

const VALID_PRIORITIES = new Set(['P1', 'P2', 'P3', 'P4']);

export const emergencyRouter = Router();

emergencyRouter.use(requireAuth);

// List all emergencies ordered by priority (Min-Heap order)
emergencyRouter.get('/', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM emergencies
       ORDER BY
         CASE status WHEN 'Pending' THEN 1 WHEN 'Assigned' THEN 2 WHEN 'Completed' THEN 3 ELSE 4 END,
         CASE priority WHEN 'P1' THEN 1 WHEN 'P2' THEN 2 WHEN 'P3' THEN 3 ELSE 4 END,
         id ASC`
    )
    .all() as DbEmergencyRow[];
  res.json({ emergencies: rows.map(serializeEmergency) });
});

// Create emergency request (and persist new patient if not already in patients table)
emergencyRouter.post('/', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const {
    id,
    patientId,
    patientName,
    age,
    gender,
    contact,
    emergencyType,
    locationId,
    locationName,
    priority,
    notes,
    bloodGroup,
  } = req.body || {};

  const cleanName = typeof patientName === 'string' ? patientName.trim() : '';
  const cleanContact = typeof contact === 'string' ? contact.trim() : '';
  const numAge = Number(age);
  const cleanPriority = typeof priority === 'string' && VALID_PRIORITIES.has(priority) ? priority : 'P2';
  const cleanEmergencyType =
    typeof emergencyType === 'string' && emergencyType.trim() ? emergencyType.trim() : 'Other Emergency';
  const cleanLocationId = typeof locationId === 'string' && locationId.trim() ? locationId.trim() : 'N1';
  const cleanLocationName =
    typeof locationName === 'string' && locationName.trim() ? locationName.trim() : 'Central Square Plaza';

  if (!cleanName || !cleanContact || !Number.isFinite(numAge) || numAge <= 0 || numAge > 130) {
    res.status(400).json({ error: 'Valid patient name, age (1-130), and contact number are required.' });
    return;
  }

  const finalPatientId =
    typeof patientId === 'string' && patientId.trim()
      ? patientId.trim().toUpperCase()
      : `PAT-${Math.floor(200 + Math.random() * 799)}`;

  let finalEmergencyId =
    typeof id === 'string' && id.trim()
      ? id.trim().toUpperCase()
      : `EMR-${Math.floor(520 + Math.random() * 479)}`;

  // Ensure unique emergency ID
  while (db.prepare('SELECT id FROM emergencies WHERE id = ?').get(finalEmergencyId)) {
    finalEmergencyId = `EMR-${Math.floor(1000 + Math.random() * 8999)}`;
  }

  const validGender = gender === 'Female' || gender === 'Other' ? gender : 'Male';
  const nowTimestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);

  const createTx = db.transaction(() => {
    let patientRow = db.prepare('SELECT * FROM patients WHERE id = ?').get(finalPatientId) as
      | DbPatientRow
      | undefined;

    if (!patientRow) {
      db.prepare(
        `INSERT INTO patients (id, name, age, gender, contact, blood_group, address, medical_history, allergies, emergency_contact, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        finalPatientId,
        cleanName,
        numAge,
        validGender,
        cleanContact,
        typeof bloodGroup === 'string' && bloodGroup.trim() ? bloodGroup.trim() : 'O+',
        cleanLocationName,
        typeof notes === 'string' && notes.trim() ? notes.trim() : 'Emergency triage intake',
        '',
        `${cleanName} Kin - ${cleanContact}`,
        nowTimestamp
      );
      patientRow = db.prepare('SELECT * FROM patients WHERE id = ?').get(finalPatientId) as DbPatientRow;
    }

    db.prepare(
      `INSERT INTO emergencies (id, patient_id, patient_name, age, contact, emergency_type, location_id, location_name, priority, status, reported_at, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Just now', ?)`
    ).run(
      finalEmergencyId,
      finalPatientId,
      cleanName,
      numAge,
      cleanContact,
      cleanEmergencyType,
      cleanLocationId,
      cleanLocationName,
      cleanPriority,
      typeof notes === 'string' ? notes.trim() : ''
    );

    const emergencyRow = db
      .prepare('SELECT * FROM emergencies WHERE id = ?')
      .get(finalEmergencyId) as DbEmergencyRow;

    return {
      emergency: serializeEmergency(emergencyRow),
      patient: serializePatient(patientRow),
    };
  });

  const result = createTx();
  res.status(201).json(result);
});

// Dispatch an ambulance to an emergency
emergencyRouter.post('/:id/dispatch', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const emergencyId = req.params.id;
  const { ambulanceId, hospitalId, hospitalName, distanceKm, estimatedMins } = req.body || {};

  if (typeof ambulanceId !== 'string' || !ambulanceId.trim()) {
    res.status(400).json({ error: 'Ambulance ID is required for dispatch.' });
    return;
  }

  try {
    const result = db.transaction(() => {
      const emrRow = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emergencyId) as
        | DbEmergencyRow
        | undefined;
      if (!emrRow) {
        throw new Error('EMERGENCY_NOT_FOUND');
      }
      if (emrRow.status === 'Completed') {
        throw new Error('ALREADY_COMPLETED');
      }

      const ambRow = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(ambulanceId.trim()) as
        | DbAmbulanceRow
        | undefined;
      if (!ambRow) {
        throw new Error('AMBULANCE_NOT_FOUND');
      }
      if (ambRow.status !== 'Available') {
        throw new Error('AMBULANCE_UNAVAILABLE');
      }

      const destHospitalId = typeof hospitalId === 'string' && hospitalId.trim() ? hospitalId.trim() : 'H1';
      const destHospitalName =
        typeof hospitalName === 'string' && hospitalName.trim()
          ? hospitalName.trim()
          : 'Central City Hospital (Apex Trauma Hub)';
      const dist = Number.isFinite(Number(distanceKm)) ? Number(distanceKm) : 3.8;
      const eta = Number.isFinite(Number(estimatedMins)) ? Math.round(Number(estimatedMins)) : 6;

      db.prepare(
        `UPDATE emergencies
         SET status = 'Assigned',
             assigned_ambulance_id = ?,
             assigned_ambulance_plate = ?,
             driver_name = ?,
             destination_hospital_id = ?,
             destination_hospital_name = ?,
             dispatched_at = 'Just now',
             calculated_distance_km = ?,
             estimated_arrival_mins = ?
         WHERE id = ?`
      ).run(ambRow.id, ambRow.plate_number, ambRow.driver_name, destHospitalId, destHospitalName, dist, eta, emergencyId);

      db.prepare(
        `UPDATE ambulances
         SET status = 'Assigned',
             assigned_emergency_id = ?,
             assigned_patient_name = ?
         WHERE id = ?`
      ).run(emergencyId, emrRow.patient_name, ambRow.id);

      const updatedEmr = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emergencyId) as DbEmergencyRow;
      const updatedAmb = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(ambRow.id) as DbAmbulanceRow;

      return {
        emergency: serializeEmergency(updatedEmr),
        ambulance: serializeAmbulance(updatedAmb),
      };
    })();

    res.json(result);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'EMERGENCY_NOT_FOUND') {
      res.status(404).json({ error: 'Emergency request not found.' });
      return;
    }
    if (code === 'AMBULANCE_NOT_FOUND') {
      res.status(404).json({ error: 'Selected ambulance not found.' });
      return;
    }
    if (code === 'AMBULANCE_UNAVAILABLE') {
      res.status(409).json({ error: 'Selected ambulance is not currently Available.' });
      return;
    }
    if (code === 'ALREADY_COMPLETED') {
      res.status(409).json({ error: 'Emergency has already been completed.' });
      return;
    }
    res.status(500).json({ error: 'Failed to dispatch ambulance.' });
  }
});

// Mark emergency completed, archive to emergency_history, and free ambulance
emergencyRouter.post('/:id/complete', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const emergencyId = req.params.id;
  const { outcomeNote } = req.body || {};

  try {
    const result = db.transaction(() => {
      const emrRow = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emergencyId) as
        | DbEmergencyRow
        | undefined;
      if (!emrRow) {
        throw new Error('EMERGENCY_NOT_FOUND');
      }
      if (emrRow.status === 'Completed') {
        throw new Error('ALREADY_COMPLETED');
      }

      const completedAt = new Date().toISOString().replace('T', ' ').slice(0, 16);
      let updatedAmb: DbAmbulanceRow | undefined;

      if (emrRow.assigned_ambulance_id) {
        db.prepare(
          `UPDATE ambulances
           SET status = 'Available',
               assigned_emergency_id = NULL,
               assigned_patient_name = NULL,
               total_trips_completed = total_trips_completed + 1
           WHERE id = ?`
        ).run(emrRow.assigned_ambulance_id);

        updatedAmb = db
          .prepare('SELECT * FROM ambulances WHERE id = ?')
          .get(emrRow.assigned_ambulance_id) as DbAmbulanceRow | undefined;
      }

      db.prepare(
        `UPDATE emergencies
         SET status = 'Completed',
             completed_at = ?
         WHERE id = ?`
      ).run(completedAt, emergencyId);

      let caseId = `CASE-${Math.floor(8825 + Math.random() * 1000)}`;
      while (db.prepare('SELECT case_id FROM emergency_history WHERE case_id = ?').get(caseId)) {
        caseId = `CASE-${Math.floor(10000 + Math.random() * 89999)}`;
      }

      const note =
        typeof outcomeNote === 'string' && outcomeNote.trim()
          ? outcomeNote.trim()
          : 'Patient stabilized en-route and successfully admitted to trauma reception.';

      db.prepare(
        `INSERT INTO emergency_history (case_id, emergency_id, patient_id, patient_name, emergency_type, priority, ambulance_id, driver_name, pickup_location, hospital_name, total_distance_km, response_time_mins, completed_at, outcome_note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        caseId,
        emrRow.id,
        emrRow.patient_id,
        emrRow.patient_name,
        emrRow.emergency_type,
        emrRow.priority,
        emrRow.assigned_ambulance_id || 'AMB-01',
        emrRow.driver_name || 'Duty Paramedic',
        emrRow.location_name,
        emrRow.destination_hospital_name || 'Central City Hospital (Apex Trauma Hub)',
        emrRow.calculated_distance_km ?? 3.8,
        emrRow.estimated_arrival_mins ?? 6,
        completedAt,
        note
      );

      const updatedEmr = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emergencyId) as DbEmergencyRow;
      const historyRow = db.prepare('SELECT * FROM emergency_history WHERE case_id = ?').get(caseId) as DbHistoryRow;

      return {
        emergency: serializeEmergency(updatedEmr),
        ambulance: updatedAmb ? serializeAmbulance(updatedAmb) : null,
        historyCase: serializeHistory(historyRow),
      };
    })();

    res.json(result);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'EMERGENCY_NOT_FOUND') {
      res.status(404).json({ error: 'Emergency request not found.' });
      return;
    }
    if (code === 'ALREADY_COMPLETED') {
      res.status(409).json({ error: 'Emergency is already marked completed.' });
      return;
    }
    res.status(500).json({ error: 'Failed to complete emergency case.' });
  }
});

// Delete emergency request
emergencyRouter.delete('/:id', requireRole('Admin'), (req, res) => {
  const result = db.transaction(() => {
    const emr = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(req.params.id) as
      | DbEmergencyRow
      | undefined;
    if (!emr) return 0;

    if (emr.assigned_ambulance_id && emr.status === 'Assigned') {
      db.prepare(
        `UPDATE ambulances
         SET status = 'Available',
             assigned_emergency_id = NULL,
             assigned_patient_name = NULL
         WHERE id = ? AND assigned_emergency_id = ?`
      ).run(emr.assigned_ambulance_id, emr.id);
    }

    return db.prepare('DELETE FROM emergencies WHERE id = ?').run(req.params.id).changes;
  })();

  if (result === 0) {
    res.status(404).json({ error: 'Emergency request not found.' });
    return;
  }

  res.json({ deletedId: req.params.id });
});

