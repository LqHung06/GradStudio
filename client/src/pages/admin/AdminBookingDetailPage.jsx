import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { FormField } from '../../components/FormField.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';
import { Layout } from '../../components/Layout.jsx';
import { Money } from '../../components/Money.jsx';
import { formatDateTime } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { BookingSummary } from './BookingSummary.jsx';
import { RescheduleForm } from './RescheduleForm.jsx';

function isHttps(url) {
  try {
    return url.startsWith('https://') && new URL(url).protocol === 'https:' && !/\s/.test(url);
  } catch {
    return false;
  }
}

function FinalLinkForm({ finalLink, busy, update }) {
  const form = useForm({
    initial: { url: finalLink ?? '' },
    validate({ url }) {
      if (url.length > 500) return { url: 'Link tối đa 500 ký tự.' };
      return isHttps(url) ? {} : { url: 'Nhập link HTTPS hợp lệ, bắt đầu bằng https://.' };
    },
    async onSubmit({ url }, { reset }) {
      const booking = await update('PUT', '/final-link', { url }, 'Đã lưu link ảnh hoàn chỉnh.');
      reset({ url: booking.finalLink });
    },
  });

  return (
    <form noValidate onSubmit={form.handleSubmit}>
      <FormField
        name="url"
        label="Link ảnh hoàn chỉnh"
        type="url"
        required
        value={form.values.url}
        error={form.errors.url}
        onChange={form.handleChange}
      />
      {form.submitError && <p role="alert">{form.submitError}</p>}
      <button className="button button-dark" type="submit" disabled={busy || form.submitting}>
        Lưu link ảnh
      </button>
    </form>
  );
}

function CancelBooking({ busy, update }) {
  const [confirming, setConfirming] = useState(false);
  const form = useForm({
    initial: { reason: '' },
    validate({ reason }) {
      return reason.trim().length >= 5 && reason.length <= 500 ? {} : { reason: 'Nhập lý do từ 5 đến 500 ký tự.' };
    },
    async onSubmit({ reason }) {
      await update('POST', '/cancel', { reason: reason.trim() }, 'Đã hủy booking.');
    },
  });

  return (
    <section className="admin-card cancel-panel">
      <h2>Hủy booking</h2>
      <p>Booking đã hủy vẫn giữ thông tin thanh toán và lịch sử việc. Studio xử lý hoàn tiền ngoài hệ thống.</p>
      {confirming ? (
        <form noValidate onSubmit={form.handleSubmit}>
          <FormField
            name="reason"
            type="textarea"
            label="Lý do hủy"
            required
            value={form.values.reason}
            error={form.errors.reason}
            onChange={form.handleChange}
          />
          {form.submitError && <p role="alert">{form.submitError}</p>}
          <div className="admin-actions">
            <button className="button button-dark" type="submit" disabled={busy || form.submitting}>
              Xác nhận hủy
            </button>
            <button
              className="button button-outline"
              type="button"
              disabled={busy || form.submitting}
              onClick={() => {
                setConfirming(false);
                form.reset();
              }}
            >
              Không hủy
            </button>
          </div>
        </form>
      ) : (
        <button className="button button-outline" type="button" disabled={busy} onClick={() => setConfirming(true)}>
          Hủy booking
        </button>
      )}
    </section>
  );
}

function gatewayTimestamp(value) {
  const parts = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(value ?? '');
  if (!parts) return null;
  const [, year, month, day, hour, minute, second] = parts;
  return `${year}-${month}-${day}T${hour}:${minute}:${second}+07:00`;
}

