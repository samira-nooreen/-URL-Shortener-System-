const mongoose = require('mongoose');

const clickLogSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    ip: {
      type: String,
      default: null,
      trim: true,
    },
    userAgent: {
      type: String,
      default: null,
      trim: true,
    },
    deviceType: {
      type: String,
      default: 'unknown',
      trim: true,
    },
  },
  {
    versionKey: false,
  }
);

clickLogSchema.index({ code: 1, timestamp: 1 });

module.exports = mongoose.model('ClickLog', clickLogSchema);
