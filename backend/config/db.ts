import Database from 'better-sqlite3';
import path from 'path';
import {
  INITIAL_PATIENTS,
  INITIAL_AMBULANCES,
  INITIAL_EMERGENCIES,
  INITIAL_COMPLETED_CASES,
} from '../../src/data/initialData.ts';

const DB_PATH = path.resolve(process.cwd(), 'smart_ambulance.db');

export const db = new Database(DB_PATH);

// Enable foreign keys and WAL mode for reliable concurrent reads/writes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('Admin', 'Dispatcher', 'Hospital Staff')),
      status TEXT NOT NULL DEFAULT 'Approved' CHECK (status IN ('Approved', 'Pending')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migration for existing databases created prior to the status column
  const userColumns = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  if (!userColumns.some((col) => col.name === 'status')) {
    db.exec("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'Approved'");
  }

  db.exec(`

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
      contact TEXT NOT NULL,
      blood_group TEXT NOT NULL DEFAULT 'O+',
      address TEXT NOT NULL,
      medical_history TEXT NOT NULL DEFAULT '',
      allergies TEXT DEFAULT '',
      emergency_contact TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ambulances (
      id TEXT PRIMARY KEY,
      plate_number TEXT NOT NULL,
      driver_name TEXT NOT NULL,
      driver_contact TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      current_location_id TEXT NOT NULL,
      current_location_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Available', 'Assigned', 'On the Way', 'Busy', 'Completed')),
      assigned_emergency_id TEXT,
      assigned_patient_name TEXT,
      equipment_json TEXT NOT NULL DEFAULT '[]',
      total_trips_completed INTEGER NOT NULL DEFAULT 0,
      joined_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS emergencies (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      contact TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      location_id TEXT NOT NULL,
      location_name TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
      status TEXT NOT NULL CHECK (status IN ('Pending', 'Assigned', 'Completed', 'Cancelled')),
      assigned_ambulance_id TEXT,
      assigned_ambulance_plate TEXT,
      driver_name TEXT,
      destination_hospital_id TEXT,
      destination_hospital_name TEXT,
      reported_at TEXT NOT NULL,
      dispatched_at TEXT,
      completed_at TEXT,
      notes TEXT DEFAULT '',
      calculated_distance_km REAL,
      estimated_arrival_mins INTEGER
    );

    CREATE TABLE IF NOT EXISTS emergency_history (
      case_id TEXT PRIMARY KEY,
      emergency_id TEXT NOT NULL,
      patient_id TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
      ambulance_id TEXT NOT NULL,
      driver_name TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      hospital_name TEXT NOT NULL,
      total_distance_km REAL NOT NULL,
      response_time_mins INTEGER NOT NULL,
      completed_at TEXT NOT NULL,
      outcome_note TEXT NOT NULL
    );
  `);

  seedOperationalDataIfEmpty();
}

export function seedOperationalDataIfEmpty(): void {
  const patientCount = (db.prepare('SELECT COUNT(*) AS count FROM patients').get() as { count: number }).count;
  const ambulanceCount = (db.prepare('SELECT COUNT(*) AS count FROM ambulances').get() as { count: number }).count;
  const emergencyCount = (db.prepare('SELECT COUNT(*) AS count FROM emergencies').get() as { count: number }).count;
  const historyCount = (db.prepare('SELECT COUNT(*) AS count FROM emergency_history').get() as { count: number }).count;

  const insertPatient = db.prepare(`
    INSERT INTO patients (id, name, age, gender, contact, blood_group, address, medical_history, allergies, emergency_contact, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAmbulance = db.prepare(`
    INSERT INTO ambulances (id, plate_number, driver_name, driver_contact, vehicle_type, current_location_id, current_location_name, status, assigned_emergency_id, assigned_patient_name, equipment_json, total_trips_completed, joined_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEmergency = db.prepare(`
    INSERT INTO emergencies (id, patient_id, patient_name, age, contact, emergency_type, location_id, location_name, priority, status, assigned_ambulance_id, assigned_ambulance_plate, driver_name, destination_hospital_id, destination_hospital_name, reported_at, dispatched_at, completed_at, notes, calculated_distance_km, estimated_arrival_mins)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertHistory = db.prepare(`
    INSERT INTO emergency_history (case_id, emergency_id, patient_id, patient_name, emergency_type, priority, ambulance_id, driver_name, pickup_location, hospital_name, total_distance_km, response_time_mins, completed_at, outcome_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTx = db.transaction(() => {
    if (patientCount === 0) {
      for (const p of INITIAL_PATIENTS) {
        insertPatient.run(
          p.id,
          p.name,
          p.age,
          p.gender,
          p.contact,
          p.bloodGroup,
          p.address,
          p.medicalHistory,
          p.allergies || '',
          p.emergencyContact,
          p.createdAt
        );
      }
    }

    if (ambulanceCount === 0) {
      for (const a of INITIAL_AMBULANCES) {
        insertAmbulance.run(
          a.id,
          a.plateNumber,
          a.driverName,
          a.driverContact,
          a.vehicleType,
          a.currentLocationId,
          a.currentLocationName,
          a.status,
          a.assignedEmergencyId || null,
          a.assignedPatientName || null,
          JSON.stringify(a.equipment || []),
          a.totalTripsCompleted,
          a.joinedAt
        );
      }
    }

    if (emergencyCount === 0) {
      for (const e of INITIAL_EMERGENCIES) {
        insertEmergency.run(
          e.id,
          e.patientId,
          e.patientName,
          e.age,
          e.contact,
          e.emergencyType,
          e.locationId,
          e.locationName,
          e.priority,
          e.status,
          e.assignedAmbulanceId || null,
          e.assignedAmbulancePlate || null,
          e.driverName || null,
          e.destinationHospitalId || null,
          e.destinationHospitalName || null,
          e.reportedAt,
          e.dispatchedAt || null,
          e.completedAt || null,
          e.notes || '',
          e.calculatedDistanceKm ?? null,
          e.estimatedArrivalMins ?? null
        );
      }
    }

    if (historyCount === 0) {
      for (const h of INITIAL_COMPLETED_CASES) {
        insertHistory.run(
          h.caseId,
          h.emergencyId,
          h.patientId,
          h.patientName,
          h.emergencyType,
          h.priority,
          h.ambulanceId,
          h.driverName,
          h.pickupLocation,
          h.hospitalName,
          h.totalDistanceKm,
          h.responseTimeMins,
          h.completedAt,
          h.outcomeNote
        );
      }
    }
  });

  seedTx();
}

export function resetOperationalTables(): void {
  const clearAndSeed = db.transaction(() => {
    db.exec(`
      DELETE FROM emergencies;
      DELETE FROM ambulances;
      DELETE FROM patients;
      DELETE FROM emergency_history;
    `);
  });
  clearAndSeed();
  seedOperationalDataIfEmpty();
}
