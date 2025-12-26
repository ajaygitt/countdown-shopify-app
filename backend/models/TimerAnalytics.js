import mongoose from 'mongoose';

const timerAnalyticsSchema = new mongoose.Schema({
  timerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timer',
    required: true,
    index: true
  },
  shop: {
    type: String,
    required: true,
    index: true
  },
  productId: {
    type: String,
    default: null
  },
  sessionId: {
    type: String,
    default: null
  }
}, {
  timestamps: true // Adds createdAt (timestamp)
});

// Indexes for performance
timerAnalyticsSchema.index({ timerId: 1 });
timerAnalyticsSchema.index({ shop: 1 });
timerAnalyticsSchema.index({ timestamp: -1 });

const TimerAnalytics = mongoose.model('TimerAnalytics', timerAnalyticsSchema);

export default TimerAnalytics;

