import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AsyncState } from '../../components/AsyncState.jsx';
import { Layout } from '../../components/Layout.jsx';
import { Cover, Collection } from './StudioShowcase.jsx';
import { StudioAlbum } from './StudioAlbum.jsx';
import { StudioIcon } from '../../components/StudioIcon.jsx';
import { Money } from '../../components/Money.jsx';
import { formatDate } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { StudioAccent } from '../../components/StudioAccent.jsx';
import { revealOnce } from '../../utils/revealOnce.js';
import '../../styles/customer-pages.css';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Kể về buổi chụp',
    detail: 'Chọn gói bạn thích rồi nhắn cho studio ngày, giờ và ý tưởng của bạn.',
  },
  {
    number: '02',
    title: 'Tìm giờ phù hợp',
    detail: 'Studio kiểm tra lịch của thợ chụp, thợ trang điểm và phòng chụp.',
  },
  {
    number: '03',
    title: 'Xác nhận trong chat',
    detail: 'Bạn có thể đồng ý hoặc đề nghị giờ khác. Lúc này lịch vẫn chưa được giữ.',
  },
  {
    number: '04',
    title: 'Đặt cọc 30%',
    detail: 'Studio kiểm tra lại lịch khi nhận cọc. Hãy đợi trạng thái “Đã đặt lịch” để chắc chắn bạn đã có chỗ.',
  },
];

export function HomePage() {
  const servicesReq = useFetch('/api/services');
  const packagesReq = useFetch('/api/packages');
  const extrasReq = useFetch('/api/extras');
  const portfolioReq = useFetch('/api/portfolio');
  const reviewsReq = useFetch('/api/reviews');

  const services = servicesReq.data?.services || [];
  const packages = packagesReq.data?.packages || [];
  const extras = extrasReq.data?.extras || [];
  const reviews = reviewsReq.data?.reviews || [];

  const { hash } = useLocation();
  useEffect(() => {
    if (
      hash &&
      !servicesReq.loading &&
      !packagesReq.loading &&
      !extrasReq.loading &&
      !portfolioReq.loading &&
      !reviewsReq.loading
    ) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, [hash, servicesReq.loading, packagesReq.loading, extrasReq.loading, portfolioReq.loading, reviewsReq.loading]);

  return (
    <Layout mainClassName="studio-home">
      <Cover packages={packages} services={services} />
      <section className="public-page-section" id="dich-vu" aria-label="Các gói chụp">
        <div id="bang-gia">
          <AsyncState
            loading={packagesReq.loading}
            error={packagesReq.error}
            onRetry={packagesReq.reload}
            isEmpty={!packages.length}
            emptyMessage="Chưa có gói chụp nào."
          >
            <Collection packages={packages} services={services} />
          </AsyncState>
        </div>
        <AsyncState
          loading={servicesReq.loading}
          error={servicesReq.error}
          onRetry={servicesReq.reload}
          isEmpty={!services.length}
          emptyMessage="Hiện chưa có dịch vụ chụp ảnh nào."
        >
          <details className="services-info">
            <summary>Dịch vụ và loại hình chụp</summary>
            <div className="catalog-grid">
              {services.map((service) => (
                <article key={service.id}>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <p>{service.shootTypes?.join(' · ')}</p>
                  <p>
                    Giá từ <Money amount={service.fromPrice} /> {service.priceUnit && '/ ' + service.priceUnit}
                  </p>
                </article>
              ))}
            </div>
          </details>
        </AsyncState>
      </section>

      <section className="public-page-section" id="dich-vu-them" aria-labelledby="extras-heading">
        <div className="section-header-row">
          <div>
            <p className="section-eyebrow">Dịch vụ thêm</p>
            <h2 id="extras-heading">Chuẩn bị cho buổi chụp</h2>
          </div>
        </div>
        <p className="extras-note">
          Các tùy chọn đi kèm không tính giá riêng trên bảng giá; tổng chi phí buổi chụp áp dụng theo gói chụp bạn chọn.
        </p>

        <AsyncState
          loading={extrasReq.loading}
          error={extrasReq.error}
          onRetry={extrasReq.reload}
          isEmpty={extras.length === 0}
          emptyMessage="Hiện chưa có dịch vụ thêm nào."
        >
          <ul className="extras-list">
            {extras.map((extra) => (
              <li key={extra.id} className="extra-card">
                <h3>{extra.name}</h3>
                <p>{extra.note}</p>
              </li>
            ))}
          </ul>
        </AsyncState>
      </section>

      <StudioAlbum request={portfolioReq} services={services} />

      <section className="public-page-section client-notes" id="danh-gia" aria-labelledby="reviews-heading">
        <p className="section-eyebrow">Đánh giá</p>
        <h2 id="reviews-heading">
          Khách kể <StudioAccent>sau buổi chụp.</StudioAccent>
        </h2>
        <AsyncState
          loading={reviewsReq.loading}
          error={reviewsReq.error}
          onRetry={reviewsReq.reload}
          isEmpty={reviews.length === 0}
          emptyMessage="Chưa có đánh giá nào từ khách hàng."
        >
          <div className="note-grid">
            {reviews.map((review) => (
              <figure ref={revealOnce} key={review.id}>
                <blockquote>“{review.text}”</blockquote>
                <figcaption>
                  <div>
                    <strong>{review.author}</strong>
                    <time dateTime={review.date}>{formatDate(review.date)}</time>
                  </div>
                  <span className="note-stars">
                    <span aria-hidden="true">{'★'.repeat(Math.max(0, Math.min(5, review.rating)))}</span>
                    <span className="sr-only">{review.rating}/5 sao</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </AsyncState>
      </section>

      <section className="booking-guide" id="quy-trinh" aria-labelledby="process-heading">
        <div>
          <p className="film-label">Cách đặt lịch</p>
          <h2 id="process-heading">
            Mình chụp <StudioAccent>ngày nào?</StudioAccent>
          </h2>
          <Link to="/chat">
            Bắt đầu tư vấn <StudioIcon name="open" />
          </Link>
        </div>
        <ol>
          {PROCESS_STEPS.map((step) => (
            <li ref={revealOnce} key={step.number}>
              <span aria-hidden="true">{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </Layout>
  );
}
