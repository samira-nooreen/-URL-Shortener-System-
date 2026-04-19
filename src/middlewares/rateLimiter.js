const env = require('../config/env');

const requestBuckets = new Map();

setInterval(() => {
  requestBuckets.clear();
}, env.rateLimitWindowMs).unref();

function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  const current = requestBuckets.get(ip) || 0;

  if (current >= env.rateLimitMaxRequests) {
    return res.status(429).json({
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Max ${env.rateLimitMaxRequests} requests per ${Math.round(
        env.rateLimitWindowMs / 1000
      )} seconds per IP.`,
    });
  }

  requestBuckets.set(ip, current + 1);
  return next();
}

module.exports = rateLimiter;
