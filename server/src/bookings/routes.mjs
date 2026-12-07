import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { getServerNow } from '../config.mjs';
import { validationError } from '../errors.mjs';
import { cancelBooking, rescheduleBooking, saveFinalLink } from './admin.mjs';
import { bookingStatuses, listBookings, readBookingDetail } from './records.mjs';
import { createBooking } from './service.mjs';

export function createBookingsRouter(pool, config, { enqueueReminderForBooking } = {}) {
  const router = express.Router();
  const authenticate = requireAuth(pool, config);
  const adminOnly = [authenticate, requireRole('admin')];

  router.get('/', authenticate, requireRole('customer', 'admin'), async (req, res) => {
    const { status } = req.query;
    if (status !== undefined && !bookingStatuses.includes(status)) {
      throw validationError({ status: 'Trạng thái booking không hợp lệ' });
    }
    res.json({ bookings: await listBookings(pool, req.auth, status) });
  });
  router.post('/', ...adminOnly, async (req, res) => {
    res.status(201).json(await createBooking(pool, config, req.body));
  });
  router.get('/:code', authenticate, requireRole('customer', 'admin', 'staff'), async (req, res) => {
    res.json(await readBookingDetail(pool, req.params.code, req.auth, getServerNow(config)));
  });
  router.patch('/:code', ...adminOnly, async (req, res) => {
    res.json(await rescheduleBooking(pool, config, req.params.code, req.body, enqueueReminderForBooking));
  });
  router.post('/:code/cancel', ...adminOnly, async (req, res) => {
    res.json(await cancelBooking(pool, config, req.params.code, req.body));
  });
  router.put('/:code/final-link', ...adminOnly, async (req, res) => {
    res.json(await saveFinalLink(pool, config, req.params.code, req.body));
  });
  return router;
}
