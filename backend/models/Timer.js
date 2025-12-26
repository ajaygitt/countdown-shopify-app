import mongoose from 'mongoose';

const timerSchema = new mongoose.Schema({
  shop: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['fixed', 'evergreen']
  },
  // Fixed timer fields
  startDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  },
  // Evergreen timer fields
  duration: {
    type: Number, // Duration in seconds
    default: null
  },
  // Targeting
  targetType: {
    type: String,
    required: true,
    enum: ['all', 'products', 'collections']
  },
  productIds: {
    type: [String], // Array of product IDs (gid format)
    default: []
  },
  collectionIds: {
    type: [String], // Array of collection IDs (gid format)
    default: []
  },
  // Appearance customization
  backgroundColor: {
    type: String,
    default: '#000000'
  },
  textColor: {
    type: String,
    default: '#FFFFFF'
  },
  position: {
    type: String,
    default: 'top',
    enum: ['top', 'bottom', 'inline']
  },
  message: {
    type: String,
    default: 'Hurry! Sale ends in:'
  },
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  // Analytics
  impressions: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Indexes for performance
timerSchema.index({ shop: 1, isActive: 1 });
timerSchema.index({ shop: 1, createdAt: -1 });

const Timer = mongoose.model('Timer', timerSchema);

export default Timer;