function LateCaptures({ entries }) {
  return (
    <section className="admin-card">
      <h2>Đối soát thanh toán</h2>
      <p>Các khoản thực thu dưới đây được theo dõi riêng với tiền thanh toán của booking.</p>
      <ul className="admin-cards">
        {entries.map(({ paymentId, kind, expiresAt, lateCapture }) => {
          const { status, label, amount, gatewayTransactionNo, gatewayPayDate, receivedAt } = lateCapture;
          const paidAt = gatewayTimestamp(gatewayPayDate);
          return (
            <li key={gatewayTransactionNo}>
              <h3>{label}</h3>
              <p>
                {kind === 'deposit' ? 'Cọc 30%' : 'Khoản 70%'} · {paymentId}
              </p>
              {status === 'received_after_expiry' && <p>Studio xử lý hoàn tiền ngoài hệ thống</p>}
              <dl className="admin-amounts">
                <div>
                  <dt>Thực thu</dt>
                  <dd>
                    <Money amount={amount} />
                  </dd>
                </div>
                <div>
                  <dt>Mã giao dịch cổng</dt>
                  <dd>{gatewayTransactionNo}</dd>
                </div>
                {paidAt && (
                  <div>
                    <dt>Giờ cổng thu tiền</dt>
                    <dd>
                      <time dateTime={paidAt}>{formatDateTime(paidAt)}</time>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Hạn giao dịch</dt>
                  <dd>
                    <time dateTime={expiresAt}>{formatDateTime(expiresAt)}</time>
                  </dd>
                </div>
                <div>
                  <dt>Giờ server nhận</dt>
                  <dd>
                    <time dateTime={receivedAt}>{formatDateTime(receivedAt)}</time>
                  </dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BookingDetail({ code }) {
  const path = '/api/bookings/' + encodeURIComponent(code);
  const { data, error, loading, reload, setData } = useFetch(path);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const booking = error?.status === 404 ? null : data?.booking;
  const appliedTotal = {
    unpaid: 0,
    deposit_paid: booking?.deposit,
    paid_in_full: booking?.price,
  }[booking?.paymentStatus];
  const actions = data?.adminActions;
  const retryAt = actions?.paymentRetryAt;
  const editable = ['awaiting_deposit', 'booked'].includes(booking?.status);
  const savingBlocked = busy || loading;

  async function update(method, suffix, body, message) {
    if (lock.current) throw new Error('Đang lưu thay đổi cho booking này.');
    lock.current = true;
    setBusy(true);
    setNotice('');
    try {
      const result = await apiFetch(path + suffix, { method, body });
      setData((current) => ({ ...current, ...result }));
      reload();
      setNotice(message);
      return result.booking;
    } catch (error) {
      if (error.status === 409 && error.details?.retryAt) {
        throw new Error(`${error.message} Khóa thanh toán hết lúc ${formatDateTime(error.details.retryAt)}.`, {
          cause: error,
        });
      }
      throw error;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Layout mainClassName="section-shell page-main admin-workspace admin-detail">
      <div>
        <Link className="admin-link detail-back" to="/admin/bookings">
          <StudioIcon name="prev" />
          Về danh sách booking
        </Link>
        <h1>
          Chi tiết booking <span className="record-code">{code}</span>
        </h1>
      </div>
      <div className="admin-actions detail-tools">
        {booking?.conversationId && (
          <Link
            className="admin-link detail-chat"
            to={'/admin/conversations/' + encodeURIComponent(booking.conversationId)}
          >
            <StudioIcon name="chat" />
            Mở hội thoại của {booking.customer.name}
          </Link>
        )}
        {booking && (
          <button type="button" className="button button-outline" disabled={savingBlocked} onClick={reload}>
            Làm mới booking
          </button>
        )}
      </div>
      <AsyncState
        loading={loading && !booking}
        error={error?.status === 404 ? null : error}
        onRetry={reload}
        isEmpty={!booking}
        emptyMessage={'Không tìm thấy booking ' + code + '. Booking có thể chưa được tạo.'}
      >
        {booking && (
          <div className="admin-columns booking-columns">
            <div className="admin-columns-side">
              <section className="admin-card booking-summary">
                <BookingSummary booking={booking} heading="h2" />
                <dl className="admin-amounts">
                  <div>
                    <dt>Tổng đã thanh toán</dt>
                    <dd>
                      <Money amount={appliedTotal} />
                    </dd>
                  </div>
                </dl>
                {booking.status === 'awaiting_deposit' && booking.paymentStatus === 'deposit_paid' && (
                  <p>Studio đã nhận cọc nhưng chưa giữ được chỗ. Khoản cọc vẫn gắn với booking này.</p>
                )}
                {actions?.editor && <p>Người chỉnh ảnh đã chọn: {actions.editor.name}</p>}
                {retryAt && (
                  <p>
                    Khóa thanh toán hết lúc <time dateTime={retryAt}>{formatDateTime(retryAt)}</time>.
                  </p>
                )}
                <h3>Dịch vụ thêm</h3>
                {booking.extras.length ? (
                  <ul>
                    {booking.extras.map(({ id, name }) => (
                      <li key={id}>{name}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Booking này chưa có dịch vụ thêm.</p>
                )}
              </section>
              {data?.lateCaptures?.length > 0 && <LateCaptures entries={data.lateCaptures} />}
            </div>
            <div className="admin-columns-side">
              {(busy || notice) && <p role="status">{busy ? 'Đang lưu thay đổi…' : notice}</p>}
              {editable &&
                actions &&
                (actions.rescheduleBlockedReason ? (
                  <section className="admin-card">
                    <h2>Đổi lịch</h2>
                    <p>{actions.rescheduleBlockedReason}</p>
                  </section>
                ) : (
                  <RescheduleForm booking={booking} busy={savingBlocked} update={update} />
                ))}
              <section className="admin-card">
                <h2>Ảnh hoàn chỉnh</h2>
                {booking.finalLink ? (
                  <a className="admin-link" href={booking.finalLink} target="_blank" rel="noreferrer">
                    Mở link ảnh hoàn chỉnh
                  </a>
                ) : (
                  <p>Chưa có link ảnh hoàn chỉnh.</p>
                )}
                {editable &&
                  actions &&
                  (actions.finalLinkBlockedReason ? (
                    <p>{actions.finalLinkBlockedReason}</p>
                  ) : (
                    <FinalLinkForm finalLink={booking.finalLink} busy={savingBlocked} update={update} />
                  ))}
              </section>
              {editable &&
                (actions?.cancelBlockedReason ? (
                  <section className="admin-card">
                    <h2>Hủy booking</h2>
                    <p>{actions.cancelBlockedReason}</p>
                  </section>
                ) : (
                  <CancelBooking busy={savingBlocked} update={update} />
                ))}
            </div>
          </div>
        )}
      </AsyncState>
    </Layout>
  );
}

export function AdminBookingDetailPage() {
  const { code } = useParams();
  return <BookingDetail key={code} code={code} />;
}
