import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/AuthContext.jsx';
import { hasBookingLockFields, useJobRecovery } from './useJobRecovery.js';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ApiError } from '../../api/client.js';
import { updateJob, uploadBookingPreview } from '../../api/jobs.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { PhotoViewer, ExpandPhoto } from '../../components/PhotoViewer.jsx';
import { AuthorizedImage } from '../../components/AuthorizedImage.jsx';
import { FormField } from '../../components/FormField.jsx';
import { Layout } from '../../components/Layout.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import {
  BOOKING_STATUS,
  formatDate,
  formatDateTime,
  getStatusLabel,
  JOB_KIND,
  JOB_STATUS,
  PAYMENT_STATUS,
} from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import '../../styles/staff-jobs.css';

const ALLOWED_JOB_STATUSES = ['todo', 'in_progress', 'done'];
const MAX_PREVIEW_BYTES = 5 * 1024 * 1024; // 5 MiB = 5,242,880 bytes
const ALLOWED_PREVIEW_TYPES = ['image/jpeg', 'image/png'];
const INITIAL_STATUS_FORM = { status: 'todo', note: '' };
const INITIAL_UPLOAD_FORM = { file: null };

function validateJobStatus(values) {
  const errors = {};
  if (!ALLOWED_JOB_STATUSES.includes(values.status)) {
    errors.status = 'Vui lòng chọn trạng thái hợp lệ';
  }
  if (typeof values.note === 'string' && values.note.length > 500) {
    errors.note = 'Ghi chú tối đa 500 ký tự';
  }
  return errors;
}

function validatePreviewUpload(values) {
  const errors = {};
  const file = values.file;
  if (!file) {
    errors.file = 'Vui lòng chọn ảnh';
  } else if (!ALLOWED_PREVIEW_TYPES.includes(file.type)) {
    errors.file = 'Chỉ nhận ảnh JPEG hoặc PNG';
  } else if (file.size > MAX_PREVIEW_BYTES) {
    errors.file = 'Ảnh tối đa 5 MiB';
  }
  return errors;
}

function getJobStatusLockReason(job, booking) {
  if (!job || !booking) return '';
  if (booking.status === 'cancelled') {
    return `Form cập nhật đã khóa vì booking ${job.bookingCode} đang ở trạng thái Đã hủy.`;
  }
  if (job.kind === 'makeup' || job.kind === 'shoot') {
    if (booking.paymentStatus === 'paid_in_full' || booking.status === 'completed') {
      return 'Khách đã thanh toán đủ 70%, không thể cập nhật việc makeup/chụp ảnh.';
    }
    return '';
  }
  if (job.kind === 'edit') {
    if (booking.finalLink || booking.status === 'completed') {
      return 'Booking đã gắn link ảnh hoàn chỉnh, không thể cập nhật việc chỉnh ảnh.';
    }
    if (booking.paymentStatus !== 'paid_in_full' || !(booking.selection?.selectedCount > 0)) {
      return 'Chỉ được cập nhật việc chỉnh ảnh sau khi khách đã lưu danh sách ảnh và thanh toán đủ 70%.';
    }
  }
  return '';
}

export function StaffJobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const pendingKey = JSON.stringify(['gradstudio.staffJob', user.id, id]);
  return <JobDetail key={pendingKey} id={id} pendingKey={pendingKey} />;
}

