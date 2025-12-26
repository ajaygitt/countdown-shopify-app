import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  shop: {
    type: String,
    required: true,
    index: true
  },
  state: {
    type: String,
    required: true
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  scope: {
    type: String,
    default: null
  },
  expires: {
    type: Date,
    default: null
  },
  accessToken: {
    type: String,
    required: true
  },
  userId: {
    type: Number,
    default: null
  },
  firstName: {
    type: String,
    default: null
  },
  lastName: {
    type: String,
    default: null
  },
  email: {
    type: String,
    default: null
  },
  accountOwner: {
    type: Boolean,
    default: false
  },
  locale: {
    type: String,
    default: null
  },
  collaborator: {
    type: Boolean,
    default: false
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  refreshToken: {
    type: String,
    default: null
  },
  refreshTokenExpires: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
sessionSchema.index({ shop: 1 });
sessionSchema.index({ id: 1 });

const Session = mongoose.model('Session', sessionSchema);

export default Session;

