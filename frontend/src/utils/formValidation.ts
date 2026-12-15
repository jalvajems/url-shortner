const NAME_PATTERN = /^[\p{L}\s'-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGISTER_PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S+$/;

export function validateFullName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters long.';
  }
  if (trimmed.length > 50) {
    return 'Full name must not exceed 50 characters.';
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return 'Full name can only contain letters, spaces, hyphens, and apostrophes.';
  }
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (trimmed.length > 254) {
    return 'Email address must not exceed 254 characters.';
  }
  const [localPart = '', domainPart = ''] = trimmed.split('@');
  if (
    !EMAIL_PATTERN.test(trimmed) ||
    localPart.length > 64 ||
    trimmed.includes('..') ||
    domainPart.startsWith('-') ||
    domainPart.endsWith('-')
  ) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateLoginPassword(value: string): string | null {
  if (!value) {
    return 'Password is required.';
  }
  if (value.length > 128) {
    return 'Password must not exceed 128 characters.';
  }
  return null;
}

export function validateRegisterPassword(value: string): string | null {
  if (!value) {
    return 'Password is required.';
  }
  if (/\s/.test(value)) {
    return 'Password must not contain spaces.';
  }
  if (value.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (value.length > 128) {
    return 'Password must not exceed 128 characters.';
  }
  if (!REGISTER_PASSWORD_PATTERN.test(value)) {
    return 'Password must include uppercase, lowercase, and a number.';
  }
  return null;
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function extractApiValidationErrors(
  err: any,
  fallbackMessage: string,
): { fieldErrors: Record<string, string>; formError: string } {
  const data = err?.response?.data;
  const rawErrors = data?.errors;

  if (rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)) {
    const fieldErrors: Record<string, string> = {};
    for (const [key, value] of Object.entries(rawErrors)) {
      if (typeof value === 'string' && value.trim()) {
        fieldErrors[key] = value;
      }
    }
    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors, formError: '' };
    }
  }

  const message = data?.message;
  const formError = Array.isArray(message)
    ? message.join(', ')
    : typeof message === 'string' && message.trim()
      ? message
      : fallbackMessage;

  return { fieldErrors: {}, formError };
}
