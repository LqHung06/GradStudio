import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';
import { Layout } from '../../components/Layout.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { ChatThread } from '../../components/chat/ChatThread.jsx';
import { CONVERSATION_STATUS } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { BookingForm } from './BookingForm.jsx';
import { BookingSummary } from './BookingSummary.jsx';
import { ProposalForm } from './ProposalForm.jsx';

export function ConversationPage() {
  const { id } = useParams();
  return <ConversationDetail key={id} id={id} />;
}

function ConversationDetail({ id }) {
  const path = '/api/conversations/' + encodeURIComponent(id);
  const detail = useFetch(path);
  const conversation = detail.data?.conversation;

  return (
    <Layout mainClassName="section-shell page-main admin-workspace admin-detail">
      <div>
        <Link className="admin-link detail-back" to="/admin/conversations">
          <StudioIcon name="prev" />
          Về danh sách hội thoại
        </Link>
        <h1>{conversation ? conversation.topic : 'Chi tiết hội thoại'}</h1>
      </div>
      {(detail.loading || detail.error) && (
        <AsyncState
          loading={detail.loading}
          error={detail.error?.status === 404 ? { message: 'Không tìm thấy hội thoại.' } : detail.error}
          onRetry={detail.error?.status === 404 ? undefined : detail.reload}
        />
      )}
      {conversation && detail.error?.status !== 404 && (
        <ConversationWorkspace path={path} conversation={conversation} detail={detail} />
      )}
    </Layout>
  );
}

function matchesBooking(booking, conversationId) {
  return Boolean(
    booking?.code &&
    booking.conversationId === conversationId &&
    booking.customer?.name &&
    booking.package?.name &&
    Array.isArray(booking.items) &&
    booking.items.every((item) => item?.staff?.name),
  );
}

