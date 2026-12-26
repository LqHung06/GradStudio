import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePhotoSwipe } from '../../hooks/usePhotoSwipe.js';
import { Money } from '../../components/Money.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';

// Only editorial copy and artwork live here. Package details always come from the API.
const stories = {
  'sv-ky-yeu': {
    heading: ['Hẹn nhau', 'ở sân trường.'],
    image: '/art/graduation-group.png',
    inset: '/art/graduation-diploma.png',
    copy: 'Chiếc ghế đá, hàng cây, chỗ cả lớp vẫn tụ tập sau giờ học. Hôm nay, nhớ rủ cả đứa hay đứng sau máy ảnh vào hình nhé.',
  },
  'sv-tot-nghiep': {
    heading: ['Một thời', 'sinh viên.'],
    image: '/art/graduation-portrait.png',
    inset: '/art/graduation-diploma.png',
    copy: 'Từ bậc thềm giảng đường đến hàng cây trước cổng trường, mình đi lại một vòng nhé.',
  },
  'sv-chan-dung': {
    heading: ['Một tấm', 'thật là mình.'],
    image: '/art/portrait-window.png',
    inset: '/art/couple-garden.png',
    copy: 'Một khung cửa có nắng, chiếc áo bạn thấy tự tin nhất. Mình cùng chọn góc chụp cho bức chân dung đầu tiên trên hồ sơ của bạn.',
  },
};
const shortName = (pkg) => pkg.name.replace(/^Gói\s+/i, '');
const number = (n) => String(n).padStart(2, '0');
const hours = (pkg) => pkg.durationHours.toLocaleString('vi-VN') + ' giờ';
const packageUrl = (pkg) => '/packages/' + encodeURIComponent(pkg.id);

// Read coordinates on a fixed plane so the transform never changes its own input.
function tilt(event) {
  if (
    event.pointerType !== 'mouse' ||
    !window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches
  )
    return;
  const frame = event.currentTarget;
  const { left, top, width, height } = frame.getBoundingClientRect();
  frame.style.setProperty('--rx', (0.5 - (event.clientY - top) / height) * 8 + 'deg');
  frame.style.setProperty('--ry', ((event.clientX - left) / width - 0.5) * 11 + 'deg');
}
function reset(event) {
  event.currentTarget.style.removeProperty('--rx');
  event.currentTarget.style.removeProperty('--ry');
}
const depth = { onPointerMove: tilt, onPointerLeave: reset, onPointerCancel: reset };

export function Cover({ packages, services }) {
  const [index, setIndex] = useState(0);
  const current = index % Math.max(packages.length, 1);
  const pkg = packages[current];
  const service = services.find((s) => s.id === pkg?.serviceId);
  const story = stories[pkg?.serviceId];
  const image = service?.image || story?.image;
  function move(delta) {
    if (packages.length > 1) setIndex((current + delta + packages.length) % packages.length);
  }
  const swipe = usePhotoSwipe(move);
  return (
    <section className="cinema" aria-label="Gói chụp nổi bật" {...depth} {...swipe}>
      <div className="cinema-frame">
        {image && <img key={image} fetchPriority="high" src={image} alt="" data-subject={pkg.serviceId} />}
      </div>
      <div className="cinema-copy" aria-live="polite" aria-atomic="true">
        <p className="film-label">{service?.name || (pkg ? shortName(pkg) : 'GradStudio')}</p>
        <h1>
          {story ? (
            <>
              {story.heading[0]} <em>{story.heading[1]}</em>
            </>
          ) : (
            pkg?.name || 'Studio ảnh Sài Gòn'
          )}
        </h1>
        <div className="cinema-buy">
          {pkg ? (
            <>
              <Link to={packageUrl(pkg)}>
                Xem gói chụp <StudioIcon name="open" />
              </Link>
              <span>
                <Money amount={pkg.price} /> &nbsp;/&nbsp; {hours(pkg)}
              </span>
            </>
          ) : (
            <a href="#dich-vu">
              Xem dịch vụ <StudioIcon name="open" />
            </a>
          )}
        </div>
      </div>
      {packages.length > 1 && (
        <div className="cinema-controls">
          <span aria-hidden="true">{number(current + 1)}</span>
          <span className="film-meter" aria-hidden="true">
            <span style={{ width: ((current + 1) / packages.length) * 100 + '%' }} />
          </span>
          <span aria-hidden="true">{number(packages.length)}</span>
          <button type="button" onClick={() => move(-1)} aria-label="Gói chụp trước">
            <StudioIcon name="prev" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Gói chụp sau">
            <StudioIcon name="next" />
          </button>
        </div>
      )}
    </section>
  );
}

