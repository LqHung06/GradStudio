import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROLE_HOME, canRoleAccessPath, useAuth } from '../auth/AuthContext.jsx';
import { FormField } from '../components/FormField.jsx';
import { StudioIcon } from '../components/StudioIcon.jsx';
import { Layout } from '../components/Layout.jsx';
import { useForm } from '../hooks/useForm.js';
import { StudioAccent } from '../components/StudioAccent.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignIn(values) {
  const errors = {};
  const email = (values.email || '').trim();
  const password = values.password || '';

  if (!email) {
    errors.email = 'Vui lòng nhập email';
  } else if (email.length > 120) {
    errors.email = 'Email tối đa 120 ký tự';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Email không đúng định dạng';
  }

  if (!password) {
    errors.password = 'Vui lòng nhập mật khẩu';
  } else if (password.length > 100) {
    errors.password = 'Mật khẩu tối đa 100 ký tự';
  }

  return errors;
}

export function SignInPage() {
  const { user, ready, clearAuthNotice, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const routeNotice = typeof location.state?.authNotice === 'string' ? location.state.authNotice : '';
  const [dismissedNoticeKey, setDismissedNoticeKey] = useState(null);

  useEffect(() => {
    setDismissedNoticeKey(null);
  }, [location.key, routeNotice]);

  const visibleRedirectNotice = routeNotice && dismissedNoticeKey !== location.key ? routeNotice : '';

  const form = useForm({
    initial: { email: '', password: '' },
    validate: validateSignIn,
    onSubmit: async (values) => {
      setDismissedNoticeKey(location.key);
      clearAuthNotice();
      const signedInUser = await signIn({
        email: values.email,
        password: values.password,
      });

      const fromPath = from?.pathname;
      if (fromPath && canRoleAccessPath(signedInUser.role, fromPath)) {
        navigate(`${fromPath}${from.search || ''}${from.hash || ''}`, { replace: true });
      } else {
        navigate(ROLE_HOME[signedInUser.role] || '/', { replace: true });
      }
    },
  });

  const handleSignInSubmit = (event) => {
    setDismissedNoticeKey(location.key);
    clearAuthNotice();
    setShowPassword(false);
    form.handleSubmit(event);
  };

  return (
    <Layout mainClassName="sign-in-layout">
      <div className="login-photo" aria-hidden="true">
        <img src="/art/graduation-diploma.webp" alt="" fetchPriority="high" />
        <div>
          <p className="film-label">GradStudio · Sài Gòn</p>
          <p className="login-caption">
            Ngày mình <em>tốt nghiệp.</em>
          </p>
        </div>
      </div>
      <section className="auth-card" aria-labelledby="signin-heading">
        <p className="film-label">{from?.pathname === '/chat' ? 'Tư vấn gói chụp' : 'Tài khoản GradStudio'}</p>
        <h1 id="signin-heading">
          Đăng <StudioAccent>nhập</StudioAccent>
        </h1>
        <p className="auth-lead">
          {from?.pathname === '/chat'
            ? 'Đăng nhập để tiếp tục trao đổi với studio.'
            : 'Dùng email bạn đã đăng ký với GradStudio.'}
        </p>

        {visibleRedirectNotice && (
          <p className="form-alert auth-redirect-alert" role="alert">
            {visibleRedirectNotice}
          </p>
        )}

        {ready && user && (
          <p className="auth-session-note" role="status">
            Bạn đang đăng nhập với tài khoản <strong>{user.name}</strong>.{' '}
            <Link className="text-link" to={ROLE_HOME[user.role] || '/'}>
              Về trang chính
            </Link>
          </p>
        )}

        <form aria-busy={form.submitting} onSubmit={handleSignInSubmit} noValidate>
          <FormField
            name="email"
            label="Email"
            type="email"
            required
            value={form.values.email}
            error={form.errors.email}
            onChange={form.handleChange}
            inputProps={{
              placeholder: 'ban@example.com',
              autoComplete: 'username',
              autoCapitalize: 'none',
              spellCheck: false,
              maxLength: 120,
              onFocus: form.clearSubmitError,
            }}
          />

          <FormField name="password" label="Mật khẩu" required error={form.errors.password}>
            {(props) => (
              <div className="password-entry">
                <input
                  {...props}
                  type={showPassword ? 'text' : 'password'}
                  value={form.values.password}
                  autoComplete="current-password"
                  spellCheck={false}
                  autoCapitalize="none"
                  maxLength={100}
                  onFocus={form.clearSubmitError}
                  onChange={form.handleChange}
                />
                <button
                  type="button"
                  aria-controls="password"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <StudioIcon name={showPassword ? 'hide' : 'eye'} />
                </button>
              </div>
            )}
          </FormField>
          {form.submitError && (
            <p className="form-alert" role="alert">
              {form.submitError}
            </p>
          )}

          <button type="submit" className="button button-dark auth-submit" disabled={form.submitting}>
            {form.submitting ? 'Đang đăng nhập…' : 'Đăng nhập'} <StudioIcon name="next" />
          </button>
        </form>
      </section>
    </Layout>
  );
}
