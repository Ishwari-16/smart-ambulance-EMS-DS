import bcrypt from 'bcryptjs';
import db, { initializeDatabase } from '../config/database.js';

export const DEMO_USERS = [
  {
    name: 'Dr. Vikram Mehta (Admin)',
    email: 'admin@smartems.edu',
    password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123',
    role: 'Admin',
  },
  {
    name: 'Sarah Jenkins (Lead Dispatcher)',
    email: 'dispatcher@smartems.edu',
    password: process.env.DEMO_DISPATCHER_PASSWORD || 'Dispatch@123',
    role: 'Dispatcher',
  },
  {
    name: 'Nurse Priya Nair (Hospital Staff)',
    email: 'staff@smartems.edu',
    password: process.env.DEMO_STAFF_PASSWORD || 'Staff@123',
    role: 'Hospital Staff',
  },
];

const SEED_PATIENTS = [
  {
    patient_id: 'PAT-101',
    name: 'Eleanor Vance',
    age: 58,
    gender: 'Female',
    contact: '+1 (555) 234-8901',
    blood_group: 'O+',
    address: '42 Maple Street, North Valley',
    medical_condition: 'Hypertension, Coronary Artery Disease',
    allergies: 'Penicillin, NSAIDs',
    emergency_contact: 'David Vance (Son) - +1 (555) 234-8902',
    created_at: '2026-11-10 08:30:00',
  },
  {
    patient_id: 'PAT-102',
    name: 'Marcus Chen',
    age: 34,
    gender: 'Male',
    contact: '+1 (555) 489-1120',
    blood_group: 'A+',
    address: '88 Innovation Way, Silicon Tech Park',
    medical_condition: 'Mild Asthma',
    allergies: 'None recorded',
    emergency_contact: 'Jessica Chen (Spouse) - +1 (555) 489-1122',
    created_at: '2026-11-10 14:15:00',
  },
  {
    patient_id: 'PAT-103',
    name: 'Rajesh Sharma',
    age: 67,
    gender: 'Male',
    contact: '+1 (555) 782-9901',
    blood_group: 'B+',
    address: '15 Harbor View Road, Eastern Harbor',
    medical_condition: 'Type 2 Diabetes, Diabetic Neuropathy',
    allergies: 'Sulfa Drugs',
    emergency_contact: 'Aarav Sharma (Son) - +1 (555) 782-9904',
    created_at: '2026-11-11 09:40:00',
  },
  {
    patient_id: 'PAT-104',
    name: 'Sofia Rodriguez',
    age: 26,
    gender: 'Female',
    contact: '+1 (555) 612-4433',
    blood_group: 'AB-',
    address: '204 Riverbank Terraces, Riverside',
    medical_condition: 'No prior chronic conditions',
    allergies: 'Latex',
    emergency_contact: 'Maria Rodriguez (Mother) - +1 (555) 612-4435',
    created_at: '2026-11-11 11:20:00',
  },
  {
    patient_id: 'PAT-105',
    name: 'Arthur Pendelton',
    age: 72,
    gender: 'Male',
    contact: '+1 (555) 901-7788',
    blood_group: 'O-',
    address: '9 Highcrest Lane, South Hill',
    medical_condition: 'Congestive Heart Failure, Pacemaker fitted 2023',
    allergies: 'Iodine contrast dye',
    emergency_contact: 'Clara Pendelton (Wife) - +1 (555) 901-7789',
    created_at: '2026-11-11 16:50:00',
  },
  {
    patient_id: 'PAT-106',
    name: 'Devon Miller',
    age: 29,
    gender: 'Male',
    contact: '+1 (555) 345-6677',
    blood_group: 'B-',
    address: '77 Commerce Walk, Central Square',
    medical_condition: 'Epilepsy under control with Valproate',
    allergies: 'None',
    emergency_contact: 'Tasha Miller (Sister) - +1 (555) 345-6678',
    created_at: '2026-11-12 01:10:00',
  },
  {
    patient_id: 'PAT-107',
    name: 'Amina Al-Mansoor',
    age: 42,
    gender: 'Female',
    contact: '+1 (555) 432-8812',
    blood_group: 'A-',
    address: '110 Transit Loop, Metro Gateway',
    medical_condition: 'Severe seasonal anaphylaxis, Chronic migraines',
    allergies: 'Peanuts, Wasp venom',
    emergency_contact: 'Tariq Al-Mansoor (Spouse) - +1 (555) 432-8814',
    created_at: '2026-11-12 02:00:00',
  },
];

