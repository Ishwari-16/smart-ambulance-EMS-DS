import { Router } from 'express';
import { db, resetOperationalTables } from '../config/db.ts';
import {
  serializePatient,
  serializeAmbulance,
  serializeEmergency,
  serializeHistory,
} from '../models/serializers.ts';
import type {
  DbPatientRow,
  DbAmbulanceRow,
  DbEmergencyRow,
  DbHistoryRow,
} from '../models/serializers.ts';
import { requireAuth, requireRole } from '../utils/auth.ts';

export const historyRouter = Router();

historyRouter.use(requireAuth);

// Completed emergency history
historyRouter.get('/history', (_req, res) => {
  const rows = db.prepare('SELECT * FROM emergency_history ORDER BY completed_at DESC').all() as DbHistoryRow[];
  res.json({ history: rows.map(serializeHistory) });
});

// Unified dashboard bootstrap payload
historyRouter.get('/dashboard/summary', (_req, res) => {
  const patients = (db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all() as DbPatientRow[]).map(
    serializePatient
  );
  const ambulances = (db.prepare('SELECT * FROM ambulances ORDER BY id ASC').all() as DbAmbulanceRow[]).map(
    serializeAmbulance
  );
  const emergencies = (
    db
      .prepare(
        `SELECT * FROM emergencies
         ORDER BY
           CASE status WHEN 'Pending' THEN 1 WHEN 'Assigned' THEN 2 WHEN 'Completed' THEN 3 ELSE 4 END,
           CASE priority WHEN 'P1' THEN 1 WHEN 'P2' THEN 2 WHEN 'P3' THEN 3 ELSE 4 END,
           id ASC`
      )
      .all() as DbEmergencyRow[]
  ).map(serializeEmergency);
  const history = (
    db.prepare('SELECT * FROM emergency_history ORDER BY completed_at DESC').all() as DbHistoryRow[]
  ).map(serializeHistory);

  res.json({
    patients,
    ambulances,
    emergencies,
    history,
  });
});

// Admin-only reset operational sample data
historyRouter.post('/system/reset', requireRole('Admin'), (_req, res) => {
  resetOperationalTables();

  const patients = (db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all() as DbPatientRow[]).map(
    serializePatient
  );
  const ambulances = (db.prepare('SELECT * FROM ambulances ORDER BY id ASC').all() as DbAmbulanceRow[]).map(
    serializeAmbulance
  );
  const emergencies = (db.prepare('SELECT * FROM emergencies ORDER BY id ASC').all() as DbEmergencyRow[]).map(
    serializeEmergency
  );
  const history = (
    db.prepare('SELECT * FROM emergency_history ORDER BY completed_at DESC').all() as DbHistoryRow[]
  ).map(serializeHistory);

  res.json({
    patients,
    ambulances,
    emergencies,
    history,
  });
});
