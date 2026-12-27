import { useRef, useState } from 'react';
import { studioArt } from '../../utils/studioArt.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';
import { PhotoViewer } from '../../components/PhotoViewer.jsx';
import { StudioAccent } from '../../components/StudioAccent.jsx';
import { revealOnce } from '../../utils/revealOnce.js';

export function StudioAlbum({ request, services }) {
  const photos = request.data?.photos || [];
  const [filter, setFilter] = useState('');
  const [preview, setPreview] = useState(null);
  const visible = photos
    .filter((photo) => !filter || photo.serviceId === filter)
    .map((photo) => ({ ...photo, url: studioArt(photo.url) }));
  const trigger = useRef(null);

  return (
    <section className="album-section" id="anh-mau" aria-labelledby="portfolio-heading">
      <div className="album-heading">
        <div>
          <p className="film-label">
            Album ảnh <span role="status">/ {visible.length} ảnh</span>
          </p>
          <h2 id="portfolio-heading">
            Những khung hình <StudioAccent>yêu thích.</StudioAccent>
          </h2>
        </div>
        <p>Chọn ảnh để xem lớn. Ảnh trong album mẫu này do AI tạo để minh họa.</p>
      </div>
      {services.length > 0 && (
        <div className="album-filters" role="group" aria-label="Lọc ảnh mẫu theo dịch vụ">
          {[{ id: '', name: 'Tất cả ảnh' }, ...services].map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <AsyncState
        loading={request.loading}
        error={request.error}
        onRetry={request.reload}
        isEmpty={!visible.length}
        emptyMessage="Chưa có ảnh mẫu nào trong mục này."
      >
        <div className="portfolio-grid" key={filter} data-count={visible.length}>
          {visible.map((photo, index) => (
            <button
              type="button"
              className="portfolio-card"
              key={photo.id}
              aria-haspopup="dialog"
              onClick={(event) => {
                trigger.current = event.currentTarget;
                setPreview({
                  index,
                  origin: event.currentTarget.querySelector('.print-frame').getBoundingClientRect(),
                });
              }}
            >
              <span className="print-frame" ref={revealOnce}>
                <img src={photo.url} alt={photo.alt} loading="lazy" />
                <span className="print-expand">
                  <StudioIcon name="expand" />
                </span>
              </span>
              <span className="portfolio-card-caption">
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                {photo.title}
              </span>
            </button>
          ))}
        </div>
      </AsyncState>
      {preview && visible[preview.index] && (
        <PhotoViewer
          photos={visible}
          initialIndex={preview.index}
          origin={preview.origin}
          dismiss={() => {
            setPreview(null);
            trigger.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
