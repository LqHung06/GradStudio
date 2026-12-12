import { useEffect } from 'react';

/**
 * Validates that a gateway redirect URL is an external HTTPS URL.
 */
export function isSafeGatewayRedirectUrl(url) {
  if (typeof url !== 'string' || !/^https:\/\//i.test(url.trim())) {
    return false;
  }
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

/**
 * Redirects the browser to the signed external payment gateway URL.
 */
export function redirectToPaymentGateway(url) {
  if (!isSafeGatewayRedirectUrl(url)) {
    throw new Error('Đường dẫn chuyển tới cổng thanh toán không hợp lệ.');
  }
  window.location.assign(url.trim());
}

/**
 * Re-verifies an active pending attempt with the server right before leaving the tab,
 * preventing stale tabs kept open past `expiresAt` from redirecting to an expired gateway URL.
 */
export async function resumeActivePaymentFromServer({
  fetchLatest,
  hasActiveUrl,
  redirect = redirectToPaymentGateway,
}) {
  const latest = await fetchLatest();
  if (hasActiveUrl(latest)) {
    redirect(latest.redirectUrl);
    return { redirected: true, data: latest };
  }
  return { redirected: false, data: latest };
}

/**
 * Resets transient redirecting button state when the browser restores the page from bfcache (Back from VNPAY).
 */
export function useResetOnPageShow(onRestore) {
  useEffect(() => {
    const handlePageShow = () => {
      onRestore();
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [onRestore]);
}

/**
 * Extracts raw query parameters returned by VNPAY Sandbox, detecting duplicate keys.
 */
export function extractVnpayReturnParams(search) {
  const query = new URLSearchParams(search || '');
  const params = {};
  const seen = new Set();
  let hasDuplicates = false;

  for (const [key, value] of query.entries()) {
    if (seen.has(key)) {
      hasDuplicates = true;
    }
    seen.add(key);
    params[key] = value;
  }

  const keys = Object.keys(params);
  const hasRequiredKeys = Boolean(params.vnp_TxnRef && params.vnp_SecureHash);
  return {
    params,
    isEmpty: keys.length === 0,
    hasDuplicates,
    hasRequiredKeys,
  };
}

/**
 * Deduplicates in-flight payment confirm calls per active auth session, query string, and retry attempt.
 * Scoping by session token ensures React StrictMode double-mounts share 1 POST in the same session,
 * while logging out and back in immediately starts a fresh POST under the new session.
 */
export function createConfirmDeduper(fetcher) {
  const inFlight = new Map();

  return function confirmOnce({ sessionToken, search, attempt, params }) {
    const scope = typeof sessionToken === 'string' && sessionToken.length > 0 ? sessionToken : 'anonymous';
    const key = `${scope}\0${search || ''}\0${attempt}`;

    if (inFlight.has(key)) {
      return inFlight.get(key);
    }

    let promise;
    try {
      promise = Promise.resolve(fetcher(params));
    } catch (err) {
      return Promise.reject(err);
    }

    const tracked = promise.finally(() => {
      if (inFlight.get(key) === tracked) {
        inFlight.delete(key);
      }
    });

    inFlight.set(key, tracked);
    return tracked;
  };
}
