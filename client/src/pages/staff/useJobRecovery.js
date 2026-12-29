import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../api/client.js';

function restore(key) {
  try {
    const kind = sessionStorage.getItem(key);
    if (kind === 'upload' || kind === 'status') return { kind, phase: 'unknown', restored: true };
  } catch {
    // Writes will be refused if a marker cannot be saved before dispatch.
  }
  return null;
}

function validPhoto(photo, code) {
  // Express protects previews by booking. The PA3 mock serves local SVG samples.
  return (
    photo?.bookingCode === code &&
    typeof photo.id === 'string' &&
    photo.id.length > 0 &&
    (photo.url === `/api/bookings/${code}/previews/${photo.id}` || /^\/samples\/preview-\d+\.svg$/.test(photo.url))
  );
}

function validJob(row, job) {
  return (
    row?.id === job.id &&
    row.bookingCode === job.bookingCode &&
    row.kind === job.kind &&
    row.staff?.id === job.staff.id &&
    ['todo', 'in_progress', 'done'].includes(row.status) &&
    typeof row.note === 'string' &&
    Number.isSafeInteger(row.previewCount) &&
    row.previewCount >= 0
  );
}

// One operation at a time: both forms update the same job snapshot.
export function useJobRecovery(key, job, onRead) {
  const [pending, setPending] = useState(() => restore(key));
  const request = useRef(null);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [],
  );

  function finish() {
    try {
      sessionStorage.removeItem(key);
    } catch {
      // A stale marker only prompts for another read on reopening this job.
    }
    setPending(null);
  }

  async function recheck() {
    if (!pending || request.current) return;
    await verify(pending);
  }

  async function verify(attempt) {
    const { kind, restored } = attempt;
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 10000);
    let resolved = false;
    setPending({ kind, restored, phase: 'checking' });
    try {
      const read = (path) => apiFetch(path, { signal: controller.signal });
      const bookingPath = '/api/bookings/' + encodeURIComponent(job.bookingCode);
      const [detail, booking, gallery] = await Promise.all([
        read('/api/jobs/' + encodeURIComponent(job.id)),
        read(bookingPath),
        kind === 'upload' ? read(bookingPath + '/photos') : null,
      ]);
      const current = detail?.job;
      const validGallery =
        kind !== 'upload' ||
        (gallery?.bookingCode === job.bookingCode &&
          Array.isArray(gallery.photos) &&
          gallery.photos.length === current?.previewCount &&
          gallery.photos.every((photo) => validPhoto(photo, job.bookingCode)));
      if (validJob(current, job) && booking?.booking?.code === job.bookingCode && validGallery) {
        if (!request.current) return;
        if (onRead(detail, booking, gallery, restored)) finish();
        else setPending({ kind, restored, phase: 'review' });
        resolved = true;
        return;
      }
    } catch {
      // An incomplete read cannot identify a lost write. Retry only the GETs.
    } finally {
      clearTimeout(timer);
      controller.abort();
      if (request.current && !resolved) setPending({ kind, restored, phase: 'unknown' });
      request.current = null;
    }
  }

  async function write(kind, send) {
    if (pending || request.current) return;
    try {
      // Keep only the operation type through reloads. No notes or image bytes.
      sessionStorage.setItem(key, kind);
    } catch {
      throw new Error('Không thể lưu trạng thái gửi. Vui lòng cho phép lưu dữ liệu phiên rồi thử lại.');
    }
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const result = await send(controller.signal);
      if (!request.current) return;
      const complete =
        kind === 'status'
          ? validJob(result?.job, job)
          : validPhoto(result?.photo, job.bookingCode) &&
            Number.isSafeInteger(result.totalPhotos) &&
            result.totalPhotos > 0;
      if (complete) {
        finish();
        return result;
      }
    } catch (error) {
      if (!request.current) return;
      if (error.status >= 400 && error.status < 500 && error.status !== 408) {
        finish();
        throw error;
      }
    } finally {
      clearTimeout(timer);
      request.current = null;
    }
    await verify({ kind });
  }

  return { pending, write, recheck, finish };
}
