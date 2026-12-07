export function sanitizeText(value, maxLength = 250) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const ALLOWED_ROLES = ['Admin', 'Dispatcher', 'Hospital Staff'];
export const ALLOWED_PRIORITIES = ['P1', 'P2', 'P3', 'P4'];
export const ALLOWED_EMERGENCY_STATUSES = ['Pending', 'Assigned', 'Completed', 'Cancelled'];
export const ALLOWED_AMBULANCE_STATUSES = ['Available', 'Assigned', 'On the Way', 'Busy', 'Completed'];
export const ALLOWED_GENDERS = ['Male', 'Female', 'Other'];
