const {
  Schema,
  model
} = require('mongoose');
const {
  CustomTag
} = require('./customTag.ts');

const postSchema = new Schema({
  authoredAt: {
    type: Date,
    required: true,
    meiliIndex: true
  },
  fetchedAt: {
    type: Date,
    required: true,
    meiliIndex: true
  },
  author: {
    type: String,
    required: true,
    meiliIndex: true
  },
  url: {
    type: String,
    required: true,
    meiliIndex: true
  },
  platform: {
    type: String,
    enum: ['facebook', 'instagram', 'twitter'],
    meiliIndex: true
  },
  platformID: {
    type: String,
    required: true,
    meiliIndex: true
  },
  content: {
    type: String,
    meiliIndex: true
  },
  raw: {
    type: Schema.Types.Mixed,
    required: true,
    meiliIndex: true
  },
  topics: {
    type: [String],
    default: [],
    meiliIndex: true
  },
  keywords: {
    type: [String],
    default: [],
    meiliIndex: true
  },
  labels: {
    type: [String],
    default: [],
    meiliIndex: true
  },
  engagementRaw: {
    type: Number,
    default: 0,
    meiliIndex: true
  },
  engagementNormed: {
    type: Number,
    default: 0,
    meiliIndex: true
  },
  customTags: {
    type: [CustomTag],
    default: [],
    meiliIndex: true
  },
  fetchSettingId: {
    type: Schema.Types.ObjectId,
    ref: "FetchSettings",
    meiliIndex: true
  },
  userlocation: {
    type: String,
    meiliIndex: true
  },
  sentiment: {
    type: Number,
    default: 0,
    meiliIndex: true
  },
});

postSchema.index({
  content: 'text',
  author: 'text'
});

postSchema.index({ authoredAt: -1 });
postSchema.index({ "raw.user.public_metrics.followers_count": -1 });
postSchema.index({ "raw.user.public_metrics.like_count": -1 });
postSchema.index({ engagementRaw: -1 });
postSchema.index({ engagementNormed: -1 });
postSchema.index({ "raw.user.username": 1 });

const socialmediaposts = model('socialmediaposts', postSchema);
module.exports = socialmediaposts;