function JobDetail({ id, pendingKey }) {
  const status = useLocation().state?.status;
  const listPath = ALLOWED_JOB_STATUSES.includes(status) ? '/staff/jobs?status=' + status : '/staff/jobs';
  const jobPath = id ? `/api/jobs/${encodeURIComponent(id)}` : null;
  const {
    data: jobData,
    error: jobError,
    loading: jobLoading,
    reload: reloadJob,
    setData: setJobData,
  } = useFetch(jobPath);

  const job = jobData?.job || null;
  const canUploadPreviews = Boolean(job && (job.kind === 'shoot' || job.kind === 'edit'));

  const bookingPath = job ? `/api/bookings/${encodeURIComponent(job.bookingCode)}` : null;
  const {
    data: bookingData,
    error: bookingError,
    loading: bookingLoading,
    reload: reloadBooking,
    setData: setBookingData,
  } = useFetch(bookingPath);

  const photosPath = canUploadPreviews ? `/api/bookings/${encodeURIComponent(job.bookingCode)}/photos` : null;
  const {
    data: photosData,
    error: photosError,
    loading: photosLoading,
    reload: reloadPhotos,
    setData: setPhotosData,
  } = useFetch(photosPath);

  const booking = hasBookingLockFields(bookingData?.booking, job) ? bookingData.booking : null;
  const incompleteBooking = bookingPath && !bookingLoading && !booking && !bookingError;
  const isCancelled = booking?.status === 'cancelled';
  const statusLockReason = getJobStatusLockReason(job, booking);
  const isStatusLocked = Boolean(statusLockReason);
  const [previewIndex, setPreviewIndex] = useState(null);
  const photos = photosData?.photos || [];

  const [statusMessage, setStatusMessage] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [statusDrift, setStatusDrift] = useState(false);
  const syncedJobIdRef = useRef(null);
  const fileInputRef = useRef(null);

  const { pending, write, recheck, finish } = useJobRecovery(
    pendingKey,
    job,
    (detail, currentBooking, gallery, restored) => {
      const current = detail.job;
      const prevStatus = job?.status;
      const prevNote = job?.note || '';
      const nextNote = current.note || '';
      const { status, note } = statusForm.values;
      setJobData(detail);
      setBookingData(currentBooking);
      if (gallery) {
        setPreviewIndex(null);
        setPhotosData(gallery);
        // PATCH sends both fields. Keep only the fields edited in this tab.
        const merged = {
          status: status === prevStatus ? current.status : status,
          note: note === prevNote ? nextNote : note,
        };
        const serverChanged = current.status !== prevStatus || nextNote !== prevNote;
        const hasDraft = merged.status !== current.status || merged.note !== nextNote;
        if (serverChanged) {
          if (hasDraft) statusForm.setValues(merged);
          else statusForm.reset(merged);
          setStatusMessage('');
        }
        setStatusDrift((previous) => hasDraft && (serverChanged || previous));
        // Another person can add photos. A higher count is not proof of this upload.
        return false;
      }
      if (restored) {
        statusForm.reset({ status: current.status, note: nextNote });
        setStatusDrift(false);
        return false;
      }
      if (current.status !== status || nextNote !== note) return false;
      setStatusDrift(false);
      setStatusMessage('Đã xác minh trạng thái và ghi chú trên máy chủ.');
      return true;
    },
  );

  const statusForm = useForm({
    initial: INITIAL_STATUS_FORM,
    validate: validateJobStatus,
    onSubmit: async (values) => {
      if (!job || statusDisabled) return;
      setStatusMessage('');
      try {
        const result = await write('status', (signal) => updateJob(job.id, values, signal));
        if (!result) return;
        setJobData({ job: result.job });
        statusForm.setValues({
          status: result.job.status,
          note: result.job.note || '',
        });
        setStatusDrift(false);
        setStatusMessage('Đã cập nhật công việc');
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          reloadBooking();
          reloadJob();
          if (err.details?.retryAt) {
            const retryLabel = formatDateTime(err.details.retryAt);
            throw new ApiError({
              ...err,
              message: `${err.message} Có thể thử lại sau ${retryLabel}.`,
            });
          }
        }
        throw err;
      }
    },
  });

  const uploadForm = useForm({
    initial: INITIAL_UPLOAD_FORM,
    validate: validatePreviewUpload,
    onSubmit: async (values, { reset }) => {
      if (!job || uploadDisabled) return;
      setUploadMessage('');
      try {
        const result = await write('upload', (signal) => uploadBookingPreview(job.bookingCode, values.file, signal));
        if (!result) return;
        setJobData((prev) => (prev?.job ? { job: { ...prev.job, previewCount: result.totalPhotos } } : prev));
        setUploadMessage(`Đã có ${result.totalPhotos} ảnh trong booking`);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        reset({ file: null });
        reloadPhotos();
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          reloadBooking();
          reloadJob();
        }
        throw err;
      }
    },
  });

  const waiting = jobLoading || bookingLoading || !booking || Boolean(jobError || bookingError);
  const busy = waiting || Boolean(pending) || statusForm.submitting || uploadForm.submitting;
  const statusDisabled = isStatusLocked || busy;
  const uploadDisabled = isCancelled || busy || photosLoading || Boolean(photosError);

  function acceptReview() {
    if (pending.kind === 'upload') {
      fileInputRef.current.value = '';
      uploadForm.reset({ file: null });
    }
    finish();
  }

  function applyServerStatus() {
    if (!job) return;
    statusForm.reset({ status: job.status, note: job.note || '' });
    setStatusDrift(false);
    setStatusMessage('');
  }

  const showStatusDrift =
    statusDrift &&
    pending?.kind !== 'status' &&
    Boolean(job) &&
    (statusForm.values.status !== job.status || statusForm.values.note !== (job.note || ''));

  const { reset: resetStatusForm } = statusForm;
  const { reset: resetUploadForm } = uploadForm;

  useEffect(() => {
    if (job && syncedJobIdRef.current !== job.id) {
      syncedJobIdRef.current = job.id;
      resetStatusForm({ status: job.status, note: job.note || '' });
      resetUploadForm({ file: null });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setStatusDrift(false);
      setStatusMessage('');
      setUploadMessage('');
    }
  }, [job, resetStatusForm, resetUploadForm]);

  const handleStatusChange = (event) => {
    setStatusMessage('');
    if (statusDrift && job) {
      const target = event.target;
      const name = target.name || target.id;
      const nextStatus = name === 'status' ? target.value : statusForm.values.status;
      const nextNote = name === 'note' ? target.value : statusForm.values.note;
      if (nextStatus === job.status && nextNote === (job.note || '')) {
        setStatusDrift(false);
      }
    }
    statusForm.handleChange(event);
  };

  const handleFileChange = (event) => {
    setUploadMessage('');
    uploadForm.handleChange(event);
  };

  if (!jobLoading && jobError?.status === 404) {
    return (
      <Layout mainClassName="section-shell page-main role-desk staff-desk">
        <section className="not-found-shell" aria-labelledby="job-not-found-heading">
          <h1 id="job-not-found-heading">Không tìm thấy công việc</h1>
          <p>Không tìm thấy việc này, hoặc việc không được giao cho bạn.</p>
          <Link className="button button-dark" to={listPath}>
            Quay lại Việc của tôi
          </Link>
        </section>
      </Layout>
    );
  }

  const hasCurrentJob = Boolean(job && job.id === id);

  if (!hasCurrentJob) {
    return (
      <Layout mainClassName="section-shell page-main role-desk staff-desk">
        <section className="staff-page" aria-labelledby="job-loading-heading">
          <Link className="staff-back-link" to={listPath}>
            ← Quay lại Việc của tôi
          </Link>
          <h1 id="job-loading-heading">Chi tiết công việc</h1>
          <AsyncState loading={jobLoading} error={jobError} onRetry={reloadJob} />
        </section>
      </Layout>
    );
  }

  const kindLabel = getStatusLabel(JOB_KIND, job.kind);
  const whenText = job.date
    ? `${formatDate(job.date)} · ${job.start}–${job.end}`
    : 'Không cố định giờ (chỉnh ảnh sau khi khách chọn ảnh)';
  const whereText = job.room ? job.room.name : job.kind === 'edit' ? 'Không dùng phòng studio' : 'Chưa xếp phòng';

  return (
    <Layout mainClassName="section-shell page-main role-desk staff-desk">
      <section className="staff-page" aria-labelledby="job-detail-heading">
        <header className="staff-page-header">
          <Link className="staff-back-link" to={listPath}>
            ← Quay lại Việc của tôi
          </Link>
          <h1 id="job-detail-heading">
            {kindLabel} · {job.bookingCode}
          </h1>
          <div className="staff-detail-badges">
            <StatusBadge map={JOB_STATUS} status={job.status} />
            {booking && <StatusBadge map={BOOKING_STATUS} status={booking.status} />}
            {booking && <StatusBadge map={PAYMENT_STATUS} status={booking.paymentStatus} />}
          </div>
        </header>

        {jobError && <AsyncState error={jobError} onRetry={reloadJob} />}

        {(bookingError || incompleteBooking) && (
          <div className="staff-inline-error" role="alert">
            <p>Không thể tải trạng thái booking: {bookingError?.message || 'Dữ liệu chưa đầy đủ.'}</p>
            <button type="button" className="button button-outline" onClick={reloadBooking}>
              Thử lại
            </button>
          </div>
        )}

        {isCancelled && (
          <div className="staff-cancelled-banner" role="alert">
            <strong>Booking Đã hủy</strong>
            <p>
              Booking {job.bookingCode} đã bị hủy. Lịch sử công việc được giữ lại để đối chiếu; các thao tác cập nhật
              trạng thái, ghi chú và đăng ảnh xem trước đã bị khóa.
            </p>
          </div>
        )}

        <section className="staff-panel" aria-labelledby="job-info-heading">
          <h2 id="job-info-heading">Thông tin công việc</h2>
          <dl className="staff-detail-grid">
            <div className="staff-detail-item">
              <dt>Khi nào</dt>
              <dd>{whenText}</dd>
            </div>
            <div className="staff-detail-item">
              <dt>Ở đâu</dt>
              <dd>{whereText}</dd>
            </div>
            <div className="staff-detail-item">
              <dt>Làm gì</dt>
              <dd>
                {kindLabel} — {job.packageName}
              </dd>
            </div>
            <div className="staff-detail-item">
              <dt>Với ai</dt>
              <dd>
                {job.customer?.name} (Mã booking: {job.bookingCode})
              </dd>
            </div>
            <div className="staff-detail-item">
              <dt>Trạng thái việc</dt>
              <dd>
                <StatusBadge map={JOB_STATUS} status={job.status} />
              </dd>
            </div>
            <div className="staff-detail-item">
              <dt>Trạng thái booking</dt>
              <dd>
                {booking ? (
                  <StatusBadge map={BOOKING_STATUS} status={booking.status} />
                ) : bookingLoading ? (
                  'Đang tải…'
                ) : (
                  'Chưa tải được'
                )}
              </dd>
            </div>
            <div className="staff-detail-item">
              <dt>Số ảnh xem trước</dt>
              <dd>{job.previewCount} ảnh</dd>
            </div>
          </dl>
        </section>

        <div className="staff-detail-layout">
          <section className="staff-panel" aria-labelledby="job-status-heading">
            <h2 id="job-status-heading">Cập nhật trạng thái</h2>

            <form onSubmit={statusForm.handleSubmit} noValidate>
              <FormField name="status" label="Trạng thái công việc" required error={statusForm.errors.status}>
                {(controlProps) => (
                  <select
                    {...controlProps}
                    value={statusForm.values.status}
                    onChange={handleStatusChange}
                    disabled={statusDisabled}
                  >
                    <option value="" disabled hidden>
                      Chọn trạng thái
                    </option>
                    <option value="todo">{JOB_STATUS.todo}</option>
                    <option value="in_progress">{JOB_STATUS.in_progress}</option>
                    <option value="done">{JOB_STATUS.done}</option>
                  </select>
                )}
              </FormField>

              <FormField
                name="note"
                label="Ghi chú"
                type="textarea"
                value={statusForm.values.note}
                error={statusForm.errors.note}
                onChange={handleStatusChange}
                hint="Tối đa 500 ký tự. Xóa trắng ô để bỏ ghi chú."
                inputProps={{
                  maxLength: 500,
                  rows: 3,
                  disabled: statusDisabled,
                }}
              />

              {isStatusLocked && (
                <p id="job-status-lock-reason" className="field-hint">
                  {statusLockReason}
                </p>
              )}

              {showStatusDrift && (
                <div role="alert" className="staff-inline-error staff-recovery">
                  <p>Dữ liệu công việc trên máy chủ đã thay đổi. Hãy đối chiếu với bản nháp trước khi lưu.</p>
                  <p className="staff-recovery-note">
                    Máy chủ đang lưu <strong>{getStatusLabel(JOB_STATUS, job.status)}</strong> ·{' '}
                    {job.note || 'Không có ghi chú'}
                  </p>
                  <div className="staff-form-actions">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={applyServerStatus}
                      disabled={statusDisabled}
                    >
                      Dùng dữ liệu máy chủ
                    </button>
                  </div>
                </div>
              )}

              {pending?.kind === 'status' && (
                <RecoveryNotice
                  pending={pending}
                  job={job}
                  onCheck={recheck}
                  onAccept={acceptReview}
                  waiting={waiting}
                />
              )}

              {statusForm.submitError && (
                <p className="form-alert" role="alert">
                  {statusForm.submitError}
                </p>
              )}

              {statusMessage && (
                <p className="form-success" role="status">
                  {statusMessage}
                </p>
              )}

              <div className="staff-form-actions">
                <button
                  type="submit"
                  className="button button-dark"
                  disabled={statusDisabled}
                  aria-describedby={isStatusLocked ? 'job-status-lock-reason' : undefined}
                >
                  {statusForm.submitting ? 'Đang lưu…' : 'Lưu cập nhật'}
                </button>
              </div>
            </form>
          </section>

          {canUploadPreviews && (
            <section className="staff-panel" aria-labelledby="job-previews-heading">
              <h2 id="job-previews-heading">Thêm ảnh xem trước</h2>

              <form onSubmit={uploadForm.handleSubmit} noValidate>
                <FormField
                  name="file"
                  label="Chọn ảnh xem trước"
                  required
                  error={uploadForm.errors.file}
                  hint="Chỉ nhận ảnh JPEG hoặc PNG, tối đa 5 MiB (5.242.880 byte)."
                >
                  {(controlProps) => (
                    <input
                      {...controlProps}
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handleFileChange}
                      disabled={uploadDisabled}
                    />
                  )}
                </FormField>

                {isCancelled && (
                  <p className="field-hint">
                    Không thể đăng thêm ảnh xem trước vì booking {job.bookingCode} đã bị hủy.
                  </p>
                )}

                {pending?.kind === 'upload' && (
                  <RecoveryNotice
                    pending={pending}
                    job={job}
                    onCheck={recheck}
                    onAccept={acceptReview}
                    waiting={waiting || photosLoading || Boolean(photosError)}
                  />
                )}

                {uploadForm.submitError && (
                  <p className="form-alert" role="alert">
                    {uploadForm.submitError}
                  </p>
                )}

                {uploadMessage && (
                  <p className="form-success" role="status">
                    {uploadMessage}
                  </p>
                )}

                <div className="staff-form-actions">
                  <button type="submit" className="button button-dark" disabled={uploadDisabled}>
                    {uploadForm.submitting ? 'Đang tải ảnh…' : 'Tải ảnh lên'}
                  </button>
                </div>
              </form>

              <h3>Thư viện ảnh xem trước ({photos.length})</h3>
              <AsyncState
                loading={photosLoading}
                error={photosError}
                onRetry={reloadPhotos}
                isEmpty={photos.length === 0}
                emptyMessage="Chưa có ảnh xem trước nào trong booking này."
              >
                <div className="staff-photo-grid">
                  {photos.map((photo, index) => (
                    <figure key={photo.id} className="staff-photo-card">
                      <AuthorizedImage src={photo.url} alt={photo.alt} loading="lazy" />
                      <figcaption>
                        <span>{photo.id}</span>
                        <ExpandPhoto id={photo.id} onClick={() => setPreviewIndex(index)} />
                      </figcaption>
                    </figure>
                  ))}
                </div>
                {previewIndex !== null && photos[previewIndex] && (
                  <PhotoViewer photos={photos} initialIndex={previewIndex} dismiss={() => setPreviewIndex(null)} />
                )}
              </AsyncState>
            </section>
          )}
        </div>
      </section>
    </Layout>
  );
}

