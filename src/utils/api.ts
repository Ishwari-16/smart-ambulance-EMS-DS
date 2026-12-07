import type {
  AuthUser,
  UserRole,
  Patient,
  Ambulance,
  AmbulanceStatus,
  EmergencyRequest,
  CompletedEmergency,
} from '../types';

// In-memory JWT token storage (never stored in localStorage/sessionStorage)
let authToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export function setOnUnauthorized(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && authToken && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export interface AuthStatusResponse {
  hasUsers: boolean;
  hasAdmin: boolean;
  envPasscodeConfigured: boolean;
  requireStaffApproval: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  user: AuthUser;
  approvalRequired: boolean;
  message: string;
}

export const authApi = {
  getStatus: () => apiRequest<AuthStatusResponse>('/api/auth/status'),
  bootstrapAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) =>
    apiRequest<RegisterResponse>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: UserRole;
  }) =>
    apiRequest<RegisterResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string; rememberMe?: boolean }) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest<{ user: AuthUser }>('/api/auth/me'),
  logout: () =>
    apiRequest<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    }),
};

export interface DashboardSummaryResponse {
  patients: Patient[];
  ambulances: Ambulance[];
  emergencies: EmergencyRequest[];
  history: CompletedEmergency[];
}

export const dashboardApi = {
  getSummary: () => apiRequest<DashboardSummaryResponse>('/api/dashboard/summary'),
  resetSystem: () =>
    apiRequest<DashboardSummaryResponse>('/api/system/reset', {
      method: 'POST',
    }),
};

export const patientsApi = {
  list: (search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiRequest<{ patients: Patient[] }>(`/api/patients${query}`);
  },
  create: (patient: Partial<Patient>) =>
    apiRequest<{ patient: Patient }>('/api/patients', {
      method: 'POST',
      body: JSON.stringify(patient),
    }),
  update: (id: string, patient: Partial<Patient>) =>
    apiRequest<{ patient: Patient }>(`/api/patients/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(patient),
    }),
  remove: (id: string) =>
    apiRequest<{ deletedId: string }>(`/api/patients/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const emergenciesApi = {
  list: () => apiRequest<{ emergencies: EmergencyRequest[] }>('/api/emergencies'),
  create: (payload: {
    id?: string;
    patientId: string;
    patientName: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    contact: string;
    emergencyType: string;
    locationId: string;
    locationName: string;
    priority: string;
    notes?: string;
    bloodGroup?: string;
  }) =>
    apiRequest<{ emergency: EmergencyRequest; patient: Patient }>('/api/emergencies', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  dispatch: (
    emergencyId: string,
    payload: {
      ambulanceId: string;
      hospitalId: string;
      hospitalName: string;
      distanceKm: number;
      estimatedMins: number;
    }
  ) =>
    apiRequest<{ emergency: EmergencyRequest; ambulance: Ambulance }>(
      `/api/emergencies/${encodeURIComponent(emergencyId)}/dispatch`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  complete: (emergencyId: string, outcomeNote?: string) =>
    apiRequest<{
      emergency: EmergencyRequest;
      ambulance: Ambulance | null;
      historyCase: CompletedEmergency;
    }>(`/api/emergencies/${encodeURIComponent(emergencyId)}/complete`, {
      method: 'POST',
      body: JSON.stringify({ outcomeNote }),
    }),
  remove: (emergencyId: string) =>
    apiRequest<{ deletedId: string }>(`/api/emergencies/${encodeURIComponent(emergencyId)}`, {
      method: 'DELETE',
    }),
};

export const ambulancesApi = {
  list: () => apiRequest<{ ambulances: Ambulance[] }>('/api/ambulances'),
  create: (ambulance: Partial<Ambulance>) =>
    apiRequest<{ ambulance: Ambulance }>('/api/ambulances', {
      method: 'POST',
      body: JSON.stringify(ambulance),
    }),
  updateStatus: (id: string, status: AmbulanceStatus) =>
    apiRequest<{ ambulance: Ambulance }>(`/api/ambulances/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  assign: (
    ambulanceId: string,
    payload: {
      emergencyId: string;
      hospitalId: string;
      hospitalName: string;
      distanceKm: number;
      estimatedMins: number;
    }
  ) =>
    apiRequest<{ ambulance: Ambulance; emergency: EmergencyRequest }>(
      `/api/ambulances/${encodeURIComponent(ambulanceId)}/assign`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};

export const historyApi = {
  list: () => apiRequest<{ history: CompletedEmergency[] }>('/api/history'),
};
