import { StudioIcon } from '../../components/StudioIcon.jsx';
import { useListFilters } from '../../hooks/useListFilters.jsx';
import { Link } from 'react-router-dom';
import { AsyncState } from '../../components/AsyncState.jsx';
import { Layout } from '../../components/Layout.jsx';
import { Money } from '../../components/Money.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { BOOKING_STATUS, JOB_KIND, PAYMENT_STATUS, formatDate, getStatusLabel } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import '../../styles/customer-pages.css';

export function MyBookingsPage() {
  const { data, error, loading, reload } = useFetch('/api/bookings');
  const { filter: statusFilter, setFilter: setStatusFilter } = useListFilters();

  const bookings = data?.bookings || [];
  const visibleBookings = statusFilter ? bookings.filter((b) => b.status === statusFilter) : bookings;

  return (
    <Layout mainClassName="section-shell page-main role-desk customer-desk">
      <div className="section-header-row">
        <div>
          <p className="section-eyebrow">Lịch cá nhân</p>
          <h1>Lịch chụp của tôi</h1>
        </div>
        <Link className="button button-outline" to="/chat">
          <StudioIcon name="chat" /> Chat với studio
        </Link>
      </div>

      {data && bookings.length > 0 && (
        <div className="catalog-filters" role="group" aria-label="Lọc lịch chụp theo trạng thái">
          <button
            type="button"
            className="catalog-filter-btn"
            aria-pressed={statusFilter === ''}
            onClick={() => setStatusFilter('')}
          >
            Tất cả ({bookings.length})
          </button>
          {Object.entries(BOOKING_STATUS).map(([code, label]) => (
            <button
              key={code}
              type="button"
              className="catalog-filter-btn"
              aria-pressed={statusFilter === code}
              onClick={() => setStatusFilter(code)}
            >
              {label} ({bookings.filter((b) => b.status === code).length})
            </button>
          ))}
        </div>
      )}

      <AsyncState
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={visibleBookings.length === 0}
        emptyMessage={
          statusFilter
            ? 'Không có lịch chụp nào ở trạng thái này.'
            : 'Bạn chưa có lịch chụp nào. Hãy nhắn tin với studio để tư vấn và chốt lịch.'
        }
      >
        <ul className="booking-list appointments">
          {visibleBookings.map((booking) => {
            const paidButClashed = booking.status === 'awaiting_deposit' && booking.paymentStatus === 'deposit_paid';

            return (
              <li key={booking.code} className="catalog-card">
                {booking.date && (
                  <div className="date-stamp" aria-hidden="true">
                    <span>Tháng {booking.date.slice(5, 7)}</span>
                    <strong>{booking.date.slice(8, 10)}</strong>
                    <span>{booking.date.slice(0, 4)}</span>
                  </div>
                )}
                <div className="appointment-content">
                  <div className="booking-card-top">
                    <div>
                      <p className="section-eyebrow">
                        {booking.serviceName} · {booking.code}
                      </p>
                      <h2>
                        <Link
                          className="booking-code-link"
                          aria-label={booking.code + ' · ' + booking.package.name}
                          to={`/my-bookings/${encodeURIComponent(booking.code)}`}
                        >
                          {booking.package.name}
                        </Link>
                      </h2>
                    </div>
                    <div className="booking-badge-row">
                      <StatusBadge map={BOOKING_STATUS} status={booking.status} />
                      <StatusBadge map={PAYMENT_STATUS} status={booking.paymentStatus} />
                    </div>
                  </div>

                  <p>
                    {booking.shootType} · <time dateTime={booking.date}>{formatDate(booking.date)}</time>
                  </p>

                  {Array.isArray(booking.items) && booking.items.length > 0 && (
                    <ul className="appointment-schedule">
                      {booking.items.map((item, idx) => (
                        <li key={idx}>
                          <StudioIcon name="clock" /> <strong>{getStatusLabel(JOB_KIND, item.kind)}</strong>{' '}
                          {item.start}–{item.end} · {item.staff.name}
                          {item.room ? ` · ${item.room.name}` : ''}
                        </li>
                      ))}
                    </ul>
                  )}

                  <dl className="booking-amounts-row">
                    <div>
                      <dt>Giá trọn gói</dt>
                      <dd>
                        <Money amount={booking.price} />
                      </dd>
                    </div>
                    <div>
                      <dt>Cọc 30%</dt>
                      <dd>
                        <Money amount={booking.deposit} />
                      </dd>
                    </div>
                    <div>
                      <dt>Phần 70% theo gói</dt>
                      <dd>
                        <Money amount={booking.remaining} />
                      </dd>
                    </div>
                  </dl>

                  {paidButClashed && (
                    <p className="booking-warning-note" role="alert">
                      Đã nhận cọc 30% (<Money amount={booking.deposit} />) nhưng lịch vừa bị trùng nên chưa được giữ.
                      Studio sẽ liên hệ để đổi giờ — bạn không cần đặt cọc lại.
                    </p>
                  )}

                  {booking.status === 'cancelled' && (
                    <p className="booking-muted-note">
                      Booking đã hủy. Lịch sử và số tiền đã thu (nếu có) vẫn được giữ nguyên.
                    </p>
                  )}

                  <div className="catalog-card-actions">
                    <Link
                      className="button button-dark"
                      aria-label={'Xem chi tiết ' + booking.code}
                      to={`/my-bookings/${encodeURIComponent(booking.code)}`}
                    >
                      Xem chi tiết <StudioIcon name="next" />
                    </Link>
                    {(booking.status === 'booked' || booking.status === 'completed') && (
                      <Link
                        className="button button-outline"
                        aria-label={'Gallery & chọn ảnh ' + booking.code}
                        to={`/my-bookings/${encodeURIComponent(booking.code)}/gallery`}
                      >
                        <StudioIcon name="image" /> Gallery &amp; chọn ảnh
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </AsyncState>
    </Layout>
  );
}