const SEED_AMBULANCES = [
  {
    ambulance_id: 'AMB-01',
    plate_number: 'MED-9011',
    driver_name: 'Robert Vance',
    driver_contact: '+1 (555) 880-1001',
    vehicle_type: 'ALS (Advanced Life Support)',
    current_location_id: 'H1',
    current_location: 'Central City Hospital (Apex Trauma Hub)',
    status: 'Available',
    assigned_emergency_id: null,
    assigned_patient_name: null,
    equipment_json: JSON.stringify(['Defibrillator (AED)', 'Mechanical Ventilator', 'ECG Monitor', 'Emergency Drug Kit']),
    total_trips_completed: 48,
    joined_at: '2024-03-15',
  },
  {
    ambulance_id: 'AMB-02',
    plate_number: 'MED-9024',
    driver_name: 'Samantha Green',
    driver_contact: '+1 (555) 880-1002',
    vehicle_type: 'ALS (Advanced Life Support)',
    current_location_id: 'N1',
    current_location: 'Central Square Plaza',
    status: 'Busy',
    assigned_emergency_id: 'EMR-501',
    assigned_patient_name: 'Arthur Pendelton',
    equipment_json: JSON.stringify(['Defibrillator (AED)', 'Suction Unit', 'Syringe Infusion Pump', 'Trauma Cervical Collars']),
    total_trips_completed: 62,
    joined_at: '2023-11-01',
  },
  {
    ambulance_id: 'AMB-03',
    plate_number: 'MED-9037',
    driver_name: 'Carlos Ramirez',
    driver_contact: '+1 (555) 880-1003',
    vehicle_type: 'MICU (Mobile ICU)',
    current_location_id: 'H2',
    current_location: 'North General Hospital',
    status: 'Available',
    assigned_emergency_id: null,
    assigned_patient_name: null,
    equipment_json: JSON.stringify(['Advanced Ventilator', 'Multi-param Monitor', 'Crash Cart', 'Blood Gas Analyzer']),
    total_trips_completed: 39,
    joined_at: '2024-01-20',
  },
  {
    ambulance_id: 'AMB-04',
    plate_number: 'MED-9049',
    driver_name: 'Priya Patel',
    driver_contact: '+1 (555) 880-1004',
    vehicle_type: 'BLS (Basic Life Support)',
    current_location_id: 'H3',
    current_location: 'South St. Jude Medical Care',
    status: 'Available',
    assigned_emergency_id: null,
    assigned_patient_name: null,
    equipment_json: JSON.stringify(['AED', 'Oxygen Cylinder', 'Spine Board', 'Basic Trauma Splints']),
    total_trips_completed: 54,
    joined_at: '2023-08-12',
  },
  {
    ambulance_id: 'AMB-05',
    plate_number: 'MED-9052',
    driver_name: 'Viktor Kowalski',
    driver_contact: '+1 (555) 880-1005',
    vehicle_type: 'ALS (Advanced Life Support)',
    current_location_id: 'N3',
    current_location: 'Silicon Tech Park',
    status: 'Busy',
    assigned_emergency_id: 'EMR-502',
    assigned_patient_name: 'Marcus Chen',
    equipment_json: JSON.stringify(['ECG Monitor', 'Defibrillator', 'Infusion Pump', 'Pulse Oximeter']),
    total_trips_completed: 31,
    joined_at: '2024-06-18',
  },
  {
    ambulance_id: 'AMB-06',
    plate_number: 'MED-9068',
    driver_name: 'Hassan Al-Zahrani',
    driver_contact: '+1 (555) 880-1006',
    vehicle_type: 'BLS (Basic Life Support)',
    current_location_id: 'N5',
    current_location: 'Expressway Interchange 7',
    status: 'Available',
    assigned_emergency_id: null,
    assigned_patient_name: null,
    equipment_json: JSON.stringify(['AED', 'Oxygen Delivery System', 'Wheelchair Lift', 'First Aid Trauma Kit']),
    total_trips_completed: 70,
    joined_at: '2023-05-10',
  },
];

