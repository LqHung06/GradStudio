import { useRef } from 'react';
import { DeskSearch } from '../../components/DeskSearch.jsx';
import { searchable } from '../../utils/searchable.js';
import { useListFilters } from '../../hooks/useListFilters.jsx';
import { Link } from 'react-router-dom';
import { AsyncState } from '../../components/AsyncState.jsx';
import { Layout } from '../../components/Layout.jsx';
import { Money } from '../../components/Money.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';
import { BOOKING_STATUS, CONVERSATION_STATUS, PAYMENT_STATUS, formatDate } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { ScheduleSummary } from './BookingSummary.jsx';

const formatMoment = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const icons = {
  unanswered: 'clock',
  consulting: 'chat',
  scheduled: 'calendar',
  done: 'check',
  awaiting_deposit: 'clock',
  booked: 'calendar',
  completed: 'check',
  cancelled: 'close',
};

function Dashboard({ request, records, title, statuses, searchLabel, searchText, children }) {
  const searchInput = useRef(null);
  const { query, setQuery, filter, setFilter } = useListFilters();
  const search = searchable(query);
  const matches = search ? records.filter((item) => searchable(searchText(item)).includes(search)) : records;
  const visible = matches.filter((item) => !filter || item.status === filter);
  const type = statuses === CONVERSATION_STATUS ? 'hội thoại' : 'booking';
  return (
    <Layout mainClassName="section-shell page-main admin-workspace dashboard">
      <div className="inbox-title">
        <div>
          <p className="section-eyebrow">Quản lý studio</p>
          <h1>{title}</h1>
        </div>
        <DeskSearch label={searchLabel} value={query} onChange={setQuery} inputRef={searchInput} />
      </div>
      {request.data && !request.loading && !request.error && (
        <div className="desk-filters" role="group" aria-label={'Lọc trạng thái ' + type}>
          {[['', 'Tất cả'], ...Object.entries(statuses)].map(([status, label]) => (
            <button
              key={status}
              data-status={status}
              type="button"
              aria-pressed={status === filter}
              onClick={() => setFilter(status)}
            >
              <span>
                <StudioIcon name={icons[status] || 'tray'} />
                {label}
              </span>
              <strong>{matches.filter((item) => !status || item.status === status).length}</strong>
            </button>
          ))}
        </div>
      )}
      {(search || filter) && (
        <div className="desk-result">
          <span role="status">
            {visible.length} {type} phù hợp
          </span>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('');
              searchInput.current?.focus();
            }}
          >
            <StudioIcon name="close" />
            Xóa bộ lọc
          </button>
        </div>
      )}
      <AsyncState
        loading={request.loading}
        error={request.error}
        onRetry={request.reload}
        isEmpty={!visible.length}
        emptyMessage={
          search
            ? 'Không tìm thấy ' + type + '. Thử từ khóa khác hoặc đổi bộ lọc.'
            : filter
              ? 'Không có ' + type + ' ở trạng thái này.'
              : 'Chưa có ' + type + ' nào.'
        }
      >
        {children(visible)}
      </AsyncState>
    </Layout>
  );
}

export function ConversationsPage() {
  const request = useFetch('/api/conversations');
  return (
    <Dashboard
      request={request}
      records={request.data?.conversations ?? []}
      statuses={CONVERSATION_STATUS}
      title="Hội thoại khách hàng"
      searchLabel="Tìm khách hoặc chủ đề"
      searchText={(item) => [item.customer.name, item.topic].join(' ')}
    >
      {(visible) => (
        <div className="desk-sheet">
          <div className="desk-head" aria-hidden="true">
            <span>Khách hàng</span>
            <span>Tin nhắn gần nhất</span>
            <span>Trạng thái</span>
            <span>Cập nhật</span>
          </div>
          <ul className="admin-cards inbox">
            {visible.map(({ id, customer, topic, lastMessage, status }) => (
              <li key={id} className="admin-card">
                <h2>
                  <span className="inbox-avatar" aria-hidden="true">
                    {customer.name
                      .trim()
                      .split(/\s+/)
                      .slice(-2)
                      .map((word) => word.charAt(0))
                      .join('')}
                  </span>
                  <Link className="admin-link" to={encodeURIComponent(id)}>
                    {customer.name}
                  </Link>
                </h2>
                <div className="inbox-excerpt">
                  <strong>{topic}</strong>
                  <p>{lastMessage.text || 'Tin nhắn không có nội dung văn bản.'}</p>
                </div>
                <StatusBadge map={CONVERSATION_STATUS} status={status} />
                <time dateTime={lastMessage.at}>{formatMoment.format(new Date(lastMessage.at))}</time>
                <StudioIcon name="next" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Dashboard>
  );
}

export function AdminBookingsPage() {
  const request = useFetch('/api/bookings');
  return (
    <Dashboard
      request={request}
      records={request.data?.bookings ?? []}
      statuses={BOOKING_STATUS}
      title="Booking"
      searchLabel="Tìm mã, khách, gói chụp"
      searchText={(item) => [item.code, item.customer.name, item.package.name, item.shootType].join(' ')}
    >
      {(visible) => (
        <ul className="admin-cards booking-desk">
          {visible.map((booking) => (
            <li className="admin-card" key={booking.code}>
              <div className="booking-row">
                <div>
                  <Link className="admin-link" to={encodeURIComponent(booking.code)}>
                    {booking.code}
                  </Link>
                  <h2>{booking.customer.name}</h2>
                </div>
                <div>
                  <time dateTime={booking.date}>{formatDate(booking.date)}</time>
                  <strong>{booking.package.name}</strong>
                </div>
                <div className="booking-price">
                  <span>Giá gói</span>
                  <Money amount={booking.price} />
                </div>
                <div className="desk-badges">
                  <StatusBadge map={BOOKING_STATUS} status={booking.status} />
                  <StatusBadge map={PAYMENT_STATUS} status={booking.paymentStatus} />
                </div>
                <Link
                  className="booking-open"
                  aria-label={'Xem chi tiết ' + booking.code}
                  to={encodeURIComponent(booking.code)}
                >
                  Chi tiết <StudioIcon name="next" />
                </Link>
              </div>
              <details>
                <summary>Lịch chụp và thanh toán</summary>
                <p>{booking.shootType}</p>
                <ScheduleSummary date={booking.date} items={booking.items} />
                <dl className="admin-amounts">
                  <div>
                    <dt>Cọc 30%</dt>
                    <dd>
                      <Money amount={booking.deposit} />
                    </dd>
                  </div>
                  <div>
                    <dt>Phần 70% theo giá gói</dt>
                    <dd>
                      <Money amount={booking.remaining} />
                    </dd>
                  </div>
                </dl>
                {booking.conversationId && (
                  <Link
                    className="admin-link"
                    to={'/admin/conversations/' + encodeURIComponent(booking.conversationId)}
                  >
                    Mở hội thoại của {booking.customer.name}
                  </Link>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
    </Dashboard>
  );
}
