const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const DEV_FALLBACK_JWT_SECRET = 'dev_super_secret_jwt_key_event_booking_2026';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking_db',
  mongoTestUri: process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/event_booking_test',
  jwtSecret: process.env.JWT_SECRET || DEV_FALLBACK_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminRegistrationSecret: process.env.ADMIN_REGISTRATION_SECRET || '',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

/**
 * Ensures production deployments never boot with a missing or hardcoded fallback JWT_SECRET.
 * @param {typeof env} config
 */
function assertSecureProductionConfig(config = env) {
  if (
    config.nodeEnv === 'production' &&
    (!config.jwtSecret || config.jwtSecret === DEV_FALLBACK_JWT_SECRET)
  ) {
    throw new Error(
      'Security configuration error: JWT_SECRET must be set to a strong secret in production.'
    );
  }
}

module.exports = {
  ...env,
  assertSecureProductionConfig,
};
