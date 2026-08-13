const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    ip: { type: String },
    userAgent: { type: String },
    referrer: { type: String }
  },
  { _id: false }
);

const urlSchema = new mongoose.Schema(
  {
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required']
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    customAlias: {
      type: Boolean,
      default: false
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    clicks: {
      type: Number,
      default: 0
    },
    clickHistory: {
      type: [clickSchema],
      default: []
    },
    expiresAt: {
      type: Date,
      default: null,
      index: { expireAfterSeconds: 0 }
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Compound index to speed up "my links" dashboard queries sorted by recency
urlSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('Url', urlSchema);
