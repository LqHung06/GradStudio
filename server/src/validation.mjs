import { z } from 'zod';

const emailSchema = z.string().email();

/**
 * Ensures request body is a plain non-array JSON object.
 */
export function asPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

/**
 * Normalizes and validates an email field, recording any error onto `fields.email`.
 */
export function validateEmailField(rawValue, fields) {
  const email = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!email) {
    fields.email = 'Vui lòng nhập email';
    return '';
  }
  if (email.length > 120) {
    fields.email = 'Email tối đa 120 ký tự';
    return '';
  }
  if (!emailSchema.safeParse(email).success) {
    fields.email = 'Email không đúng định dạng';
    return '';
  }
  return email.toLowerCase();
}