function RecoveryNotice({ pending, job, onCheck, onAccept, waiting }) {
  if (pending.phase === 'checking') return <p role="status">Đang kiểm tra dữ liệu trên máy chủ…</p>;
  const upload = pending.kind === 'upload';
  const ready = pending.phase === 'review';
  return (
    <div role="alert" className="staff-inline-error staff-recovery">
      {upload ? (
        <p>
          Chưa xác nhận ảnh đã tải lên. Hãy đối chiếu mã và nội dung ảnh trong thư viện {job.bookingCode} trước khi chọn
          ảnh khác.
        </p>
      ) : ready ? (
        <>
          <p>
            {pending.restored
              ? 'Hãy đối chiếu lần lưu trước với dữ liệu hiện tại.'
              : 'Bản nháp khác dữ liệu trên máy chủ.'}
          </p>
          <p className="staff-recovery-note">
            Máy chủ đang lưu <strong>{getStatusLabel(JOB_STATUS, job.status)}</strong> ·{' '}
            {job.note || 'Không có ghi chú'}
          </p>
        </>
      ) : (
        <p>Chưa xác minh được lần lưu trước. Hãy kiểm tra lại khi có kết nối.</p>
      )}
      {!upload && !pending.restored && <p>Tải lại hoặc rời trang sẽ làm mất bản nháp chưa lưu.</p>}
      <div className="staff-form-actions">
        <button type="button" className="button button-outline" onClick={onCheck} disabled={waiting}>
          Kiểm tra lại
        </button>
        {ready && (
          <button type="button" className="button button-outline" onClick={onAccept} disabled={waiting}>
            {upload ? 'Đã đối chiếu, chọn ảnh mới' : pending.restored ? 'Đã đối chiếu' : 'Tiếp tục sửa bản nháp'}
          </button>
        )}
      </div>
    </div>
  );
}
