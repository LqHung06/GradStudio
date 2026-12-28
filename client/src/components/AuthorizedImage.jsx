import { useEffect, useRef, useState } from 'react';
import { fetchAuthorizedBlob } from '../api/client.js';

/**
 * Loads a protected `/api/...` image using Bearer authentication (`fetchAuthorizedBlob`),
 * turns it into a Blob URL, and revokes the Blob URL cleanly on src change or unmount.
 */
export function AuthorizedImage({ src, alt = '', className = '', loading, fallback = null }) {
  const containerRef = useRef(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [status, setStatus] = useState(() => (src ? 'loading' : 'error'));
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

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
    let started = false;
    let observer = null;
    let objectUrl = null;
    const controller = new AbortController();

    setImageUrl(null);
    setStatus(loading === 'lazy' ? 'waiting' : 'loading');
    setErrorMessage('');

    const startLoading = () => {
      if (!active || started) return;
      started = true;
      observer?.disconnect();
      setStatus('loading');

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
    };

    if (loading === 'lazy' && typeof IntersectionObserver === 'function' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) startLoading();
        },
        { rootMargin: '200px' },
      );
      observer.observe(containerRef.current);
    } else {
      startLoading();
    }

    return () => {
      active = false;
      observer?.disconnect();
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src, loading, attempt]);

  let content;
  if (status === 'loaded' && imageUrl) {
    content = (
      <img
        src={imageUrl}
        alt={alt}
        className={className || undefined}
        loading={loading}
        onError={() => {
          setErrorMessage('Không thể hiển thị ảnh.');
          setStatus('error');
        }}
      />
    );
  } else if (status === 'error') {
    content =
      fallback !== null ? (
        fallback
      ) : (
        <div
          className={`authorized-image-state authorized-image-error ${className}`.trim()}
          role="group"
          aria-label={alt || 'Ảnh xem trước'}
        >
          <span>{errorMessage || 'Không thể tải ảnh'}</span>
          {src && (
            <button
              type="button"
              className="image-retry"
              onClick={() => {
                containerRef.current.focus({ preventScroll: true });
                setAttempt((value) => value + 1);
              }}
            >
              Thử lại
            </button>
          )}
        </div>
      );
  } else {
    content = (
      <div
        className={`authorized-image-state authorized-image-loading ${className}`.trim()}
        role="status"
        aria-label={alt ? `Đang ${status === 'waiting' ? 'chờ tải' : 'tải'} ${alt}` : 'Đang tải ảnh'}
      >
        <span>{status === 'waiting' ? 'Đang chờ tải ảnh…' : 'Đang tải ảnh…'}</span>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="authorized-image" tabIndex={-1}>
      {content}
    </div>
  );
}
