import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export const ENV = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'eventify-dev-jwt-secret-2026-purple-edition',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  QR_HMAC_SECRET: process.env.QR_HMAC_SECRET || 'eventify-qr-hmac-signing-key-2026',
  DATA_FILE: process.env.EVENTIFY_DATA_FILE || path.join(ROOT_DIR, 'server', 'data', 'eventify-db.json'),
  DIST_DIR: path.join(ROOT_DIR, 'dist'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};
