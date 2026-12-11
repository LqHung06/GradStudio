import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { getServerNow } from '../config.mjs';
import { asPlainObject } from '../validation.mjs';
import {
  confirmVnpayPayment,
  createBookingPayment,
  getActiveBookingPayment,
  getPaymentById,
} from './service.mjs';

function extractClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const raw = req.socket?.remoteAddress || req.ip || '127.0.0.1';
  return raw === '::1' ? '127.0.0.1' : raw.replace(/^::ffff:/, '');
}

/**
 * Booking-scoped payment route mounted at /api/bookings.
 */
export function createBookingPaymentsRouter(pool, config) {
  const router = express.Router({ mergeParams: true });
  const authGuard = requireAuth(pool, config);

  router.get(
    '/:code/payments',
    authGuard,
    requireRole('customer'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const kind = typeof req.query.kind === 'string' ? req.query.kind : undefined;
      const result = await getActiveBookingPayment(pool, config, {
        bookingCode,
        customerId: req.auth.id,
        kind,
        clientIp: extractClientIp(req),
      });
      res.status(200).json(result);
    },
  );

  router.post(
    '/:code/payments',
    authGuard,
    requireRole('customer'),
    async (req, res) => {
      const bookingCode = String(req.params.code || '');
      const payload = asPlainObject(req.body);
      const result = await createBookingPayment(pool, config, {
        bookingCode,
        customerId: req.auth.id,
        kind: payload.kind,
        clientIp: extractClientIp(req),
      });
      res.status(201).json(result);
    },
  );

  return router;
}

/**
 * Payment routes mounted at /api/payments.
 */
export function createPaymentsRouter(pool, config) {
  const router = express.Router();
  const authGuard = requireAuth(pool, config);

  router.post(
    '/confirm',
    (req, _res, next) => {
      req.confirmReceivedAt = getServerNow(config);
      next();
    },
    authGuard,
    requireRole('customer'),
    async (req, res) => {
      const payload = asPlainObject(req.body);
      const result = await confirmVnpayPayment(pool, config, {
        params: payload.params,
        customerId: req.auth.id,
        receivedAt: req.confirmReceivedAt,
      });
      res.status(200).json(result);
    },
  );

  router.get(
    '/:id',
    authGuard,
    requireRole('customer', 'admin'),
    async (req, res) => {
      const paymentId = String(req.params.id || '');
      const result = await getPaymentById(pool, config, {
        paymentId,
        user: req.auth,
        clientIp: extractClientIp(req),
      });
      res.status(200).json(result);
    },
  );

  return router;
}
