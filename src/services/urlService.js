const { customAlphabet } = require('nanoid');
const QRCode = require('qrcode');
const parser = require('ua-parser-js');
const Url = require('../models/Url');
const ClickLog = require('../models/ClickLog');
const env = require('../config/env');
const urlCache = require('../utils/cache');

const generateCode = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', env.shortCodeLength);

function buildExpiryDate(expiryDays) {
  if (!expiryDays) {
    return null;
  }

  const now = Date.now();
  return new Date(now + Number(expiryDays) * 24 * 60 * 60 * 1000);
}

async function createShortUrl({ originalUrl, customAlias, expiryDays }) {
  const code = customAlias || generateCode();

  const existing = await Url.findOne({ code });
  if (existing) {
    const error = new Error('Code already exists. Try another custom alias.');
    error.status = 409;
    throw error;
  }

  const expiresAt = buildExpiryDate(expiryDays || env.defaultExpiryDays);

  const record = await Url.create({
    code,
    originalUrl,
    expiresAt,
    customAlias: Boolean(customAlias),
  });

  urlCache.set(code, record);

  return {
    code: record.code,
    shortUrl: `${env.baseUrl}/${record.code}`,
    originalUrl: record.originalUrl,
    expiresAt: record.expiresAt,
  };
}

async function getUrlByCode(code) {
  const cached = urlCache.get(code);
  if (cached) {
    return cached;
  }

  const record = await Url.findOne({ code });
  if (record) {
    urlCache.set(code, record);
  }
  return record;
}

function isExpired(urlRecord) {
  return Boolean(urlRecord.expiresAt && urlRecord.expiresAt.getTime() < Date.now());
}

async function trackClick({ code, ip, userAgent }) {
  const parsed = parser(userAgent || '');
  const deviceType = parsed.device?.type || 'desktop';

  await ClickLog.create({
    code,
    ip,
    userAgent,
    deviceType,
  });

  await Url.updateOne({ code }, { $inc: { clickCount: 1 } });
}

async function getStats(code) {
  const urlRecord = await Url.findOne({ code });
  if (!urlRecord) {
    const error = new Error('Short code not found');
    error.status = 404;
    throw error;
  }

  const [top, timeSeries, uniqueIpResult, deviceBreakdown] = await Promise.all([
    Url.find().sort({ clickCount: -1 }).limit(5).select({ code: 1, clickCount: 1, originalUrl: 1, _id: 0 }),
    ClickLog.aggregate([
      { $match: { code } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          },
          clicks: { $sum: 1 },
        },
      },
      { $sort: { '_id.day': 1 } },
      { $project: { _id: 0, date: '$_id.day', clicks: 1 } },
    ]),
    ClickLog.aggregate([
      { $match: { code, ip: { $ne: null } } },
      { $group: { _id: '$ip' } },
      { $count: 'uniqueIps' },
    ]),
    ClickLog.aggregate([
      { $match: { code } },
      {
        $group: {
          _id: '$deviceType',
          clicks: { $sum: 1 },
        },
      },
      { $project: { _id: 0, deviceType: '$_id', clicks: 1 } },
    ]),
  ]);

  const uniqueClicks = uniqueIpResult[0]?.uniqueIps || 0;

  return {
    code: urlRecord.code,
    originalUrl: urlRecord.originalUrl,
    createdAt: urlRecord.createdAt,
    expiresAt: urlRecord.expiresAt,
    totalClicks: urlRecord.clickCount,
    uniqueClicks,
    timeSeries,
    deviceBreakdown,
    topUrls: top,
  };
}

async function getQrCodeDataUrl(code) {
  const shortUrl = `${env.baseUrl}/${code}`;
  const dataUrl = await QRCode.toDataURL(shortUrl);
  return { code, shortUrl, qrCodeDataUrl: dataUrl };
}

module.exports = {
  createShortUrl,
  getUrlByCode,
  isExpired,
  trackClick,
  getStats,
  getQrCodeDataUrl,
};
