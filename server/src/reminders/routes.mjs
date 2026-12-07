import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { listCustomerReminders } from './service.mjs';

export function createRemindersRouter(pool, config) {
  const router = express.Router();

  router.get('/', requireAuth(pool, config), requireRole('customer'), async (req, res) => {
    const reminders = await listCustomerReminders(pool, req.auth.id);
    res.status(200).json({ reminders });
  });

  return router;
}
