import db from '../config/database.js';

export function mapPatientRow(row) {
  if (!row) return null;
  return {
    id: row.patient_id,
    name: row.name,
    age: row.age,
    gender: row.gender,
    contact: row.contact,
    bloodGroup: row.blood_group,
    address: row.address,
    medicalHistory: row.medical_condition,
    allergies: row.allergies || 'None',
    emergencyContact: row.emergency_contact,
    createdAt: row.created_at,
  };
}

export function findAllPatients() {
  const rows = db.prepare('SELECT * FROM patients ORDER BY created_at DESC, patient_id ASC').all();
  return rows.map(mapPatientRow);
}

export function findAssignedPatientsForStaff() {
  const rows = db
    .prepare(`
      SELECT DISTINCT p.*
      FROM patients p
      WHERE EXISTS (
        SELECT 1 FROM emergencies e
        WHERE e.patient_id = p.patient_id
          AND e.status IN ('Assigned', 'Completed')
      )
      OR EXISTS (
        SELECT 1 FROM emergency_history h
        WHERE h.patient_id = p.patient_id
      )
      ORDER BY p.created_at DESC, p.patient_id ASC
    `)
    .all();
  return rows.map(mapPatientRow);
}

export function findPatientById(patientId) {
  const row = db.prepare('SELECT * FROM patients WHERE patient_id = ?').get(patientId);
  return mapPatientRow(row);
}

export function isPatientAssignedToCare(patientId) {
  const row = db
    .prepare(`
      SELECT 1 AS found FROM emergencies
      WHERE patient_id = ? AND status IN ('Assigned', 'Completed')
      UNION
      SELECT 1 AS found FROM emergency_history
      WHERE patient_id = ?
      LIMIT 1
    `)
    .get(patientId, patientId);
  return Boolean(row);
}

export function createPatient(data) {
  db.prepare(`
    INSERT INTO patients (
      patient_id, name, age, gender, contact, blood_group, address,
      medical_condition, allergies, emergency_contact, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.id,
    data.name,
    data.age,
    data.gender || 'Male',
    data.contact,
    data.bloodGroup || 'O+',
    data.address || '',
    data.medicalHistory || '',
    data.allergies || 'None',
    data.emergencyContact || '',
    data.createdAt || new Date().toISOString().replace('T', ' ').slice(0, 16)
  );
  return findPatientById(data.id);
}

export function updatePatient(patientId, data) {
  const result = db
    .prepare(`
      UPDATE patients
      SET name = ?, age = ?, gender = ?, contact = ?, blood_group = ?,
          address = ?, medical_condition = ?, allergies = ?, emergency_contact = ?
      WHERE patient_id = ?
    `)
    .run(
      data.name,
      data.age,
      data.gender,
      data.contact,
      data.bloodGroup,
      data.address,
      data.medicalHistory,
      data.allergies || 'None',
      data.emergencyContact,
      patientId
    );
  if (result.changes === 0) return null;
  return findPatientById(patientId);
}

export function deletePatient(patientId) {
  const result = db.prepare('DELETE FROM patients WHERE patient_id = ?').run(patientId);
  return result.changes > 0;
}
