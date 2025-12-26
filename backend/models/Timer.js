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
  startDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  },
  duration: {
    type: Number,
    default: null
  },
  targetType: {
    type: String,
    required: true,
    enum: ['all', 'products', 'collections']
  },
  productIds: {
    type: [String], 
    default: []
  },
  collectionIds: {
    type: [String],
    default: []
  },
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
  isActive: {
    type: Boolean,
    default: true
  },
  impressions: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

timerSchema.index({ shop: 1, isActive: 1 });
timerSchema.index({ shop: 1, createdAt: -1 });

const Timer = mongoose.model('Timer', timerSchema);

export default Timer;
