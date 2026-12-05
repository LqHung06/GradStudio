import { useEffect, useState } from 'react';
import { fetchAuthorizedBlob } from '../api/client.js';

/**
 * Loads a protected `/api/...` image using Bearer authentication (`fetchAuthorizedBlob`),
 * turns it into a Blob URL, and revokes the Blob URL cleanly on src change or unmount.
 */
export function AuthorizedImage({
  src,
  alt = '',
  className = '',
  loading,
  fallback = null,
}) {
  const [imageUrl, setImageUrl] = useState(null);
  const [status, setStatus] = useState(() => (src ? 'loading' : 'error'));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!src) {
      setImageUrl(null);
      setStatus('error');
      setErrorMessage('Không có đường dẫn ảnh.');
      return undefined;
    }

    if (!src.startsWith('/api/')) {
      setImageUrl(src);
      setStatus('loaded');
      setErrorMessage('');
      return undefined;
    }

    let active = true;
    let objectUrl = null;
    const controller = new AbortController();

    setImageUrl(null);
    setStatus('loading');
    setErrorMessage('');

    fetchAuthorizedBlob(src, { signal: controller.signal })
      .then((blob) => {
        const nextUrl = URL.createObjectURL(blob);
        if (!active) {
          URL.revokeObjectURL(nextUrl);
          return;
        }
        objectUrl = nextUrl;
        setImageUrl(nextUrl);
        setStatus('loaded');
      })
      .catch((err) => {
        if (!active || controller.signal.aborted || err?.name === 'AbortError') return;
        setStatus('error');
        setErrorMessage(err?.message || 'Không thể tải ảnh xem trước.');
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  if (status === 'loaded' && imageUrl) {
    return <img src={imageUrl} alt={alt} className={className || undefined} loading={loading} />;
  }

  if (status === 'error') {
    if (fallback !== null) return fallback;
    return (
      <div
        className={`authorized-image-state authorized-image-error ${className}`.trim()}
        role="img"
        aria-label={alt || errorMessage}
      >
        <span>{errorMessage || 'Không thể tải ảnh'}</span>
      </div>
    );
  }

  return (
    <div
      className={`authorized-image-state authorized-image-loading ${className}`.trim()}
      role="status"
      aria-label={alt ? `Đang tải ${alt}` : 'Đang tải ảnh'}
    >
      <span>Đang tải ảnh…</span>
    </div>
  );
}