export function Collection({ packages, services }) {
  const [compare, setCompare] = useState(false);
  const [filter, setFilter] = useState('');
  const visible = packages.filter((pkg) => !filter || pkg.serviceId === filter);
  return (
    <>
      <div className="collection-title">
        <div>
          <p className="section-eyebrow">Studio ảnh &nbsp; / &nbsp; Sài Gòn</p>
          <h2 id="packages-heading">
            Chọn buổi chụp của bạn<span>.</span>
          </h2>
        </div>
        <button
          type="button"
          aria-expanded={compare}
          onClick={() => {
            setCompare(!compare);
            setFilter('');
          }}
        >
          <StudioIcon name={compare ? 'close' : 'compare'} />
          {compare ? 'Đóng so sánh' : 'So sánh các gói'}
        </button>
      </div>
      {compare && <p className="compare-note">Đặt cọc 30% để giữ lịch. Thanh toán 70% còn lại sau khi chọn ảnh.</p>}
      {!compare && services.length > 0 && packages.length > services.length && (
        <div className="catalog-filters" role="group" aria-label="Lọc gói chụp">
          <button className="catalog-filter-btn" type="button" aria-pressed={!filter} onClick={() => setFilter('')}>
            Tất cả
          </button>
          {services.map((s) => (
            <button
              className="catalog-filter-btn"
              type="button"
              key={s.id}
              aria-pressed={filter === s.id}
              onClick={() => setFilter(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      <div className="shoots">
        {visible.map((pkg) => {
          const service = services.find((s) => s.id === pkg.serviceId);
          const image = service?.image || stories[pkg.serviceId]?.image;
          const deposit = Math.round(pkg.price * 0.3);
          return (
            <article key={pkg.id} className="shoot">
              <Link to={packageUrl(pkg)} {...depth}>
                {image && (
                  <div className="shoot-frame">
                    <img src={image} alt="" data-subject={pkg.serviceId} loading="lazy" />
                  </div>
                )}
                <h3>
                  <span>{pkg.name}</span>
                  <span className="shoot-arrow">
                    <StudioIcon name="open" />
                  </span>
                </h3>
              </Link>
              <p>
                {hours(pkg)} &nbsp;·&nbsp; {pkg.editedPhotos} ảnh chỉnh
              </p>
              <Money amount={pkg.price} />
              {compare && (
                <div className="shoot-comparison">
                  <dl>
                    <div>
                      <dt>Cọc 30%</dt>
                      <dd>
                        <Money amount={deposit} />
                      </dd>
                    </div>
                    <div>
                      <dt>Còn lại</dt>
                      <dd>
                        <Money amount={pkg.price - deposit} />
                      </dd>
                    </div>
                  </dl>
                  <ul>
                    {pkg.includes?.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <Link className="text-link" to={'/chat?packageId=' + encodeURIComponent(pkg.id)}>
                    Tư vấn gói này
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {!visible.length && <p>Chưa có gói chụp nào phù hợp với bộ lọc hiện tại.</p>}
      <div className="collection-help">
        <StudioIcon name="chat" /> Bạn đang phân vân giữa các gói?{' '}
        <Link to="/chat">
          Hỏi studio <StudioIcon name="next" />
        </Link>
      </div>
    </>
  );
}

export function PackageStory({ pkg, packages }) {
  const story = stories[pkg.serviceId];
  const index = packages.findIndex((item) => item.id === pkg.id);
  const prev = packages[(index + packages.length - 1) % packages.length];
  const next = packages[(index + 1) % packages.length];
  return (
    <>
      <div className="spread">
        {story && (
          <div className="spread-portrait" {...depth}>
            <img src={story.image} alt={'Minh họa ' + pkg.name} data-subject={pkg.serviceId} />
          </div>
        )}
        <div className="spread-copy">
          <p className="film-label">
            Sài Gòn <span /> {pkg.service?.name || 'GradStudio'}
          </p>
          <h1 id="package-title">
            {story ? (
              <>
                {story.heading[0]} <em>{story.heading[1]}</em>
              </>
            ) : (
              pkg.name
            )}
          </h1>
          {story && <p className="spread-description">{story.copy}</p>}
          <p className="spread-cost">
            {hours(pkg)} chụp &nbsp;·&nbsp; {pkg.editedPhotos} ảnh chỉnh &nbsp;·&nbsp; <Money amount={pkg.price} />
          </p>
          <Link className="story-chat" to={'/chat?packageId=' + encodeURIComponent(pkg.id)}>
            Tư vấn và đặt gói này <StudioIcon name="next" />
          </Link>
        </div>
        {story && (
          <div className="spread-inset" {...depth}>
            <img src={story.inset} alt="" />
            {index >= 0 && (
              <span>
                {number(index + 1)} &nbsp; / &nbsp; {number(packages.length)}
              </span>
            )}
          </div>
        )}
      </div>
      <nav className="story-rail" aria-label="Chuyển gói chụp">
        {index >= 0 && packages.length > 1 ? (
          <Link to={packageUrl(prev)}>
            <StudioIcon name="prev" /> {shortName(prev)}
          </Link>
        ) : (
          <a href="/#dich-vu">Các gói chụp</a>
        )}
        <a href="#chi-tiet">{pkg.name}</a>
        {index >= 0 && packages.length > 1 && (
          <Link to={packageUrl(next)}>
            {shortName(next)} <StudioIcon name="next" />
          </Link>
        )}
      </nav>
    </>
  );
}
