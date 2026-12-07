import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { inspectSchedule, loadDaySchedule, loadResources, validateSchedule } from './service.mjs';

export function createAvailabilityRouter(pool, config) {
  const router = express.Router();
  const adminOnly = [requireAuth(pool, config), requireRole('admin')];

  router.get('/resources', ...adminOnly, async (_req, res) => {
    res.json(await loadResources(pool));
  });
  router.get('/schedule', ...adminOnly, async (req, res) => {
    res.json(await loadDaySchedule(pool, req.query.date));
  });
  router.post('/availability/check', ...adminOnly, async (req, res) => {
    const schedule = await validateSchedule(pool, req.body);
    res.json(await inspectSchedule(pool, schedule));
  });
  return router;
}
