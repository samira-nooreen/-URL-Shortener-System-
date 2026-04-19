const { isValidUrl, isAliasValid } = require('../utils/url');
const {
  createShortUrl,
  getUrlByCode,
  isExpired,
  trackClick,
  getStats,
  getQrCodeDataUrl,
} = require('../services/urlService');

async function shortenUrl(req, res, next) {
  try {
    const { originalUrl, customAlias, expiryDays } = req.body;

    if (!originalUrl || !isValidUrl(originalUrl)) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Please provide a valid http/https URL in originalUrl.',
      });
    }

    if (customAlias && !isAliasValid(customAlias)) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'customAlias must be 4-30 chars, alphanumeric, _ or -.',
      });
    }

    if (expiryDays && (Number(expiryDays) <= 0 || Number(expiryDays) > 365)) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'expiryDays must be between 1 and 365.',
      });
    }

    const result = await createShortUrl({
      originalUrl,
      customAlias,
      expiryDays,
    });

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function redirectToOriginal(req, res, next) {
  try {
    const { code } = req.params;
    const record = await getUrlByCode(code);

    if (!record) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Short code not found.',
      });
    }

    if (isExpired(record)) {
      return res.status(410).json({
        error: 'Expired',
        message: 'This short URL has expired.',
      });
    }

    await trackClick({
      code,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return res.redirect(record.originalUrl);
  } catch (error) {
    return next(error);
  }
}

async function getUrlStats(req, res, next) {
  try {
    const { code } = req.params;
    const stats = await getStats(code);
    return res.json(stats);
  } catch (error) {
    return next(error);
  }
}

async function getQrCode(req, res, next) {
  try {
    const { code } = req.params;
    const record = await getUrlByCode(code);

    if (!record) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Short code not found.',
      });
    }

    if (isExpired(record)) {
      return res.status(410).json({
        error: 'Expired',
        message: 'This short URL has expired.',
      });
    }

    const payload = await getQrCodeDataUrl(code);
    return res.json(payload);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  shortenUrl,
  redirectToOriginal,
  getUrlStats,
  getQrCode,
};
