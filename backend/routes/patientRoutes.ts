import { Router } from 'express';
import { db } from '../config/db.ts';
import { serializePatient } from '../models/serializers.ts';
import type { DbPatientRow } from '../models/serializers.ts';
import { requireAuth, requireRole } from '../utils/auth.ts';

export const patientRouter = Router();

patientRouter.use(requireAuth);

// List all patients (optional search query)
patientRouter.get('/', (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  if (search) {
    const like = `%${search}%`;
    const rows = db
      .prepare(
        `SELECT * FROM patients
         WHERE lower(id) LIKE ? OR lower(name) LIKE ? OR lower(blood_group) LIKE ? OR lower(medical_history) LIKE ?
         ORDER BY created_at DESC`
      )
      .all(like, like, like, like) as DbPatientRow[];
    res.json({ patients: rows.map(serializePatient) });
    return;
  }

  const rows = db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all() as DbPatientRow[];
  res.json({ patients: rows.map(serializePatient) });
});

// Get single patient by ID
patientRouter.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id) as DbPatientRow | undefined;
  if (!row) {
    res.status(404).json({ error: 'Patient record not found.' });
    return;
  }
  res.json({ patient: serializePatient(row) });
});

// Create patient record
patientRouter.post('/', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const { id, name, age, gender, contact, bloodGroup, address, medicalHistory, allergies, emergencyContact } =
    req.body || {};

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanContact = typeof contact === 'string' ? contact.trim() : '';
  const numAge = Number(age);

  if (!cleanName || !cleanContact || !Number.isFinite(numAge) || numAge <= 0 || numAge > 130) {
    res.status(400).json({ error: 'Valid patient name, age (1-130), and contact are required.' });
    return;
  }

  const patientId =
    typeof id === 'string' && id.trim() ? id.trim().toUpperCase() : `PAT-${Date.now().toString().slice(-4)}`;

  const existing = db.prepare('SELECT id FROM patients WHERE id = ?').get(patientId);
  if (existing) {
    res.status(409).json({ error: `Patient ID ${patientId} already exists.` });
    return;
  }

  const validGender = gender === 'Female' || gender === 'Other' ? gender : 'Male';
  const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 16);

  db.prepare(
    `INSERT INTO patients (id, name, age, gender, contact, blood_group, address, medical_history, allergies, emergency_contact, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    patientId,
    cleanName,
    numAge,
    validGender,
    cleanContact,
    typeof bloodGroup === 'string' && bloodGroup.trim() ? bloodGroup.trim() : 'O+',
    typeof address === 'string' ? address.trim() : '',
    typeof medicalHistory === 'string' ? medicalHistory.trim() : '',
    typeof allergies === 'string' ? allergies.trim() : '',
    typeof emergencyContact === 'string' ? emergencyContact.trim() : '',
    createdAt
  );

  const row = db.prepare('SELECT * FROM patients WHERE id = ?').get(patientId) as DbPatientRow;
  res.status(201).json({ patient: serializePatient(row) });
});

// Update patient record
patientRouter.put('/:id', requireRole('Admin', 'Dispatcher'), (req, res) => {
  const existing = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id) as DbPatientRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Patient record not found.' });
    return;
  }

  const { name, age, gender, contact, bloodGroup, address, medicalHistory, allergies, emergencyContact } =
    req.body || {};

  const cleanName = typeof name === 'string' && name.trim() ? name.trim() : existing.name;
  const numAge = age !== undefined ? Number(age) : existing.age;
  const validGender = gender === 'Male' || gender === 'Female' || gender === 'Other' ? gender : existing.gender;
  const cleanContact = typeof contact === 'string' && contact.trim() ? contact.trim() : existing.contact;

  if (!Number.isFinite(numAge) || numAge <= 0 || numAge > 130) {
    res.status(400).json({ error: 'Valid age (1-130) is required.' });
    return;
  }

  db.prepare(
    `UPDATE patients
     SET name = ?, age = ?, gender = ?, contact = ?, blood_group = ?, address = ?, medical_history = ?, allergies = ?, emergency_contact = ?
     WHERE id = ?`
  ).run(
    cleanName,
    numAge,
    validGender,
    cleanContact,
    typeof bloodGroup === 'string' ? bloodGroup.trim() : existing.blood_group,
    typeof address === 'string' ? address.trim() : existing.address,
    typeof medicalHistory === 'string' ? medicalHistory.trim() : existing.medical_history,
    typeof allergies === 'string' ? allergies.trim() : existing.allergies || '',
    typeof emergencyContact === 'string' ? emergencyContact.trim() : existing.emergency_contact,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id) as DbPatientRow;
  res.json({ patient: serializePatient(updated) });
});

// Delete patient record
patientRouter.delete('/:id', requireRole('Admin'), (req, res) => {
  const result = db.prepare('DELETE FROM patients WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Patient record not found.' });
    return;
  }
  res.json({ deletedId: req.params.id });
});
