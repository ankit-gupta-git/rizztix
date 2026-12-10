const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking_db',
  mongoTestUri: process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/event_booking_test',
  jwtSecret: process.env.JWT_SECRET || 'dev_super_secret_jwt_key_event_booking_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminRegistrationSecret: process.env.ADMIN_REGISTRATION_SECRET || '',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

module.exports = env;