const SEED_EMERGENCIES = [
  {
    emergency_id: 'EMR-501',
    patient_id: 'PAT-105',
    emergency_type: 'Cardiac Arrest',
    location_id: 'N6',
    location: 'South Hill Sector',
    priority: 'P1',
    status: 'Assigned',
    ambulance_id: 'AMB-02',
    destination_hospital_id: 'H1',
    destination_hospital_name: 'Central City Hospital (Apex Trauma Hub)',
    notes: 'Severe chest tightness radiating to jaw, pacemaker patient. Critical telemetry dispatched.',
    calculated_distance_km: 3.8,
    estimated_arrival_mins: 6,
    created_at: new Date(Date.now() - 10 * 60000).toISOString(),
    dispatched_at: new Date(Date.now() - 7 * 60000).toISOString(),
    completed_at: null,
  },
  {
    emergency_id: 'EMR-502',
    patient_id: 'PAT-102',
    emergency_type: 'Severe Road Accident',
    location_id: 'N3',
    location: 'Silicon Tech Park',
    priority: 'P2',
    status: 'Assigned',
    ambulance_id: 'AMB-05',
    destination_hospital_id: 'H2',
    destination_hospital_name: 'North General Hospital',
    notes: 'Two-car collision at intersection. Compound fracture on left femur, conscious.',
    calculated_distance_km: 4.0,
    estimated_arrival_mins: 6,
    created_at: new Date(Date.now() - 18 * 60000).toISOString(),
    dispatched_at: new Date(Date.now() - 14 * 60000).toISOString(),
    completed_at: null,
  },
  {
    emergency_id: 'EMR-503',
    patient_id: 'PAT-101',
    emergency_type: 'Acute Stroke',
    location_id: 'N2',
    location: 'North Valley Suburbs',
    priority: 'P1',
    status: 'Pending',
    ambulance_id: null,
    destination_hospital_id: null,
    destination_hospital_name: null,
    notes: 'Sudden facial droop and right-sided arm weakness observed 15 mins ago. Triage: Immediate.',
    calculated_distance_km: null,
    estimated_arrival_mins: null,
    created_at: new Date(Date.now() - 4 * 60000).toISOString(),
    dispatched_at: null,
    completed_at: null,
  },
  {
    emergency_id: 'EMR-504',
    patient_id: 'PAT-107',
    emergency_type: 'Respiratory Distress',
    location_id: 'N7',
    location: 'Metro Gateway Station',
    priority: 'P2',
    status: 'Pending',
    ambulance_id: null,
    destination_hospital_id: null,
    destination_hospital_name: null,
    notes: 'Severe acute asthma attack unassisted by inhaler. SpO2 dipping below 88%.',
    calculated_distance_km: null,
    estimated_arrival_mins: null,
    created_at: new Date(Date.now() - 8 * 60000).toISOString(),
    dispatched_at: null,
    completed_at: null,
  },
  {
    emergency_id: 'EMR-505',
    patient_id: 'PAT-104',
    emergency_type: 'Fracture / Fall',
    location_id: 'N4',
    location: 'Riverside Promenade',
    priority: 'P3',
    status: 'Pending',
    ambulance_id: null,
    destination_hospital_id: null,
    destination_hospital_name: null,
    notes: 'Slipped on wet embankment. Right wrist deformity, severe localized pain. Hemodynamically stable.',
    calculated_distance_km: null,
    estimated_arrival_mins: null,
    created_at: new Date(Date.now() - 25 * 60000).toISOString(),
    dispatched_at: null,
    completed_at: null,
  },
  {
    emergency_id: 'EMR-506',
    patient_id: 'PAT-106',
    emergency_type: 'Unconscious / Seizure',
    location_id: 'N1',
    location: 'Central Square Plaza',
    priority: 'P4',
    status: 'Pending',
    ambulance_id: null,
    destination_hospital_id: null,
    destination_hospital_name: null,
    notes: 'Post-ictal phase following brief witnessed seizure. Alert and oriented, requests transport.',
    calculated_distance_km: null,
    estimated_arrival_mins: null,
    created_at: new Date(Date.now() - 45 * 60000).toISOString(),
    dispatched_at: null,
    completed_at: null,
  },
];

