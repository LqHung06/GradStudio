import { useEffect, useLayoutEffect } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { ListFiltersProvider } from './hooks/useListFilters.jsx';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { adminRoutes } from './routes/admin.jsx';
import { customerRoutes } from './routes/customer.jsx';
import { publicRoutes } from './routes/public.jsx';
import { staffRoutes } from './routes/staff.jsx';
import { superadminRoutes } from './routes/superadmin.jsx';

const allRoutes = [
  ...publicRoutes,
  ...customerRoutes,
  ...adminRoutes,
  ...staffRoutes,
  ...superadminRoutes,
  { path: '*', element: <NotFoundPage /> },
];

// Use the matched route pattern, never IDs or payment parameters from the URL.
const pageTitles = {
  '/packages/:id': 'Chi tiết gói chụp',
  '/sign-in': 'Đăng nhập',
  '/chat': 'Chat tư vấn',
  '/my-bookings': 'Lịch chụp của tôi',
  '/my-bookings/:code': 'Chi tiết lịch chụp',
  '/my-bookings/:code/gallery': 'Chọn ảnh để chỉnh',
  '/thanh-toan/ket-qua': 'Xác minh thanh toán',
  '/payments/:paymentId/result': 'Kết quả thanh toán',
  '/notifications': 'Thông báo và nhắc lịch',
  '/admin/conversations': 'Hội thoại khách hàng',
  '/admin/conversations/:id': 'Chi tiết hội thoại',
  '/admin/bookings': 'Quản lý booking',
  '/admin/bookings/:code': 'Chi tiết booking',
  '/staff/jobs': 'Việc của tôi',
  '/staff/jobs/:id': 'Chi tiết công việc',
  '/superadmin/admins': 'Tài khoản Admin',
  '/superadmin/settings': 'Cài đặt hệ thống',
  '*': 'Không tìm thấy trang',
};

function TitledPage({ path, children }) {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    if (!hash && navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, navigation]);

  useEffect(() => {
    const title = pageTitles[path];
    document.title = title ? `${title} · GradStudio` : 'GradStudio — Dịch vụ & đặt lịch chụp ảnh';
  }, [path]);

  return children;
}

export function App() {
  return (
    <AuthProvider>
      <SessionRoutes />
    </AuthProvider>
  );
}

function SessionRoutes() {
  const { user } = useAuth();
  return (
    <ListFiltersProvider key={user?.id ?? 'guest'}>
      <Routes>
        {allRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={<TitledPage path={path}>{element}</TitledPage>} />
        ))}
      </Routes>
    </ListFiltersProvider>
  );
}
