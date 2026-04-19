const express = require('express');
const {
  shortenUrl,
  redirectToOriginal,
  getUrlStats,
  getQrCode,
} = require('../controllers/urlController');

const router = express.Router();

router.post('/shorten', shortenUrl);
router.get('/stats/:code', getUrlStats);
router.get('/qr/:code', getQrCode);
router.get('/:code', redirectToOriginal);

module.exports = router;
