const Url = require('../models/Url');
const generateShortCode = require('../utils/generateShortCode');
const { isValidUrl, isValidAlias } = require('../utils/validators');
const { redisClient } = require('../config/redis');

const CACHE_TTL_SECONDS = 60 * 60 * 24; // 24 hours

const buildShortUrl = (shortCode) => `${process.env.BASE_URL}/${shortCode}`;

// @desc    Create a short URL
// @route   POST /api/urls/shorten
// @access  Private
const shortenUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiresIn } = req.body;

    if (!originalUrl || !isValidUrl(originalUrl)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid URL' });
    }

    let shortCode;

    if (customAlias) {
      if (!isValidAlias(customAlias)) {
        return res.status(400).json({
          success: false,
          message: 'Alias must be 3-20 characters: letters, numbers, hyphens, underscores only'
        });
      }
      const aliasTaken = await Url.findOne({ shortCode: customAlias });
      if (aliasTaken) {
        return res.status(409).json({ success: false, message: 'This alias is already taken' });
      }
      shortCode = customAlias;
    } else {
      // Retry loop guards against the rare nanoid collision
      let attempts = 0;
      do {
        shortCode = generateShortCode();
        attempts += 1;
      } while ((await Url.findOne({ shortCode })) && attempts < 5);
    }

    let expiresAt = null;
    if (expiresIn) {
      const days = Number(expiresIn);
      if (Number.isNaN(days) || days <= 0) {
        return res.status(400).json({ success: false, message: 'expiresIn must be a positive number of days' });
      }
      expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    }

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: Boolean(customAlias),
      owner: req.user._id,
      expiresAt
    });

    return res.status(201).json({
      success: true,
      data: {
        _id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: buildShortUrl(url.shortCode),
        expiresAt: url.expiresAt,
        clicks: url.clicks,
        createdAt: url.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Redirect to original URL by short code (public-facing)
// @route   GET /:shortCode
// @access  Public
const redirectToOriginal = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    // 1. Check Redis cache first for hot-path performance
    const cachedUrl = await redisClient.get(`shorturl:${shortCode}`);

    let url;
    if (cachedUrl) {
      url = JSON.parse(cachedUrl);
    } else {
      url = await Url.findOne({ shortCode, isActive: true });
      if (!url) {
        return res.status(404).json({ success: false, message: 'Short URL not found' });
      }
      if (url.expiresAt && url.expiresAt < new Date()) {
        return res.status(410).json({ success: false, message: 'This short URL has expired' });
      }
      await redisClient.setEx(
        `shorturl:${shortCode}`,
        CACHE_TTL_SECONDS,
        JSON.stringify({ _id: url._id, originalUrl: url.originalUrl, expiresAt: url.expiresAt })
      );
    }

    // 2. Fire-and-forget analytics update (does not block the redirect)
    Url.findByIdAndUpdate(url._id, {
      $inc: { clicks: 1 },
      $push: {
        clickHistory: {
          $each: [
            {
              timestamp: new Date(),
              ip: req.ip,
              userAgent: req.headers['user-agent'],
              referrer: req.headers.referer || 'direct'
            }
          ],
          $slice: -100 // keep only the most recent 100 entries per URL
        }
      }
    }).exec();

    return res.redirect(302, url.originalUrl);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all URLs owned by the logged-in user
// @route   GET /api/urls
// @access  Private
const getMyUrls = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const [urls, total] = await Promise.all([
      Url.find({ owner: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Url.countDocuments({ owner: req.user._id })
    ]);

    const data = urls.map((url) => ({
      _id: url._id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      shortUrl: buildShortUrl(url.shortCode),
      clicks: url.clicks,
      isActive: url.isActive,
      expiresAt: url.expiresAt,
      createdAt: url.createdAt
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get click analytics for one URL
// @route   GET /api/urls/:id/analytics
// @access  Private
const getUrlAnalytics = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, owner: req.user._id });

    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        totalClicks: url.clicks,
        clickHistory: url.clickHistory,
        createdAt: url.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a URL (toggle active, change original URL)
// @route   PUT /api/urls/:id
// @access  Private
const updateUrl = async (req, res, next) => {
  try {
    const { originalUrl, isActive } = req.body;
    const url = await Url.findOne({ _id: req.params.id, owner: req.user._id });

    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    if (originalUrl) {
      if (!isValidUrl(originalUrl)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid URL' });
      }
      url.originalUrl = originalUrl;
    }

    if (typeof isActive === 'boolean') {
      url.isActive = isActive;
    }

    await url.save();
    await redisClient.del(`shorturl:${url.shortCode}`); // invalidate stale cache

    return res.status(200).json({ success: true, data: url });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a URL
// @route   DELETE /api/urls/:id
// @access  Private
const deleteUrl = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, owner: req.user._id });

    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    await url.deleteOne();
    await redisClient.del(`shorturl:${url.shortCode}`);

    return res.status(200).json({ success: true, message: 'URL deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  shortenUrl,
  redirectToOriginal,
  getMyUrls,
  getUrlAnalytics,
  updateUrl,
  deleteUrl
};
