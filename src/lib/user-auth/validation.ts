const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }

  return null;
}

export function validateRegistration(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): string | null {
  if (!input.name.trim()) {
    return "Name is required.";
  }

  if (!input.email.trim()) {
    return "Email is required.";
  }

  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }

  const passwordError = validatePassword(input.password);
  if (passwordError) {
    return passwordError;
  }

  if (input.password !== input.confirmPassword) {
    return "Passwords do not match.";
  }

  return null;
}

export function validateLogin(input: {
  email: string;
  password: string;
}): string | null {
  if (!input.email.trim() || !input.password) {
    return "Email and password are required.";
  }

  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }

  return null;
}
