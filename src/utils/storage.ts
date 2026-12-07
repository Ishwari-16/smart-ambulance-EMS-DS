import {
  Patient,
  Ambulance,
  EmergencyRequest,
  CompletedEmergency,
  SystemAction,
  PriorityLevel,
  AmbulanceStatus,
} from '../types';
import {
  INITIAL_PATIENTS,
  INITIAL_AMBULANCES,
  INITIAL_EMERGENCIES,
  INITIAL_COMPLETED_CASES,
  INITIAL_AUDIT_STACK,
} from '../data/initialData';

const STORAGE_KEYS = {
  PATIENTS: 'smart_amb_patients_v2',
  AMBULANCES: 'smart_amb_ambulances_v2',
  EMERGENCIES: 'smart_amb_emergencies_v2',
  COMPLETED: 'smart_amb_completed_v2',
  AUDIT_STACK: 'smart_amb_audit_stack_v2',
};

export const PRIORITY_WEIGHTS: Record<PriorityLevel, number> = {
  P1: 1, // Critical - highest priority in Min-Heap (root)
  P2: 2, // High
  P3: 3, // Moderate
  P4: 4, // Low
};

export const PRIORITY_CONFIG: Record<
  PriorityLevel,
  {
    label: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    badgeClass: string;
    description: string;
    colorHex: string;
  }
> = {
  P1: {
    label: 'P1 - Critical',
    textClass: 'text-red-700 font-semibold',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    description: 'Life-threatening / Immediate dispatch (< 8 min)',
    colorHex: '#dc2626',
  },
  P2: {
    label: 'P2 - High Priority',
    textClass: 'text-amber-700 font-medium',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    description: 'Emergency / Severe condition needing rapid care (< 15 min)',
    colorHex: '#d97706',
  },
  P3: {
    label: 'P3 - Moderate',
    textClass: 'text-sky-700 font-medium',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    description: 'Urgent medical attention required (< 30 min)',
    colorHex: '#0284c7',
  },
  P4: {
    label: 'P4 - Low Priority',
    textClass: 'text-slate-600',
    bgClass: 'bg-slate-50',
    borderClass: 'border-slate-200',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    description: 'Non-urgent medical transport / observation',
    colorHex: '#64748b',
  },
};

export const AMBULANCE_STATUS_CONFIG: Record<
  AmbulanceStatus,
  { label: string; bg: string; text: string; border: string; dot: string; indicator: string }
> = {
  Available: {
    label: 'Available',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    indicator: 'Ready on Standby',
  },
  Assigned: {
    label: 'Assigned',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    indicator: 'Case Allocated',
  },
  'On the Way': {
    label: 'On the Way',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-600',
    indicator: 'En-Route to Scene',
  },
  Busy: {
    label: 'Busy',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    indicator: 'Patient Onboard',
  },
  Completed: {
    label: 'Completed',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
    indicator: 'Handover Completed',
  },
};

export function loadPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    return raw ? JSON.parse(raw) : INITIAL_PATIENTS;
  } catch {
    return INITIAL_PATIENTS;
  }
}

export function savePatients(patients: Patient[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
  } catch (err) {
    console.error('Failed to save patients', err);
  }
}

export function loadAmbulances(): Ambulance[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AMBULANCES);
    if (!raw) return INITIAL_AMBULANCES;
    const parsed: Ambulance[] = JSON.parse(raw);
    // Normalize any legacy status
    return parsed.map((a) => {
      if ((a.status as any) === 'Maintenance') {
        return { ...a, status: 'Available' as AmbulanceStatus };
      }
      return a;
    });
  } catch {
    return INITIAL_AMBULANCES;
  }
}

export function saveAmbulances(ambulances: Ambulance[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.AMBULANCES, JSON.stringify(ambulances));
  } catch (err) {
    console.error('Failed to save ambulances', err);
  }
}

export function loadEmergencies(): EmergencyRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EMERGENCIES);
    return raw ? JSON.parse(raw) : INITIAL_EMERGENCIES;
  } catch {
    return INITIAL_EMERGENCIES;
  }
}

export function saveEmergencies(emergencies: EmergencyRequest[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EMERGENCIES, JSON.stringify(emergencies));
  } catch (err) {
    console.error('Failed to save emergencies', err);
  }
}

export function loadCompletedCases(): CompletedEmergency[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPLETED);
    return raw ? JSON.parse(raw) : INITIAL_COMPLETED_CASES;
  } catch {
    return INITIAL_COMPLETED_CASES;
  }
}

export function saveCompletedCases(cases: CompletedEmergency[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(cases));
  } catch (err) {
    console.error('Failed to save completed cases', err);
  }
}

export function loadAuditStack(): SystemAction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT_STACK);
    return raw ? JSON.parse(raw) : INITIAL_AUDIT_STACK;
  } catch {
    return INITIAL_AUDIT_STACK;
  }
}

export function saveAuditStack(stack: SystemAction[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.AUDIT_STACK, JSON.stringify(stack));
  } catch (err) {
    console.error('Failed to save audit stack', err);
  }
}

export function pushAuditAction(
  action: string,
  details: string,
  dsaConcept: SystemAction['dsaConcept']
): SystemAction[] {
  const current = loadAuditStack();
  const newItem: SystemAction = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    action,
    details,
    timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
    dsaConcept,
  };
  const updated = [newItem, ...current.slice(0, 24)];
  saveAuditStack(updated);
  return updated;
}

export function resetAllData(): void {
  localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(INITIAL_PATIENTS));
  localStorage.setItem(STORAGE_KEYS.AMBULANCES, JSON.stringify(INITIAL_AMBULANCES));
  localStorage.setItem(STORAGE_KEYS.EMERGENCIES, JSON.stringify(INITIAL_EMERGENCIES));
  localStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(INITIAL_COMPLETED_CASES));
  localStorage.setItem(STORAGE_KEYS.AUDIT_STACK, JSON.stringify(INITIAL_AUDIT_STACK));
}

/**
 * Priority Queue Min-Heap comparator:
 * Lower priority weight (P1 = 1, P2 = 2, P3 = 3, P4 = 4) has higher urgency and bubbles to the top.
 */
export function sortEmergenciesByPriorityQueue(emergencies: EmergencyRequest[]): EmergencyRequest[] {
  return [...emergencies].sort((a, b) => {
    // Pending cases always processed before completed
    if (a.status === 'Pending' && b.status !== 'Pending') return -1;
    if (a.status !== 'Pending' && b.status === 'Pending') return 1;

    // Assigned cases before completed
    if (a.status === 'Assigned' && b.status === 'Completed') return -1;
    if (a.status === 'Completed' && b.status === 'Assigned') return 1;

    // Compare Priority Weights (1 = P1, 2 = P2, 3 = P3, 4 = P4)
    const weightA = PRIORITY_WEIGHTS[a.priority];
    const weightB = PRIORITY_WEIGHTS[b.priority];
    if (weightA !== weightB) {
      return weightA - weightB;
    }

    return a.id.localeCompare(b.id);
  });
}
