export const TOKEN_STORAGE_KEY = 'gradstudio_token';

/**
 * Normalized API error thrown by `apiFetch` for non-2xx responses.
 */
export class ApiError extends Error {
  constructor({ status, code = 'ERROR', message = 'Đã có lỗi xảy ra', fields = {}, details = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields && typeof fields === 'object' ? fields : {};
    this.details = details ?? null;
  }
}

export function readStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

let getTokenHandler = readStoredToken;
let onUnauthorizedHandler = null;

/**
 * Registers token lookup and 401 handler (called by AuthContext on mount).
 */
export function registerAuthHandlers({ getToken, onUnauthorized } = {}) {
  if (typeof getToken === 'function') getTokenHandler = getToken;
  if (typeof onUnauthorized === 'function') onUnauthorizedHandler = onUnauthorized;
}

function assertRelativeApiPath(path) {
  if (typeof path !== 'string' || !path.startsWith('/api/')) {
    throw new Error(`apiFetch expects a relative /api/... path, received: ${String(path)}`);
  }
}

function createAuthHeaders(token, extra = {}) {
  const headers = { ...extra };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseErrorResponse(res, skipUnauthorized, requestToken) {
  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  const err = data?.error;
  const apiError = new ApiError({
    status: res.status,
    code: err?.code || 'ERROR',
    message: err?.message || `Yêu cầu thất bại (${res.status})`,
    fields: err?.fields || {},
    details: err?.details ?? null,
  });

  if (
    res.status === 401 &&
    !skipUnauthorized &&
    typeof onUnauthorizedHandler === 'function' &&
    requestToken === getTokenHandler()
  ) {
    onUnauthorizedHandler(apiError, requestToken);
  }

  return apiError;
}

/**
 * Single HTTP client for the entire app. Accepts relative `/api/...` paths only.
 */
export async function apiFetch(path, options = {}) {
  assertRelativeApiPath(path);

  const { method = 'GET', body, signal, skipUnauthorized = false } = options;
  const requestToken = getTokenHandler();
  const headers = createAuthHeaders(requestToken);

  let payloadBody;
  if (body !== undefined) {
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      // Leave Content-Type unset so the browser attaches the multipart boundary.
      payloadBody = body;
    } else {
      headers['Content-Type'] = 'application/json';
      payloadBody = JSON.stringify(body);
    }
  }

  const res = await fetch(path, {
    method,
    headers,
    body: payloadBody,
    keepalive: options.keepalive,
    signal,
  });

  if (res.ok && options.expectedStatus !== undefined && res.status !== options.expectedStatus) {
    throw new ApiError({ status: res.status, message: 'Máy chủ trả về phản hồi không đúng dự kiến.' });
  }
  if (res.status === 204) return null;

  if (!res.ok) {
    throw await parseErrorResponse(res, skipUnauthorized, requestToken);
  }

  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Fetches binary content (such as protected preview images) with the Bearer token
 * and unified 401 handling. Accepts relative `/api/...` paths only.
 */
export async function fetchAuthorizedBlob(path, options = {}) {
  assertRelativeApiPath(path);

  const { signal, skipUnauthorized = false } = options;
  const requestToken = getTokenHandler();
  const res = await fetch(path, {
    method: 'GET',
    headers: createAuthHeaders(requestToken),
    signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res, skipUnauthorized, requestToken);
  }

  return res.blob();
}
