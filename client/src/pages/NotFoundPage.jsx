import { Link } from 'react-router-dom';
import { ROLE_HOME, useAuth } from '../auth/AuthContext.jsx';
import { Layout } from '../components/Layout.jsx';

export function NotFoundPage() {
  const { user } = useAuth();
  const home = ROLE_HOME[user?.role] || '/';
  return (
    <Layout mainClassName="section-shell page-main role-desk">
      <section className="not-found-shell" aria-labelledby="not-found-heading">
        <h1 id="not-found-heading">Không tìm thấy trang</h1>
        <p>Đường dẫn bạn mở không tồn tại hoặc đã được chuyển sang địa chỉ khác.</p>
        <Link className="button button-dark" to={home}>
          {user ? 'Về trang chính của bạn' : 'Về trang chủ'}
        </Link>
      </section>
    </Layout>
  );
}
