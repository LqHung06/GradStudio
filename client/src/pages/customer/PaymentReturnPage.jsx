import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError, apiFetch } from '../../api/client.js';
import { Layout } from '../../components/Layout.jsx';
import { extractVnpayReturnParams } from './paymentRedirect.js';
import '../../styles/customer-pages.css';

const inFlightConfirms = new Map();

function confirmPaymentOnce(key, params) {
  if (inFlightConfirms.has(key)) {
    return inFlightConfirms.get(key);
  }
  const promise = apiFetch('/api/payments/confirm', {
    method: 'POST',
    body: { params },
  }).finally(() => {
    if (inFlightConfirms.get(key) === promise) {
      inFlightConfirms.delete(key);
    }
  });
  inFlightConfirms.set(key, promise);
  return promise;
}

export function PaymentReturnPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('verifying');
  const [errorMessage, setErrorMessage] = useState('');
  const [canRetryVerify, setCanRetryVerify] = useState(false);

  useEffect(() => {
    const parsed = extractVnpayReturnParams(location.search);

    if (parsed.isEmpty || !parsed.hasRequiredKeys) {
      setStatus('error');
      setErrorMessage(
        'Thiếu tham số xác minh từ cổng thanh toán VNPAY. Vui lòng kiểm tra trạng thái trong Lịch chụp của tôi.',
      );
      setCanRetryVerify(false);
      return undefined;
    }

    if (parsed.hasDuplicates) {
      setStatus('error');
      setErrorMessage('Tham số trả về từ cổng thanh toán bị trùng lặp và không hợp lệ.');
      setCanRetryVerify(false);
      return undefined;
    }

    let cancelled = false;
    setStatus('verifying');
    setErrorMessage('');
    setCanRetryVerify(false);

    const requestKey = `${location.search}#${attempt}`;
    confirmPaymentOnce(requestKey, parsed.params)
      .then((res) => {
        if (cancelled) return;
        const paymentId = res?.payment?.id;
        if (!paymentId) {
          setStatus('error');
          setErrorMessage('Máy chủ không trả về mã giao dịch sau khi xác minh.');
          setCanRetryVerify(true);
          return;
        }
        navigate(`/payments/${encodeURIComponent(paymentId)}/result`, { replace: true });
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        if (err instanceof ApiError && err.status === 401) {
          // AuthContext handles 401 by redirecting to /sign-in with location (including query).
          return;
        }
        const fieldError = err instanceof ApiError ? err.fields?.params : '';
        setStatus('error');
        setErrorMessage(
          fieldError || err?.message || 'Không thể xác minh kết quả thanh toán với máy chủ.',
        );
        setCanRetryVerify(!(err instanceof ApiError) || err.status >= 500);
      });

    return () => {
      cancelled = true;
    };
  }, [location.search, attempt, navigate]);

  return (
    <Layout>
      <nav className="breadcrumb-nav" aria-label="Đường dẫn">
        <Link className="text-link" to="/my-bookings">
          ← Quay lại Lịch chụp của tôi
        </Link>
      </nav>

      <article className="package-detail-card gateway-card" aria-labelledby="payment-return-heading">
        <header className="package-detail-header">
          <p className="section-eyebrow">Xác minh giao dịch qua máy chủ</p>
          <h1 id="payment-return-heading">Đang xử lý kết quả thanh toán</h1>
        </header>

        {status === 'verifying' ? (
          <div className="payment-action-box" role="status" aria-live="polite">
            <p>
              Đang gửi dữ liệu từ cổng thanh toán VNPAY lên máy chủ GradStudio để xác minh chữ ký và cập nhật booking…
            </p>
          </div>
        ) : (
          <div className="payment-warning-box" role="alert">
            <p>
              <strong>Không thể xác nhận giao dịch từ đường dẫn trả về.</strong>
            </p>
            <p>{errorMessage}</p>
            <div className="catalog-card-actions">
              {canRetryVerify && (
                <button
                  type="button"
                  className="button button-coral"
                  onClick={() => setAttempt((prev) => prev + 1)}
                >
                  Thử xác minh lại
                </button>
              )}
              <Link className="button button-dark" to="/my-bookings">
                Về Lịch chụp của tôi
              </Link>
              <Link className="button button-outline" to="/chat">
                Nhắn studio trong chat
              </Link>
            </div>
          </div>
        )}
      </article>
    </Layout>
  );
}
