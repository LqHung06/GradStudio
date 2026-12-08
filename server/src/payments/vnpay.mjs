import { createHmac, timingSafeEqual } from 'node:crypto';

export const RECONCILIATION_LABELS = Object.freeze({
  received_after_expiry: 'Nhận sau hạn',
  received_after_cancel: 'Nhận sau khi hủy',
  received_for_superseded_attempt: 'Thực thu lượt cũ đã bị thay thế',
});

export const RECONCILIATION_STATUS_BY_LABEL = Object.freeze({
  'Nhận sau hạn': 'received_after_expiry',
  'Nhận sau khi hủy': 'received_after_cancel',
  'Thực thu lượt cũ đã bị thay thế': 'received_for_superseded_attempt',
});

/**
 * Formats a Date into VNPAY's YYYYMMDDHHmmss timestamp in Asia/Ho_Chi_Minh (+07:00).
 */
export function formatVnpDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  const shifted = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return shifted.toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/**
 * Parses a VNPAY YYYYMMDDHHmmss (+07:00) string into a Date, or null if invalid.
 */
export function parseVnpPayDate(raw) {
  if (typeof raw !== 'string' || !/^\d{14}$/.test(raw)) {
    return null;
  }
  const iso = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T${raw.slice(8, 10)}:${raw.slice(10, 12)}:${raw.slice(12, 14)}+07:00`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime()) || formatVnpDate(date) !== raw) {
    return null;
  }
  return date;
}

/**
 * Computes VNPAY Sandbox HMAC-SHA512 signature over sorted query parameters.
 */
export function signVnpayParams(params, hashSecret) {
  const signed = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'vnp_SecureHash' || key === 'vnp_SecureHashType') continue;
    if (value === undefined || value === null || value === '') continue;
    signed.set(key, String(value));
  }
  signed.sort();
  return createHmac('sha512', hashSecret).update(signed.toString()).digest('hex');
}

/**
 * Timing-safe verification of VNPAY HMAC-SHA512 signature.
 */
export function verifyVnpaySignature(params, hashSecret) {
  if (!hashSecret || typeof params?.vnp_SecureHash !== 'string') {
    return false;
  }
  const actualHex = params.vnp_SecureHash.trim().toLowerCase();
  if (!/^[0-9a-f]{128}$/.test(actualHex)) {
    return false;
  }
  const expectedHex = signVnpayParams(params, hashSecret).toLowerCase();
  const actualBuf = Buffer.from(actualHex, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Builds a signed VNPAY Sandbox redirect URL with ASCII-safe vnp_OrderInfo.
 */
export function buildVnpayRedirectUrl({ payment, config, clientIp = '127.0.0.1' }) {
  const orderInfo = payment.kind === 'deposit'
    ? `Coc 30% booking ${payment.bookingCode} ${payment.gatewayRef}`
    : `Thanh toan 70% booking ${payment.bookingCode} ${payment.gatewayRef}`;

  const createdDate = new Date(payment.createdAt);
  const expiresDate = new Date(payment.expiresAt);
  const wallNow = new Date();
  const ttlMs = Math.max(60_000, expiresDate.getTime() - createdDate.getTime());
  // VNPAY Sandbox checks vnp_CreateDate/vnp_ExpireDate against real wall-clock time.
  // When APP_NOW pins the business clock to a past date (e.g. Oct 2026), sign a live wall-clock window for VNPAY.
  const useWallClock = expiresDate.getTime() <= wallNow.getTime();
  const vnpCreateDate = useWallClock ? wallNow : createdDate;
  const vnpExpireDate = useWallClock ? new Date(wallNow.getTime() + ttlMs) : expiresDate;

  const query = new URLSearchParams({
    vnp_Amount: String(Number(payment.amount) * 100),
    vnp_Command: 'pay',
    vnp_CreateDate: formatVnpDate(vnpCreateDate),
    vnp_CurrCode: 'VND',
    vnp_ExpireDate: formatVnpDate(vnpExpireDate),
    vnp_IpAddr: clientIp || '127.0.0.1',
    vnp_Locale: 'vn',
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_ReturnUrl: config.payment.returnUrl,
    vnp_TmnCode: config.payment.tmnCode,
    vnp_TxnRef: payment.gatewayRef,
    vnp_Version: '2.1.0',
  });
  query.sort();

  const secureHash = createHmac('sha512', config.payment.hashSecret)
    .update(query.toString())
    .digest('hex');
  query.set('vnp_SecureHash', secureHash);

  const baseUrl = config.payment.payUrl || 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html';
  return `${baseUrl}?${query.toString()}`;
}