function ConversationWorkspace({ path, conversation, detail }) {
  const history = useFetch('/api/bookings');
  const [recovery, setRecovery] = useState(null);
  const bookingRequest = useRef(null);
  const closed = useRef(false);
  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
      bookingRequest.current?.abort();
    };
  }, []);
  const [mutating, setMutating] = useState(false);
  const mutation = useRef(false);
  const busy = detail.loading || mutating || Boolean(detail.error) || Boolean(recovery);
  const bookings = (history.data?.bookings ?? []).filter(({ conversationId }) => conversationId === conversation.id);
  const linked = bookings.find(({ code }) => code === conversation.bookingCode);
  const canCreate = Boolean(
    history.data && !conversation.bookingCode && !bookings.length && conversation.status !== 'done',
  );
  const resources = useFetch(canCreate ? '/api/resources' : null);
  const request = conversation.messages.findLast((message) => message.request)?.request;
  const proposal = conversation.messages.findLast((message) => message.proposal)?.proposal;
  const accepted =
    proposal?.status === 'accepted' && proposal.id === conversation.acceptedProposalId && proposal.items.length
      ? proposal
      : null;

  async function mutate(operation) {
    if (busy || mutation.current) throw new Error('Đang xử lý yêu cầu trong hội thoại. Vui lòng thử lại.');
    mutation.current = true;
    setMutating(true);
    try {
      return await operation();
    } finally {
      mutation.current = false;
      setMutating(false);
    }
  }

  function append(message, summary) {
    detail.setData(({ conversation: current }) => ({
      conversation: { ...current, ...summary, messages: [...current.messages, message] },
    }));
  }

  const sendMessage = (text) =>
    mutate(async () => {
      const result = await apiFetch(path + '/messages', { method: 'POST', body: { text } });
      append(result.message, result.conversation);
    });

  const sendProposal = (body) =>
    mutate(async () => {
      const { message } = await apiFetch(path + '/proposals', { method: 'POST', body });
      detail.setData(({ conversation: current }) => ({
        conversation: {
          ...current,
          status: 'consulting',
          acceptedProposalId: null,
          messages: [
            ...current.messages.map((entry) =>
              ['pending', 'accepted'].includes(entry.proposal?.status)
                ? { ...entry, proposal: { ...entry.proposal, status: 'superseded' } }
                : entry,
            ),
            message,
          ],
        },
      }));
      detail.reload();
    });

  async function withDeadline(request, milliseconds) {
    const controller = new AbortController();
    bookingRequest.current = controller;
    const timer = setTimeout(() => controller.abort(), milliseconds);
    try {
      return await request(controller.signal);
    } finally {
      clearTimeout(timer);
      controller.abort();
      bookingRequest.current = null;
    }
  }

  async function checkBooking(manual = false) {
    if (closed.current || bookingRequest.current) return;
    setRecovery('checking');
    try {
      // Publish both reads together. One stale or failed read must not discard the draft.
      const [thread, list] = await withDeadline(
        (signal) => Promise.all([apiFetch(path, { signal }), apiFetch('/api/bookings', { signal })]),
        10000,
      );
      const current = thread?.conversation;
      const rows = list?.bookings?.filter((item) => item.conversationId === conversation.id);
      if (
        current?.id === conversation.id &&
        current.customer?.id === conversation.customer.id &&
        Array.isArray(current.messages) &&
        rows
      ) {
        const found =
          rows.length === 1 && matchesBooking(rows[0], conversation.id) && rows[0].code === current.bookingCode;
        const empty = current.bookingCode === null && rows.length === 0;
        // A first empty snapshot may race a commit. Require an explicit recheck before another submission.
        if (found || (manual && empty)) {
          detail.setData(thread);
          history.setData(list);
          setRecovery(null);
          return;
        }
      }
    } catch {
      // The outcome is still unknown. Leave the form intact for a read-only retry.
    }
    setRecovery('unknown');
  }

  const createBooking = (create) =>
    mutate(async () => {
      let result;
      try {
        result = await withDeadline(create, 30000);
      } catch (error) {
        if (error.status === 409) {
          detail.reload();
          history.reload();
        }
        if (!error.status || error.status === 408 || error.status >= 500) return checkBooking();
        throw error;
      }
      const booking = result?.booking;
      if (!matchesBooking(booking, conversation.id)) return checkBooking();
      history.setData(({ bookings }) => ({ bookings: [...bookings, booking] }));
      detail.setData(({ conversation: current }) => ({
        conversation: { ...current, bookingCode: booking.code },
      }));
    });

  function refresh() {
    if (recovery || mutating || mutation.current || detail.loading || history.loading) return;
    detail.reload();
    history.reload();
  }

  return (
    <>
      <div className="admin-actions detail-tools">
        <strong>{conversation.customer.name}</strong>

        <StatusBadge map={CONVERSATION_STATUS} status={conversation.status} />
        <button
          type="button"
          className="button button-outline"
          disabled={Boolean(recovery) || mutating || detail.loading || history.loading}
          onClick={refresh}
        >
          Làm mới hội thoại
        </button>
      </div>
      <nav aria-label="Trong hội thoại" className="detail-jumps">
        <a href="#messages">Tin nhắn</a>
        {canCreate && <a href="#propose">Đề xuất giờ</a>}
        {canCreate && <a href="#new-booking">Đặt lịch</a>}
        <a href="#history">Lịch sử</a>
      </nav>
      <div className="admin-columns">
        <section className="admin-card">
          <h2 id="messages" tabIndex={-1}>
            Tin nhắn
          </h2>
          <ChatThread messages={conversation.messages} viewerRole="admin" onSend={sendMessage} sending={busy} />
        </section>
        <div className="admin-columns-side">
          {linked?.status === 'cancelled' && <p>Booking {linked.code} đã hủy. Khách cần gửi yêu cầu mới để đặt lại.</p>}
          {canCreate && (
            <ProposalForm
              preferredDate={request?.preferredDate ?? ''}
              resources={resources}
              busy={busy}
              onPropose={sendProposal}
            />
          )}
          {canCreate && (
            <BookingForm
              conversation={conversation}
              request={request}
              proposal={accepted}
              resources={resources}
              busy={busy || history.loading || Boolean(history.error)}
              onCreate={createBooking}
            />
          )}
          {recovery === 'checking' && <p role="status">Đang kiểm tra booking trong hội thoại…</p>}
          {recovery === 'unknown' && (
            <div className="admin-card" role="alert">
              <p>Chưa xác định được booking đã tạo hay chưa. Hãy kiểm tra lại trước khi tạo mới.</p>
              <button type="button" className="button button-outline" onClick={() => checkBooking(true)}>
                Kiểm tra lại
              </button>
            </div>
          )}
          {conversation.bookingCode && !linked && history.data && !history.loading && !history.error && (
            <p role="alert">Chưa tìm thấy booking {conversation.bookingCode} trong danh sách trả về.</p>
          )}
          <section className="admin-card">
            <h2 id="history" tabIndex={-1}>
              Lịch sử booking
            </h2>
            <AsyncState
              loading={history.loading}
              error={history.error}
              onRetry={refresh}
              isEmpty={!bookings.length}
              emptyMessage={recovery ? 'Đang chờ xác minh booking.' : 'Chưa có booking trong hội thoại này.'}
            >
              <ul className="admin-cards">
                {bookings.map((booking) => (
                  <li className="admin-card" key={booking.code}>
                    <BookingSummary booking={booking} />
                    <Link className="admin-link" to={'/admin/bookings/' + encodeURIComponent(booking.code)}>
                      Chi tiết booking
                    </Link>
                  </li>
                ))}
              </ul>
              <Link className="admin-link" to="/admin/bookings">
                Xem danh sách booking
              </Link>
            </AsyncState>
          </section>
        </div>
      </div>
    </>
  );
}
