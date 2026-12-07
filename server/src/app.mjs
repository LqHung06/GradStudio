import express from 'express';

import { createAdminsRouter } from './admins/routes.mjs';
import { createAuthRouter } from './auth/routes.mjs';
import { createAvailabilityRouter } from './availability/routes.mjs';
import { createBookingsRouter } from './bookings/routes.mjs';
import { createCatalogRouter } from './catalog/routes.mjs';
import { readConfig } from './config.mjs';
import { createConversationsRouter } from './conversations/routes.mjs';
import { createPool } from './db/index.mjs';
import { errorHandler, notFoundHandler } from './errors.mjs';
import { createGalleryRouter } from './gallery/routes.mjs';
import { createJobsRouter } from './jobs/routes.mjs';
import { createBookingPaymentsRouter, createPaymentsRouter } from './payments/routes.mjs';
import { createPreviewsRouter } from './previews/routes.mjs';
import { createRemindersRouter } from './reminders/routes.mjs';
import { enqueueReminderForBooking } from './reminders/service.mjs';
import { createSettingsRouter } from './settings/routes.mjs';

function buildCorsMiddleware(corsOrigin) {
  const allowedOrigins = (corsOrigin || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return (req, res, next) => {
    const origin = req.get('origin');
    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  };
}

/**
 * Builds the configured Express application wiring TV1 foundation and API routes.
 */
export function createApp(options = {}) {
  const config = options.config ?? readConfig();
  const pool = options.db ?? createPool(config.databaseUrl);

  const app = express();
  app.locals.config = config;
  app.locals.db = pool;

  app.use(buildCorsMiddleware(config.corsOrigin));
  app.use(express.json());

  app.use('/api/auth', createAuthRouter(pool, config));
  app.use('/api/admins', createAdminsRouter(pool, config));
  app.use('/api/settings', createSettingsRouter(pool, config));
  app.use('/api/jobs', createJobsRouter(pool, config));
  app.use('/api', createCatalogRouter(pool));
  app.use('/api/bookings', createPreviewsRouter(pool, config));
  app.use('/api/bookings', createGalleryRouter(pool, config));
  app.use('/api/bookings', createBookingPaymentsRouter(pool, config));
  app.use('/api/payments', createPaymentsRouter(pool, config));
  app.use('/api/reminders', createRemindersRouter(pool, config));

  app.use('/api/conversations', createConversationsRouter(pool, config));
  app.use('/api', createAvailabilityRouter(pool, config));
  app.use('/api/bookings', createBookingsRouter(pool, config, { enqueueReminderForBooking }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