const SEED_COMPLETED_HISTORY = [
  {
    history_id: 'CASE-8821',
    emergency_id: 'EMR-489',
    patient_id: 'PAT-103',
    patient_name: 'Rajesh Sharma',
    emergency_type: 'Cardiac Arrest',
    priority: 'P1',
    ambulance_id: 'AMB-01',
    driver_name: 'Robert Vance',
    pickup_location: 'Eastern Harbor Hub',
    hospital_name: 'Central City Hospital (Apex Trauma Hub)',
    total_distance_km: 7.4,
    response_time_mins: 9,
    completion_status: 'Resolved',
    outcome_note: 'Resuscitated en-route with biphasic defibrillation. Admitted to cath lab.',
    completion_time: '2026-11-12 01:22',
  },
  {
    history_id: 'CASE-8820',
    emergency_id: 'EMR-482',
    patient_id: 'PAT-104',
    patient_name: 'Hannah Davies',
    emergency_type: 'Major Trauma / Bleeding',
    priority: 'P1',
    ambulance_id: 'AMB-03',
    driver_name: 'Carlos Ramirez',
    pickup_location: 'Expressway Interchange 7',
    hospital_name: 'Central City Hospital (Apex Trauma Hub)',
    total_distance_km: 2.4,
    response_time_mins: 4,
    completion_status: 'Resolved',
    outcome_note: 'Tourniquet applied, rapid IV saline volume replacement. Stable in OR.',
    completion_time: '2026-11-11 22:45',
  },
  {
    history_id: 'CASE-8819',
    emergency_id: 'EMR-478',
    patient_id: 'PAT-106',
    patient_name: 'Liam O’Connor',
    emergency_type: 'Respiratory Distress',
    priority: 'P2',
    ambulance_id: 'AMB-04',
    driver_name: 'Priya Patel',
    pickup_location: 'Riverside Promenade',
    hospital_name: 'South St. Jude Medical Care',
    total_distance_km: 4.5,
    response_time_mins: 7,
    completion_status: 'Resolved',
    outcome_note: 'High-flow oxygen therapy delivered via non-rebreather mask. SpO2 restored to 98%.',
    completion_time: '2026-11-11 19:15',
  },
  {
    history_id: 'CASE-8818',
    emergency_id: 'EMR-470',
    patient_id: 'PAT-102',
    patient_name: 'Zoe Martinez',
    emergency_type: 'Severe Burn',
    priority: 'P2',
    ambulance_id: 'AMB-01',
    driver_name: 'Robert Vance',
    pickup_location: 'Silicon Tech Park',
    hospital_name: 'North General Hospital',
    total_distance_km: 4.0,
    response_time_mins: 6,
    completion_status: 'Resolved',
    outcome_note: 'Second-degree chemical burn dressed with sterile hydrogel dressings.',
    completion_time: '2026-11-11 16:30',
  },
  {
    history_id: 'CASE-8817',
    emergency_id: 'EMR-465',
    patient_id: 'PAT-101',
    patient_name: 'George Washington Jr.',
    emergency_type: 'Fracture / Fall',
    priority: 'P3',
    ambulance_id: 'AMB-05',
    driver_name: 'Viktor Kowalski',
    pickup_location: 'Central Square Plaza',
    hospital_name: 'Central City Hospital (Apex Trauma Hub)',
    total_distance_km: 2.8,
    response_time_mins: 5,
    completion_status: 'Resolved',
    outcome_note: 'Closed Colles fracture immobilized in vacuum splint. Transferred to radiology.',
    completion_time: '2026-11-11 12:10',
  },
];

