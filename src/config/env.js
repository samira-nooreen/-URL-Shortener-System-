const dotenv = require('dotenv');

dotenv.config();

function normalizeBaseUrl(value, fallbackPort) {
  const resolved = value || `http://localhost:${fallbackPort}`;
  return resolved.replace(/\/+$/, '');
}

const env = {
  port: Number(process.env.PORT || 3000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/url_shortener',
  baseUrl: normalizeBaseUrl(process.env.BASE_URL, process.env.PORT || 3000),
  shortCodeLength: Number(process.env.SHORT_CODE_LENGTH || 6),
  defaultExpiryDays: Number(process.env.DEFAULT_EXPIRY_DAYS || 7),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 10),
  cacheMaxSize: Number(process.env.CACHE_MAX_SIZE || 1000),
};

module.exports = env;
