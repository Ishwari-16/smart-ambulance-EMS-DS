import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbFilePath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(process.cwd(), 'backend', 'data', 'smart_ambulance.db');

const dbDir = path.dirname(dbFilePath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbFilePath);

// Enable WAL mode for better concurrency and enforce foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  db.exec(`
    -- 1. Users Table
    CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('Admin', 'Dispatcher', 'Hospital Staff')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 2. Patients Table (Singly Linked List conceptual entity)
    CREATE TABLE IF NOT EXISTS patients (
      patient_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL CHECK (age > 0 AND age <= 130),
      gender TEXT NOT NULL DEFAULT 'Male' CHECK (gender IN ('Male', 'Female', 'Other')),
      contact TEXT NOT NULL,
      blood_group TEXT NOT NULL DEFAULT 'O+',
      address TEXT NOT NULL DEFAULT '',
      medical_condition TEXT NOT NULL DEFAULT '',
      allergies TEXT DEFAULT 'None',
      emergency_contact TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 3. Ambulances Table (FIFO Queue conceptual entity)
    CREATE TABLE IF NOT EXISTS ambulances (
      ambulance_id TEXT PRIMARY KEY,
      plate_number TEXT NOT NULL UNIQUE,
      driver_name TEXT NOT NULL,
      driver_contact TEXT NOT NULL DEFAULT '',
      vehicle_type TEXT NOT NULL DEFAULT 'ALS (Advanced Life Support)',
      current_location_id TEXT NOT NULL DEFAULT 'H1',
      current_location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Assigned', 'On the Way', 'Busy', 'Completed')),
      assigned_emergency_id TEXT DEFAULT NULL,
      assigned_patient_name TEXT DEFAULT NULL,
      equipment_json TEXT NOT NULL DEFAULT '[]',
      total_trips_completed INTEGER NOT NULL DEFAULT 0,
      joined_at TEXT NOT NULL DEFAULT (date('now'))
    );

    -- 4. Emergencies Table (Min-Heap Priority Queue conceptual entity)
    CREATE TABLE IF NOT EXISTS emergencies (
      emergency_id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      location_id TEXT NOT NULL DEFAULT 'N1',
      location TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Assigned', 'Completed', 'Cancelled')),
      ambulance_id TEXT DEFAULT NULL,
      destination_hospital_id TEXT DEFAULT NULL,
      destination_hospital_name TEXT DEFAULT NULL,
      notes TEXT DEFAULT '',
      calculated_distance_km REAL DEFAULT NULL,
      estimated_arrival_mins INTEGER DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      dispatched_at TEXT DEFAULT NULL,
      completed_at TEXT DEFAULT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
      FOREIGN KEY (ambulance_id) REFERENCES ambulances(ambulance_id) ON DELETE SET NULL
    );

    -- 5. Emergency History Table
    CREATE TABLE IF NOT EXISTS emergency_history (
      history_id TEXT PRIMARY KEY,
      emergency_id TEXT NOT NULL UNIQUE,
      patient_id TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
      ambulance_id TEXT DEFAULT NULL,
      driver_name TEXT NOT NULL DEFAULT 'Duty Paramedic',
      pickup_location TEXT NOT NULL,
      hospital_name TEXT NOT NULL DEFAULT 'Central City Hospital (Apex Trauma Hub)',
      total_distance_km REAL NOT NULL DEFAULT 0,
      response_time_mins INTEGER NOT NULL DEFAULT 0,
      completion_status TEXT NOT NULL DEFAULT 'Resolved',
      outcome_note TEXT NOT NULL DEFAULT '',
      completion_time TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (emergency_id) REFERENCES emergencies(emergency_id) ON DELETE CASCADE,
      FOREIGN KEY (ambulance_id) REFERENCES ambulances(ambulance_id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_emergencies_status ON emergencies(status);
    CREATE INDEX IF NOT EXISTS idx_emergencies_priority ON emergencies(priority);
    CREATE INDEX IF NOT EXISTS idx_ambulances_status ON ambulances(status);
  `);
}

export default db;