function insertClinicalSeedData() {
  const insertPatient = db.prepare(`
    INSERT OR IGNORE INTO patients (
      patient_id, name, age, gender, contact, blood_group, address,
      medical_condition, allergies, emergency_contact, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAmbulance = db.prepare(`
    INSERT OR IGNORE INTO ambulances (
      ambulance_id, plate_number, driver_name, driver_contact, vehicle_type,
      current_location_id, current_location, status, assigned_emergency_id,
      assigned_patient_name, equipment_json, total_trips_completed, joined_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEmergency = db.prepare(`
    INSERT OR IGNORE INTO emergencies (
      emergency_id, patient_id, emergency_type, location_id, location,
      priority, status, ambulance_id, destination_hospital_id,
      destination_hospital_name, notes, calculated_distance_km,
      estimated_arrival_mins, created_at, dispatched_at, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertHistory = db.prepare(`
    INSERT OR IGNORE INTO emergency_history (
      history_id, emergency_id, patient_id, patient_name, emergency_type,
      priority, ambulance_id, driver_name, pickup_location, hospital_name,
      total_distance_km, response_time_mins, completion_status, outcome_note, completion_time
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    for (const p of SEED_PATIENTS) {
      insertPatient.run(
        p.patient_id, p.name, p.age, p.gender, p.contact, p.blood_group,
        p.address, p.medical_condition, p.allergies, p.emergency_contact, p.created_at
      );
    }

    for (const a of SEED_AMBULANCES) {
      insertAmbulance.run(
        a.ambulance_id, a.plate_number, a.driver_name, a.driver_contact, a.vehicle_type,
        a.current_location_id, a.current_location, a.status, a.assigned_emergency_id,
        a.assigned_patient_name, a.equipment_json, a.total_trips_completed, a.joined_at
      );
    }

    for (const e of SEED_EMERGENCIES) {
      insertEmergency.run(
        e.emergency_id, e.patient_id, e.emergency_type, e.location_id, e.location,
        e.priority, e.status, e.ambulance_id, e.destination_hospital_id,
        e.destination_hospital_name, e.notes, e.calculated_distance_km,
        e.estimated_arrival_mins, e.created_at, e.dispatched_at, e.completed_at
      );
    }

    // Create completed emergency records first so FK in emergency_history succeeds
    for (const h of SEED_COMPLETED_HISTORY) {
      insertEmergency.run(
        h.emergency_id, h.patient_id, h.emergency_type, 'N1', h.pickup_location,
        h.priority, 'Completed', h.ambulance_id, 'H1', h.hospital_name,
        h.outcome_note, h.total_distance_km, h.response_time_mins,
        h.completion_time, h.completion_time, h.completion_time
      );
      insertHistory.run(
        h.history_id, h.emergency_id, h.patient_id, h.patient_name, h.emergency_type,
        h.priority, h.ambulance_id, h.driver_name, h.pickup_location, h.hospital_name,
        h.total_distance_km, h.response_time_mins, h.completion_status,
        h.outcome_note, h.completion_time
      );
    }
  });

  transaction();
}

export function seedUsersIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)
    `);
    const tx = db.transaction(() => {
      for (const u of DEMO_USERS) {
        const hash = bcrypt.hashSync(u.password, 10);
        insertUser.run(u.name, u.email, hash, u.role);
      }
    });
    tx();
  }
}

export function seedDatabaseIfEmpty() {
  initializeDatabase();
  seedUsersIfEmpty();

  const patientCount = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
  const ambulanceCount = db.prepare('SELECT COUNT(*) as count FROM ambulances').get().count;

  if (patientCount === 0 || ambulanceCount === 0) {
    insertClinicalSeedData();
  }
}

export function resetClinicalDatabase() {
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM emergency_history').run();
    db.prepare('DELETE FROM emergencies').run();
    db.prepare('DELETE FROM ambulances').run();
    db.prepare('DELETE FROM patients').run();
  });
  tx();
  insertClinicalSeedData();
}

// Allow running directly: `node backend/utils/seed.js`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  initializeDatabase();
  seedUsersIfEmpty();
  resetClinicalDatabase();
  console.log('SQLite database initialized and seeded with demo users, patients, ambulances, emergencies, and history.');
}
