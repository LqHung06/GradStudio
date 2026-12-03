import express from 'express';

// Minimal Express app skeleton for setup; routes and guards follow red HTTP tests.
export function createApp() {
  const app = express();
  app.use(express.json());
  return app;
}
