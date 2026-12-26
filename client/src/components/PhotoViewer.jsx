import { useEffect, useRef, useState } from 'react';
import { StudioIcon } from './StudioIcon.jsx';
import { AuthorizedImage } from './AuthorizedImage.jsx';
import { usePhotoSwipe } from '../hooks/usePhotoSwipe.js';

export function ExpandPhoto({ id, onClick }) {
  return (
    <button
      type="button"
      className="photo-expand"
      aria-haspopup="dialog"
      aria-label={'Xem lớn ảnh ' + id}
      onClick={onClick}
    >
      <StudioIcon name="expand" />
    </button>
  );
}

export function PhotoViewer({ photos, initialIndex, dismiss }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const photo = photos[index] || photos[0];
  function move(delta) {
    setIndex((i) => (i + delta + photos.length) % photos.length);
  }
  const swipe = usePhotoSwipe(move);

  useEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    return () => panel.close();
  }, []);

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  }

  return (
    <dialog
      className="portfolio-preview-panel"
      aria-labelledby="portfolio-preview-title"
      ref={dialog}
      onKeyDown={navigate}
      onClose={(event) => {
        if (!event.currentTarget.open) dismiss();
      }}
    >
      <header>
        <span>GradStudio</span>
        <button type="button" aria-label="Đóng ảnh" onClick={() => dialog.current.close()}>
          <StudioIcon name="close" />
        </button>
      </header>
      <div className="viewer-image" {...swipe}>
        {photo.url.startsWith('/api/') ? (
          <AuthorizedImage key={photo.url} src={photo.url} alt={photo.alt} />
        ) : (
          <img key={photo.id} src={photo.url} alt={photo.alt} />
        )}
      </div>
      <footer>
        <div aria-live="polite" aria-atomic="true">
          <span>
            {index + 1} / {photos.length}
          </span>
          <h3 id="portfolio-preview-title">{photo.title || photo.id}</h3>
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Ảnh trước" onClick={() => move(-1)}>
              <StudioIcon name="prev" />
            </button>
            <button type="button" aria-label="Ảnh sau" onClick={() => move(1)}>
              <StudioIcon name="next" />
            </button>
          </>
        )}
      </footer>
    </dialog>
  );
}
