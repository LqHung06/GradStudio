import { apiFetch } from './client.js';

/**
 * Auth endpoints from docs/api/01-auth.md.
 */
export function login({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    skipUnauthorized: true,
  });
}

export function fetchMe({ signal } = {}) {
  return apiFetch('/api/auth/me', {
    signal,
    skipUnauthorized: true,
  });
}

export function logout() {
  return apiFetch('/api/auth/logout', {
    expectedStatus: 204,
    keepalive: true,
    signal: AbortSignal.timeout(10000),
    method: 'POST',
    skipUnauthorized: true,
  });
}
