import { useCallback, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, ApiError } from '../../api/client.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { PhotoViewer, ExpandPhoto } from '../../components/PhotoViewer.jsx';
import { AuthorizedImage } from '../../components/AuthorizedImage.jsx';
import { Layout } from '../../components/Layout.jsx';
import { Money } from '../../components/Money.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { BOOKING_STATUS, PAYMENT_STATUS, formatDateTime, formatMoney } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { redirectToPaymentGateway, resumeActivePaymentFromServer, useResetOnPageShow } from './paymentRedirect.js';
import '../../styles/customer-pages.css';

export function BookingGalleryPage() {
  const { code } = useParams();
  return <BookingGalleryContent key={code || ''} code={code || ''} />;
}

function BookingGalleryContent({ code }) {
  const bookingReq = useFetch(code ? `/api/bookings/${encodeURIComponent(code)}` : null);
  const photosReq = useFetch(code ? `/api/bookings/${encodeURIComponent(code)}/photos` : null);

  const booking = bookingReq.data?.booking || null;
  const [previewIndex, setPreviewIndex] = useState(null);
  const photos = Array.isArray(photosReq.data?.photos) ? photosReq.data.photos : [];
  const limit = photosReq.data?.limit ?? booking?.selection?.limit ?? booking?.package?.editedPhotos ?? 30;
  const savedIds = Array.isArray(photosReq.data?.selectedIds) ? photosReq.data.selectedIds : [];
  const isNotFound = bookingReq.error?.status === 404 || photosReq.error?.status === 404;

  // Only keep local edits. The first render with photos already has the saved selection.
  const [draftIds, setDraftIds] = useState(null);
  const selectedIds = draftIds ?? savedIds;
  const [onlySelected, setOnlySelected] = useState(false);
  const filterButton = useRef(null);
  const visiblePhotos = onlySelected ? photos.filter((photo) => selectedIds.includes(photo.id)) : photos;
  const [limitNotice, setLimitNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(null);

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(null);

  const [receiving, setReceiving] = useState(false);
  const [receiveError, setReceiveError] = useState(null);
  const [receiveSuccess, setReceiveSuccess] = useState(null);

  const savingRef = useRef(false);
  const payingRef = useRef(false);
  const receivingRef = useRef(false);

  const canHaveActiveRemaining = Boolean(
    booking && booking.status === 'booked' && booking.paymentStatus === 'deposit_paid',
  );
  const activeRemainingReq = useFetch(
    canHaveActiveRemaining && booking?.code
      ? `/api/bookings/${encodeURIComponent(booking.code)}/payments?kind=remaining`
      : null,
  );
  const activeRemaining = activeRemainingReq.data?.activePayment || null;
  const activeRemainingRedirectUrl = activeRemainingReq.data?.redirectUrl || null;
  const reloadActiveRemaining = activeRemainingReq.reload;

  const resetPaying = useCallback(() => {
    payingRef.current = false;
    setPaying(false);
    if (canHaveActiveRemaining) {
      reloadActiveRemaining();
    }
  }, [canHaveActiveRemaining, reloadActiveRemaining]);
  useResetOnPageShow(resetPaying);

  const paidButClashed = booking?.status === 'awaiting_deposit' && booking?.paymentStatus === 'deposit_paid';

  let selectionLockReason = '';
  if (booking) {
    if (booking.status === 'cancelled') {
      selectionLockReason = 'Booking đã hủy — danh sách ảnh chỉ hiển thị để xem lịch sử.';
    } else if (booking.status === 'completed') {
      selectionLockReason = 'Booking đã hoàn thành — danh sách ảnh đã khóa.';
    } else if (booking.paymentStatus === 'paid_in_full') {
      selectionLockReason = 'Đã thanh toán 70%, danh sách ảnh đã khóa và không thể chỉnh sửa thêm.';
    } else if (paidButClashed) {
      selectionLockReason = 'Đã nhận cọc 30% nhưng khung giờ bị trùng nên lịch chưa được giữ. Chưa mở chọn ảnh.';
    } else if (booking.status !== 'booked') {
      selectionLockReason = 'Booking đang Chờ cọc 30% nên chưa mở chọn ảnh.';
    }
  }

  const isSelectionLocked = !booking || Boolean(selectionLockReason);

  const savedSet = new Set(savedIds);
  const hasUnsavedChanges = selectedIds.length !== savedIds.length || selectedIds.some((id) => !savedSet.has(id));

  function handleTogglePhoto(photoId) {
    if (isSelectionLocked || saving) return;
    setSaveError(null);
    setSaveSuccess(null);
    setLimitNotice(null);

    if (selectedIds.includes(photoId)) {
      if (onlySelected) filterButton.current?.focus({ preventScroll: true });
      setDraftIds(selectedIds.filter((id) => id !== photoId));
    } else if (selectedIds.length >= limit) {
      setLimitNotice(`Gói cho phép tối đa ${limit} ảnh.`);
    } else {
      setDraftIds([...selectedIds, photoId]);
    }
  }

  async function handleSaveSelection(event) {
    event.preventDefault();
    if (isSelectionLocked || savingRef.current) return;
    setLimitNotice(null);
    setSaveError(null);
    setSaveSuccess(null);

    if (selectedIds.length === 0) {
      setSaveError('Vui lòng chọn ít nhất 1 ảnh trước khi lưu.');
      return;
    }
    if (selectedIds.length > limit) {
      setSaveError(`Gói cho phép tối đa ${limit} ảnh.`);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(code)}/selection`, {
        method: 'PUT',
        body: { photoIds: selectedIds },
      });
      setDraftIds(null);
      photosReq.setData((prev) => (prev ? { ...prev, selectedIds: res.selectedIds, limit: res.limit } : prev));
      bookingReq.setData((prev) =>
        prev?.booking
          ? {
              booking: {
                ...prev.booking,
                selection: {
                  limit: res.limit,
                  selectedCount: res.selectedIds.length,
                },
              },
            }
          : prev,
      );
      setSaveSuccess(`Đã lưu lựa chọn ${res.selectedIds.length}/${res.limit} ảnh.`);
    } catch (err) {
      if (err instanceof ApiError && err.fields?.photoIds) {
        setSaveError(err.fields.photoIds);
      } else {
        setSaveError(err?.message || 'Không thể lưu lựa chọn ảnh, vui lòng thử lại.');
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function handleResumeRemaining() {
    if (!booking || payingRef.current) return;
    payingRef.current = true;
    setPaying(true);
    setPayError(null);
    try {
      const res = await resumeActivePaymentFromServer({
        fetchLatest: () => apiFetch(`/api/bookings/${encodeURIComponent(booking.code)}/payments?kind=remaining`),
        hasActiveUrl: (data) => Boolean(data?.activePayment && data?.redirectUrl),
      });
      if (!res.redirected) {
        activeRemainingReq.setData(res.data || { activePayment: null, redirectUrl: null });
        bookingReq.reload();
        setPayError(
          'Giao dịch 70% chờ trước đó đã hết hạn hoặc không còn hiệu lực. Bạn có thể bấm để tạo giao dịch mới.',
        );
        payingRef.current = false;
        setPaying(false);
      }
    } catch (err) {
      setPayError(err?.message || 'Không thể tiếp tục thanh toán 70%, vui lòng thử lại.');
      payingRef.current = false;
      setPaying(false);
    }
  }

  async function handlePayRemaining() {
    if (!booking || payingRef.current) return;
    payingRef.current = true;
    setPaying(true);
    setPayError(null);
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(booking.code)}/payments`, {
        method: 'POST',
        body: { kind: 'remaining' },
      });
      redirectToPaymentGateway(res.redirectUrl);
    } catch (err) {
      setPayError(err?.message || 'Không thể tạo giao dịch thanh toán 70%, vui lòng thử lại.');
      if (err?.status === 409) {
        bookingReq.reload();
        activeRemainingReq.reload();
      }
      payingRef.current = false;
      setPaying(false);
    }
  }

  async function handleReceivePhotos() {
    if (!booking || receivingRef.current) return;
    receivingRef.current = true;
    setReceiving(true);
    setReceiveError(null);
    setReceiveSuccess(null);
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(booking.code)}/receive`, {
        method: 'POST',
      });
      bookingReq.setData({ booking: res.booking });
      setReceiveSuccess('Đã xác nhận nhận ảnh hoàn chỉnh. Booking đã chuyển sang Hoàn thành.');
    } catch (err) {
      setReceiveError(err?.message || 'Không thể xác nhận nhận ảnh, vui lòng thử lại.');
    } finally {
      receivingRef.current = false;
      setReceiving(false);
    }
  }

  const savedCount = photosReq.data ? savedIds.length : (booking?.selection?.selectedCount ?? 0);
  const selectedCount = photosReq.data ? selectedIds.length : savedCount;

  const apiRemainingBlockedReason = bookingReq.data?.customerActions?.remainingBlockedReason || '';

  let payRemainingReason = '';
  if (booking) {
    if (booking.status === 'cancelled') {
      payRemainingReason = 'Booking đã bị hủy nên không thể thanh toán phần còn lại.';
    } else if (paidButClashed) {
      payRemainingReason = 'Lịch chưa được giữ do trùng giờ. Vui lòng nhắn studio trong chat để xử lý.';
    } else if (booking.status !== 'booked') {
      payRemainingReason = 'Booking cần ở trạng thái Đã đặt lịch trước khi thanh toán phần còn lại.';
    } else if (apiRemainingBlockedReason) {
      payRemainingReason = apiRemainingBlockedReason;
    } else if (savedCount === 0) {
      payRemainingReason = 'Lưu lựa chọn ảnh trước khi thanh toán phần còn lại.';
    } else if (hasUnsavedChanges) {
      payRemainingReason = 'Hãy bấm Lưu lựa chọn để cập nhật thay đổi trước khi thanh toán 70%.';
    }
  }

  let receiveReason = '';
  if (booking && booking.status !== 'completed') {
    if (booking.status === 'cancelled') {
      receiveReason = 'Booking đã bị hủy nên không thể xác nhận nhận ảnh.';
    } else if (booking.status !== 'booked') {
      receiveReason = 'Booking chưa ở trạng thái Đã đặt lịch.';
    } else if (booking.paymentStatus !== 'paid_in_full') {
      receiveReason = 'Cần thanh toán đủ 70% còn lại trước khi nhận ảnh.';
    } else if (!booking.finalLink) {
      receiveReason = 'Studio chưa gửi link ảnh hoàn chỉnh.';
    }
  }

  return (
    <Layout mainClassName="section-shell page-main role-desk customer-desk">
      <nav className="breadcrumb-nav" aria-label="Đường dẫn">
        <Link className="text-link" to={`/my-bookings/${encodeURIComponent(code)}`}>
          ← Quay lại chi tiết booking {code}
        </Link>
      </nav>

      {isNotFound ? (
        <section className="not-found-shell" aria-labelledby="gallery-missing-heading">
          <h1 id="gallery-missing-heading">
            Chọn ảnh để chỉnh · <span className="record-code">{code}</span>
          </h1>
          <p>
            Chưa có lịch chụp {code} hoặc lịch này không thuộc tài khoản của bạn. Gallery ảnh sẽ có sau khi studio tạo
            booking và đăng ảnh xem trước.
          </p>
          <div className="catalog-card-actions">
            <Link className="button button-dark" to="/my-bookings">
              Về Lịch chụp của tôi
            </Link>
            <Link className="button button-outline" to="/chat">
              Chat với studio
            </Link>
          </div>
        </section>
      ) : (
        <article className="package-detail-card" aria-labelledby="gallery-heading">
          <header className="package-detail-header">
            <p className="section-eyebrow">Gallery khách hàng</p>
            <h1 id="gallery-heading">
              Chọn ảnh để chỉnh · <span className="record-code">{code}</span>
            </h1>
            {booking && (
              <div className="booking-badge-row">
                <StatusBadge map={BOOKING_STATUS} status={booking.status} />
                <StatusBadge map={PAYMENT_STATUS} status={booking.paymentStatus} />
              </div>
            )}
          </header>

          <AsyncState
            loading={bookingReq.loading && !booking}
            error={bookingReq.error}
            onRetry={() => {
              bookingReq.reload();
              photosReq.reload();
            }}
            isEmpty={!booking}
            emptyMessage="Không có thông tin booking."
          >
            {booking && (
              <>
                <section aria-labelledby="gallery-selection-heading">
                  <h2 id="gallery-selection-heading">Ảnh xem trước</h2>

                  <div className="gallery-toolbar">
                    <p className="gallery-counter" aria-live="polite" aria-atomic="true">
                      Đã chọn{' '}
                      <strong>
                        {selectedCount}/{limit}
                      </strong>{' '}
                      ảnh
                      {savedCount > 0 ? ` (đã lưu ${savedCount} ảnh)` : ''}
                      {hasUnsavedChanges &&
                        !isSelectionLocked &&
                        (selectedIds.length ? ' · Chưa lưu' : ' · Chọn ít nhất 1 ảnh để lưu')}
                    </p>
                    {photos.length > 0 && (
                      <button
                        type="button"
                        className="selection-filter"
                        ref={filterButton}
                        aria-pressed={onlySelected}
                        onClick={() => setOnlySelected(!onlySelected)}
                      >
                        Chỉ ảnh đã chọn
                      </button>
                    )}
                    {!isSelectionLocked && photos.length > 0 && !photosReq.loading && !photosReq.error && (
                      <button
                        type="submit"
                        form="photo-selection"
                        className="button button-dark save-picks"
                        disabled={saving || !hasUnsavedChanges || !selectedIds.length}
                        aria-label="Lưu lựa chọn"
                      >
                        {saving ? 'Đang lưu…' : 'Lưu lựa chọn'}
                      </button>
                    )}
                    {saveError && (
                      <p className="form-alert" role="alert">
                        {saveError}
                      </p>
                    )}

                    {saveSuccess && (
                      <p className="form-success-note" role="status">
                        {saveSuccess}
                      </p>
                    )}

                    {limitNotice && (
                      <p className="form-alert" role="alert">
                        {limitNotice}
                      </p>
                    )}
                  </div>

                  {paidButClashed && (
                    <div className="payment-warning-box" role="alert">
                      <p>
                        <strong>
                          Đã nhận cọc 30% (<Money amount={booking.deposit} />) nhưng khung giờ bị trùng nên lịch chưa
                          được giữ.
                        </strong>
                      </p>
                      <p>
                        Bạn không cần đặt cọc lại — studio sẽ dời lịch trực tiếp trên booking này sang khung giờ trống
                        khác hoặc hỗ trợ tạo yêu cầu tư vấn mới qua chat.
                      </p>
                      <Link className="button button-dark" to="/chat">
                        Nhắn studio trong chat
                      </Link>
                    </div>
                  )}

                  {selectionLockReason && !paidButClashed && (
                    <p
                      id="selection-lock-reason"
                      className={
                        booking.status === 'cancelled'
                          ? 'booking-muted-note'
                          : booking.paymentStatus === 'paid_in_full' || booking.status === 'completed'
                            ? 'chat-hold-notice'
                            : 'booking-warning-note'
                      }
                    >
                      {selectionLockReason}
                    </p>
                  )}

                  <AsyncState
                    loading={photosReq.loading}
                    error={photosReq.error}
                    onRetry={photosReq.reload}
                    isEmpty={photos.length === 0}
                    emptyMessage="Studio chưa đăng ảnh xem trước. Ảnh sẽ có sau buổi chụp."
                  >
                    <form id="photo-selection" onSubmit={handleSaveSelection} noValidate>
                      <fieldset className="gallery-fieldset">
                        <legend>
                          {isSelectionLocked ? 'Chỉ xem' : 'Chọn tối đa ' + limit + ' ảnh'} ·{' '}
                          {booking.package?.name || 'Gói đã đặt'}
                        </legend>
                        {onlySelected && !visiblePhotos.length && (
                          <p role="status">Chưa có ảnh nào được chọn. Tắt bộ lọc để xem tất cả ảnh.</p>
                        )}
                        <div className="gallery-photo-grid">
                          {visiblePhotos.map((photo, index) => {
                            const checked = selectedIds.includes(photo.id);
                            const disabled = isSelectionLocked || saving;
                            return (
                              <div key={photo.id} className={`gallery-photo-card${checked ? ' is-selected' : ''}`}>
                                <AuthorizedImage src={photo.url} alt={photo.alt} loading="lazy" />

                                <label className="gallery-photo-meta">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={disabled}
                                    onChange={() => handleTogglePhoto(photo.id)}
                                  />
                                  <span>
                                    <strong>{photo.id}</strong>
                                    <span className="sr-only">{checked ? ' · Đã chọn' : ' · Chưa chọn'}</span>
                                  </span>
                                </label>
                                <ExpandPhoto id={photo.id} onClick={() => setPreviewIndex(index)} />
                              </div>
                            );
                          })}
                        </div>
                      </fieldset>
                    </form>
                    {previewIndex !== null && visiblePhotos[previewIndex] && (
                      <PhotoViewer
                        photos={visiblePhotos}
                        initialIndex={previewIndex}
                        dismiss={() => setPreviewIndex(null)}
                      />
                    )}
                  </AsyncState>
                </section>

                <section aria-labelledby="gallery-remaining-heading">
                  <h2 id="gallery-remaining-heading">Thanh toán 70% còn lại</h2>
                  {booking.paymentStatus === 'paid_in_full' ? (
                    <p className="form-success-note">
                      Đã thanh toán đủ 100% (<Money amount={booking.price} />) cho booking {booking.code}.
                      {booking.status === 'cancelled'
                        ? ' Booking hiện đã hủy; khoản tiền đã thu vẫn được giữ trong lịch sử.'
                        : ''}
                    </p>
                  ) : (
                    <div className="payment-action-box">
                      <p>
                        Số tiền 70% còn lại: <Money amount={booking.remaining} />.
                      </p>
                      {payRemainingReason && (
                        <p id="pay-remaining-reason" className="booking-muted-note">
                          {payRemainingReason}
                        </p>
                      )}
                      {payError && (
                        <p className="form-alert" role="alert">
                          {payError}
                        </p>
                      )}
                      {activeRemaining ? (
                        <>
                          <p className="booking-muted-note">
                            Bạn đang có giao dịch <strong>{activeRemaining.id}</strong> chờ thanh toán 70% đến{' '}
                            <time dateTime={activeRemaining.expiresAt}>
                              {formatDateTime(activeRemaining.expiresAt)}
                            </time>
                            .
                          </p>
                          <div className="catalog-card-actions">
                            {activeRemainingRedirectUrl && (
                              <button
                                type="button"
                                className="button button-dark"
                                disabled={paying}
                                onClick={handleResumeRemaining}
                              >
                                {paying ? 'Đang chuyển tới cổng thanh toán…' : 'Tiếp tục thanh toán'}
                              </button>
                            )}
                            <Link
                              className="button button-outline"
                              to={`/payments/${encodeURIComponent(activeRemaining.id)}/result`}
                            >
                              Xem trạng thái giao dịch
                            </Link>
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="button button-dark"
                          disabled={Boolean(payRemainingReason) || paying}
                          aria-describedby={payRemainingReason ? 'pay-remaining-reason' : undefined}
                          onClick={handlePayRemaining}
                        >
                          {paying
                            ? 'Đang chuyển tới cổng thanh toán…'
                            : `Thanh toán 70% còn lại (${formatMoney(booking.remaining)})`}
                        </button>
                      )}
                    </div>
                  )}
                </section>

                <section aria-labelledby="gallery-receive-heading">
                  <h2 id="gallery-receive-heading">Nhận ảnh hoàn chỉnh</h2>
                  {booking.finalLink && (
                    <p>
                      Link ảnh hoàn chỉnh từ studio:{' '}
                      <a className="text-link" href={booking.finalLink} target="_blank" rel="noreferrer">
                        {booking.finalLink}
                      </a>
                    </p>
                  )}

                  {booking.status === 'completed' ? (
                    <p className="form-success-note" role="status">
                      {receiveSuccess ||
                        'Bạn đã xác nhận nhận ảnh hoàn chỉnh. Booking và cuộc trò chuyện đã chuyển sang Hoàn thành.'}
                    </p>
                  ) : (
                    <div className="payment-action-box">
                      {receiveReason && (
                        <p id="receive-reason" className="booking-muted-note">
                          {receiveReason}
                        </p>
                      )}
                      {receiveError && (
                        <p className="form-alert" role="alert">
                          {receiveError}
                        </p>
                      )}
                      <button
                        type="button"
                        className="button button-dark"
                        disabled={Boolean(receiveReason) || receiving}
                        aria-describedby={receiveReason ? 'receive-reason' : undefined}
                        onClick={handleReceivePhotos}
                      >
                        {receiving ? 'Đang xác nhận…' : 'Nhận ảnh'}
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
          </AsyncState>
        </article>
      )}
    </Layout>
  );
}
