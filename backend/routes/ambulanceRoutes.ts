import { Router } from 'express';
import { db } from '../config/db.ts';
import { serializeAmbulance, serializeEmergency } from '../models/serializers.ts';
import type { DbAmbulanceRow, DbEmergencyRow } from '../models/serializers.ts';
import { requireAuth, requireRole } from '../utils/auth.ts';

const VALID_STATUSES = new Set(['Available', 'Assigned', 'On the Way', 'Busy', 'Completed']);

export const ambulanceRouter = Router();

ambulanceRouter.use(requireAuth);

// List all ambulances
ambulanceRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM ambulances ORDER BY id ASC').all() as DbAmbulanceRow[];
  res.json({ ambulances: rows.map(serializeAmbulance) });
});

// Enroll a new ambulance
ambulanceRouter.post('/', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const {
    id,
    plateNumber,
    driverName,
    driverContact,
    vehicleType,
    currentLocationId,
    currentLocationName,
    status,
    equipment,
  } = req.body || {};

  const cleanId = typeof id === 'string' && id.trim() ? id.trim().toUpperCase() : '';
  const cleanDriver = typeof driverName === 'string' ? driverName.trim() : '';
  const cleanContact = typeof driverContact === 'string' ? driverContact.trim() : '';

  if (!cleanId || !cleanDriver || !cleanContact) {
    res.status(400).json({ error: 'Ambulance ID, driver name, and driver contact are required.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM ambulances WHERE id = ?').get(cleanId);
  if (existing) {
    res.status(409).json({ error: `Ambulance ${cleanId} already exists.` });
    return;
  }

  const cleanStatus = typeof status === 'string' && VALID_STATUSES.has(status) ? status : 'Available';
  const joinedAt = new Date().toISOString().split('T')[0];

  db.prepare(
    `INSERT INTO ambulances (id, plate_number, driver_name, driver_contact, vehicle_type, current_location_id, current_location_name, status, equipment_json, total_trips_completed, joined_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    cleanId,
    typeof plateNumber === 'string' && plateNumber.trim() ? plateNumber.trim().toUpperCase() : `MED-${Math.floor(9000 + Math.random() * 999)}`,
    cleanDriver,
    cleanContact,
    typeof vehicleType === 'string' && vehicleType.trim() ? vehicleType.trim() : 'ALS (Advanced Life Support)',
    typeof currentLocationId === 'string' && currentLocationId.trim() ? currentLocationId.trim() : 'H1',
    typeof currentLocationName === 'string' && currentLocationName.trim()
      ? currentLocationName.trim()
      : 'Central City Hospital (Apex Trauma Hub)',
    cleanStatus,
    JSON.stringify(Array.isArray(equipment) ? equipment : []),
    joinedAt
  );

  const row = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(cleanId) as DbAmbulanceRow;
  res.status(201).json({ ambulance: serializeAmbulance(row) });
});

// Update ambulance status
ambulanceRouter.patch('/:id/status', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const { status } = req.body || {};
  if (typeof status !== 'string' || !VALID_STATUSES.has(status)) {
    res.status(400).json({ error: 'Invalid ambulance status.' });
    return;
  }

  const existing = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(req.params.id) as
    | DbAmbulanceRow
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Ambulance not found.' });
    return;
  }

  if (status === 'Available') {
    db.prepare(
      `UPDATE ambulances
       SET status = ?, assigned_emergency_id = NULL, assigned_patient_name = NULL
       WHERE id = ?`
    ).run(status, req.params.id);
  } else {
    db.prepare('UPDATE ambulances SET status = ? WHERE id = ?').run(status, req.params.id);
  }

  const updated = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(req.params.id) as DbAmbulanceRow;
  res.json({ ambulance: serializeAmbulance(updated) });
});

// Direct ambulance assignment API
ambulanceRouter.post('/:id/assign', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const ambulanceId = req.params.id;
  const { emergencyId, hospitalId, hospitalName, distanceKm, estimatedMins } = req.body || {};

  if (typeof emergencyId !== 'string' || !emergencyId.trim()) {
    res.status(400).json({ error: 'Emergency ID is required.' });
    return;
  }

  try {
    const result = db.transaction(() => {
      const amb = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(ambulanceId) as
        | DbAmbulanceRow
        | undefined;
      if (!amb) throw new Error('AMBULANCE_NOT_FOUND');
      if (amb.status !== 'Available') throw new Error('AMBULANCE_UNAVAILABLE');

      const emr = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emergencyId.trim()) as
        | DbEmergencyRow
        | undefined;
      if (!emr) throw new Error('EMERGENCY_NOT_FOUND');

      db.prepare(
        `UPDATE ambulances
         SET status = 'Assigned', assigned_emergency_id = ?, assigned_patient_name = ?
         WHERE id = ?`
      ).run(emr.id, emr.patient_name, amb.id);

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
      ).run(
        amb.id,
        amb.plate_number,
        amb.driver_name,
        typeof hospitalId === 'string' ? hospitalId : 'H1',
        typeof hospitalName === 'string' ? hospitalName : 'Central City Hospital (Apex Trauma Hub)',
        Number.isFinite(Number(distanceKm)) ? Number(distanceKm) : 3.8,
        Number.isFinite(Number(estimatedMins)) ? Math.round(Number(estimatedMins)) : 6,
        emr.id
      );

      const updatedAmb = db.prepare('SELECT * FROM ambulances WHERE id = ?').get(amb.id) as DbAmbulanceRow;
      const updatedEmr = db.prepare('SELECT * FROM emergencies WHERE id = ?').get(emr.id) as DbEmergencyRow;

      return {
        ambulance: serializeAmbulance(updatedAmb),
        emergency: serializeEmergency(updatedEmr),
      };
    })();

    res.json(result);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'AMBULANCE_NOT_FOUND') {
      res.status(404).json({ error: 'Ambulance not found.' });
      return;
    }
    if (code === 'EMERGENCY_NOT_FOUND') {
      res.status(404).json({ error: 'Emergency not found.' });
      return;
    }
    if (code === 'AMBULANCE_UNAVAILABLE') {
      res.status(409).json({ error: 'Ambulance is not Available.' });
      return;
    }
    res.status(500).json({ error: 'Failed to assign ambulance.' });
  }
});
