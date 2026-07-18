const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

function asList(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const config = {
  get nodeEnv() { return process.env.NODE_ENV || 'development'; },
  get port() { return Number.parseInt(process.env.PORT || '4000', 10); },
  get jwtSecret() { return process.env.JWT_SECRET || 'newsreader-development-secret-change-me'; },
  get jwtExpiresIn() { return process.env.JWT_EXPIRES_IN || '7d'; },
  get corsOrigins() { return asList(process.env.CORS_ORIGIN || 'http://localhost:5173'); },
  get gnewsApiKey() { return String(process.env.GNEWS_API_KEY || '').trim() || null; },
  gnewsBaseUrl: 'https://gnews.io/api/v4',
  get adminEmail() { return String(process.env.ADMIN_EMAIL || '').trim().toLowerCase() || null; },
  get adminPassword() { return String(process.env.ADMIN_PASSWORD || '').trim() || null; },
};

module.exports = config;
