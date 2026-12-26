import { useRef, useState } from 'react';
import { StudioIcon } from './StudioIcon.jsx';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const NAV_BY_ROLE = {
  public: [{ to: '/', label: 'Trang chủ', end: true }],
  customer: [
    { to: '/', label: 'Trang chủ', end: true },
    { to: '/chat', label: 'Chat tư vấn', compact: 'Tư vấn', icon: 'chat' },
    { to: '/my-bookings', label: 'Lịch chụp của tôi', compact: 'Lịch chụp', icon: 'calendar' },
    { to: '/notifications', label: 'Nhắc lịch', icon: 'bell' },
  ],
  admin: [
    { to: '/admin/conversations', label: 'Hội thoại' },
    { to: '/admin/bookings', label: 'Booking' },
  ],
  staff: [{ to: '/staff/jobs', label: 'Việc của tôi' }],
  superadmin: [
    { to: '/superadmin/admins', label: 'Tài khoản Admin' },
    { to: '/superadmin/settings', label: 'Cài đặt' },
  ],
};

/**
 * Shared page shell with skip-link, role-based navigation, <main id="main" tabIndex={-1}> and text-only footer.
 */
export function Layout({
  user: userProp,
  onSignOut: onSignOutProp,
  mainClassName = 'section-shell page-main',
  children,
}) {
  const auth = useAuth();
  const user = userProp !== undefined ? userProp : auth.user;
  const onSignOut = onSignOutProp || auth.signOut;

  const role = user?.role && NAV_BY_ROLE[user.role] ? user.role : 'public';
  const navItems = NAV_BY_ROLE[role];
  const { pathname } = useLocation();
  const brandTarget = navItems[0];
  const home = pathname === '/';
  const detail = pathname.startsWith('/packages/');
  const showcase = home || detail;
  const [expanded, setExpanded] = useState(false);
  const menuButton = useRef(null);
  function dismissMenu(event) {
    if (expanded && event.key === 'Escape') {
      setExpanded(false);
      menuButton.current?.focus();
    }
  }

  return (
    <div className="app-shell" data-role={role} data-view={home ? 'cover' : detail ? 'story' : 'workspace'}>
      <a className="skip-link" href="#main">
        Bỏ qua tới nội dung chính
      </a>

      <header
        className="site-header"
        onKeyDown={dismissMenu}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
        }}
      >
        <Link className="brand" to={brandTarget.to} aria-label={'GradStudio — ' + brandTarget.label}>
          <img width="36" height="36" src="/favicon.svg" alt="" />
          <span>GradStudio</span>
        </Link>

        {showcase && (
          <button
            type="button"
            className="menu-toggle"
            ref={menuButton}
            aria-controls="site-nav"
            aria-expanded={expanded}
            aria-label={expanded ? 'Đóng menu' : 'Mở menu'}
            onClick={() => setExpanded(!expanded)}
          >
            <StudioIcon name={expanded ? 'close' : 'menu'} />
          </button>
        )}
        <nav
          className="main-nav"
          id="site-nav"
          aria-label="Chính"
          data-open={expanded}
          onClick={() => setExpanded(false)}
        >
          {role === 'public' && showcase ? (
            <>
              <a href="/#dich-vu">Gói chụp</a>
              <a href="/#anh-mau">Album ảnh</a>
              {home && <a href="/#quy-trinh">Cách đặt lịch</a>}
              <Link className="mobile-consult" to="/chat">
                Tư vấn
              </Link>
            </>
          ) : (
            navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={Boolean(item.end)}
                className={({ isActive }) => (isActive ? 'active' : undefined)}
              >
                {role === 'customer' && !showcase ? (
                  <>
                    <span className="nav-full">{item.label}</span>
                    <span className="nav-compact">
                      <StudioIcon name={item.icon || 'home'} />
                      {item.compact || item.label}
                    </span>
                  </>
                ) : (
                  item.label
                )}
              </NavLink>
            ))
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <span className="user-pill" title={user.name}>
                {user.name}
              </span>
              <button
                type="button"
                className="button button-outline sign-out"
                onClick={onSignOut}
                aria-label="Đăng xuất"
                title="Đăng xuất"
              >
                <StudioIcon name="logout" />
                <span>Đăng xuất</span>
              </button>
            </>
          ) : showcase ? (
            <>
              <Link className="entry-link" to="/sign-in">
                Đăng nhập
              </Link>
              <Link className="consult-link" to="/chat">
                {home && <StudioIcon name="chat" />} Tư vấn {detail && <StudioIcon name="open" />}
              </Link>
            </>
          ) : pathname === '/sign-in' ? null : (
            <Link className="button button-dark" to="/sign-in">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="12" cy="7" r="4" />
                <path d="M4 21a8 7 0 0 1 16 0" />
              </svg>
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      <main id="main" tabIndex={-1} className={mainClassName}>
        {children}
      </main>

      <footer className="site-footer">
        <span className="brand">
          <img width="30" height="30" src="/favicon.svg" alt="" />
          <span>GradStudio</span>
        </span>
        <span>Chụp ảnh tốt nghiệp và chân dung · Sài Gòn</span>
      </footer>
    </div>
  );
}
