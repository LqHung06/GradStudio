import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchMe, login as apiLogin, logout as apiLogout } from '../api/auth.js';
import { ApiError, TOKEN_STORAGE_KEY, readStoredToken, registerAuthHandlers } from '../api/client.js';
import './session.css';

const USER_STORAGE_KEY = 'gradstudio_user';

export const ROLE_HOME = {
  customer: '/my-bookings',
  admin: '/admin/conversations',
  staff: '/staff/jobs',
  superadmin: '/superadmin/admins',
};

const CUSTOMER_PREFIXES = ['/chat', '/my-bookings', '/payments', '/thanh-toan', '/notifications'];

function matchesPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Checks whether a signed-in role may return to `pathname` after signing in.
 */
export function canRoleAccessPath(role, pathname) {
  if (!role || typeof pathname !== 'string' || !pathname.startsWith('/')) return false;
  if (matchesPrefix(pathname, '/sign-in')) return false;
  if (matchesPrefix(pathname, '/admin')) return role === 'admin';
  if (matchesPrefix(pathname, '/staff')) return role === 'staff';
  if (matchesPrefix(pathname, '/superadmin')) return role === 'superadmin';
  if (CUSTOMER_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return role === 'customer';
  }
  if (pathname === '/' || matchesPrefix(pathname, '/packages')) return true;
  return false;
}

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.id === 'string' && typeof parsed.role === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeSession(token, user) {
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    if (user) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Storage may be unavailable in restricted contexts; keep session in memory.
  }
}

function buildUnauthorizedMessage(err) {
  const serverMessage = typeof err?.message === 'string' ? err.message.trim() : '';
  if (serverMessage && serverMessage !== 'Vui lòng đăng nhập để tiếp tục') {
    const normalized = /[.!?]$/.test(serverMessage) ? serverMessage : `${serverMessage}.`;
    return `${normalized} Vui lòng đăng nhập lại.`;
  }
  return 'Phiên đăng nhập đã hết hạn, bạn đã đăng xuất hoặc tài khoản đã bị khóa. Vui lòng đăng nhập lại.';
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const location = useLocation();
  const locationRef = useRef(location);
  locationRef.current = location;

  const [token, setToken] = useState(() => readStoredToken());
  const [user, setUser] = useState(() => (readStoredToken() ? readStoredUser() : null));
  const [ready, setReady] = useState(() => !readStoredToken());
  const [authNotice, setAuthNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const [logoutUnconfirmed, setLogoutUnconfirmed] = useState(false);
  const tokenRef = useRef(token);

  const clearSession = useCallback(() => {
    // A late response from this tab must never erase a newer login in another tab.
    if (tokenRef.current && readStoredToken() === tokenRef.current) writeSession(null, null);
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    setReady(true);
  }, []);

  useEffect(() => {
    function syncSession(event) {
      if (event.type === 'pageshow' && !event.persisted) return;
      if (event.type === 'storage' && event.key !== TOKEN_STORAGE_KEY && event.key !== null) return;
      // Re-read storage rather than applying a queued event to a different session.
      if (tokenRef.current && readStoredToken() !== tokenRef.current) {
        clearSession();
        setAuthNotice('Phiên đăng nhập đã thay đổi ở thẻ khác. Vui lòng đăng nhập lại.');
      }
    }
    window.addEventListener('storage', syncSession);
    window.addEventListener('pageshow', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('pageshow', syncSession);
    };
  }, [clearSession]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice('');
  }, []);

  const handleUnauthorized = useCallback(
    (err, failedToken) => {
      if (failedToken !== undefined && failedToken !== tokenRef.current) {
        return;
      }
      const currentLocation = locationRef.current;
      const alreadyOnSignIn = matchesPrefix(currentLocation?.pathname || '', '/sign-in');
      const hadSession = Boolean(tokenRef.current);
      clearSession();
      if (alreadyOnSignIn || !hadSession) return;
      const notice = buildUnauthorizedMessage(err);
      setAuthNotice(notice);
      navigateRef.current('/sign-in', {
        replace: true,
        state: { from: currentLocation, authNotice: notice },
      });
    },
    [clearSession],
  );

  useEffect(() => {
    registerAuthHandlers({
      getToken: () => tokenRef.current,
      onUnauthorized: handleUnauthorized,
    });
  }, [handleUnauthorized]);

  useEffect(() => {
    const savedToken = tokenRef.current;
    if (!savedToken || readStoredToken() !== savedToken) {
      clearSession();
      return undefined;
    }

    const controller = new AbortController();
    fetchMe({ signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted || tokenRef.current !== savedToken) return;
        if (readStoredToken() !== savedToken) return clearSession();
        const verifiedUser = res?.user || null;
        if (verifiedUser) {
          writeSession(savedToken, verifiedUser);
          setUser(verifiedUser);
        } else {
          clearSession();
        }
        setReady(true);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError' || tokenRef.current !== savedToken) return;
        if (readStoredToken() !== savedToken) return clearSession();
        if (err instanceof ApiError && err.status === 401) {
          handleUnauthorized(err, savedToken);
        }
        // On transient 500 (e.g. MOCK_MODE=error on reload), keep cached session so
        // protected routes can mount and render their own error + Retry UI.
        setReady(true);
      });

    return () => controller.abort();
  }, [clearSession, handleUnauthorized]);

  const signIn = useCallback(async ({ email, password }) => {
    const res = await apiLogin({ email: email.trim(), password });
    tokenRef.current = res.token;
    writeSession(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
    setAuthNotice('');
    setSigningOut(false);
    setLogoutUnconfirmed(false);
    setReady(true);
    return res.user;
  }, []);

  const signOut = useCallback(async () => {
    if (!tokenRef.current) return;
    // apiLogout captures the current credential before we detach both local and sibling views.
    const pending = apiLogout();
    setSigningOut(true);
    setAuthNotice('');
    clearSession();
    navigateRef.current('/', { replace: true, state: null });
    try {
      await pending;
    } catch {
      if (!tokenRef.current && !readStoredToken()) setLogoutUnconfirmed(true);
    }
  }, [clearSession]);

  useEffect(() => {
    if (signingOut && location.pathname === '/') {
      setSigningOut(false);
    }
  }, [signingOut, location.pathname]);

  const value = useMemo(
    () => ({ user, token, ready, authNotice, signingOut, clearAuthNotice, signIn, signOut }),
    [user, token, ready, authNotice, signingOut, clearAuthNotice, signIn, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {logoutUnconfirmed && !user && (
        <div className="async-error logout-warning" role="alert">
          <p>Đã đăng xuất trên trình duyệt này. Chưa xác nhận được việc thu hồi phiên trên máy chủ.</p>
          <button type="button" className="button button-outline" onClick={() => setLogoutUnconfirmed(false)}>
            Đã hiểu
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
