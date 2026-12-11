import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { ENV } from './config/env.js';
import { seedDatabaseIfEmpty } from './db/seed.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import checkinRoutes from './routes/checkinRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: ENV.CORS_ORIGIN }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'eventify-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/checkin', checkinRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api/*', notFoundHandler);

  // Serve built frontend in production if dist/ exists
  if (fs.existsSync(ENV.DIST_DIR)) {
    app.use(express.static(ENV.DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(ENV.DIST_DIR, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isDirectRun) {
  await seedDatabaseIfEmpty();
  const app = createApp();
  app.listen(ENV.PORT, () => {
    console.log(`Eventify API server listening on http://localhost:${ENV.PORT}`);
  });
}
