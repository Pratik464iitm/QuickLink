const express = require('express');
const {
  shortenUrl,
  getMyUrls,
  getUrlAnalytics,
  updateUrl,
  deleteUrl
} = require('../controllers/urlController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/shorten', protect, shortenUrl);
router.get('/', protect, getMyUrls);
router.get('/:id/analytics', protect, getUrlAnalytics);
router.put('/:id', protect, updateUrl);
router.delete('/:id', protect, deleteUrl);

module.exports = router;
