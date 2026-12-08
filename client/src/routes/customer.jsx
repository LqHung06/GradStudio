import { RequireRole } from '../auth/RequireRole.jsx';
import { BookingDetailPage } from '../pages/customer/BookingDetailPage.jsx';
import { BookingGalleryPage } from '../pages/customer/BookingGalleryPage.jsx';
import { CustomerChatPage } from '../pages/customer/CustomerChatPage.jsx';
import { MyBookingsPage } from '../pages/customer/MyBookingsPage.jsx';
import { NotificationsPage } from '../pages/customer/NotificationsPage.jsx';
import { PaymentResultPage } from '../pages/customer/PaymentResultPage.jsx';
import { PaymentReturnPage } from '../pages/customer/PaymentReturnPage.jsx';

export const customerRoutes = [
  { path: '/chat', Page: CustomerChatPage },
  { path: '/my-bookings', Page: MyBookingsPage },
  { path: '/my-bookings/:code', Page: BookingDetailPage },
  { path: '/my-bookings/:code/gallery', Page: BookingGalleryPage },
  { path: '/thanh-toan/ket-qua', Page: PaymentReturnPage },
  { path: '/payments/:paymentId/result', Page: PaymentResultPage },
  { path: '/notifications', Page: NotificationsPage },
].map(({ path, Page }) => ({
  path,
  element: (
    <RequireRole roles={['customer']}>
      <Page />
    </RequireRole>
  ),
}));
