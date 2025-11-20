const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const tweetCountsSchema = new Schema({
  query: { type: String, required: true },
  year: { type: Number, required: true },
  months: {
    type: Map,
    of: {
      type: Map,
      of: Number
    }
  },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// Middleware to update 'updated_at' field before saving
tweetCountsSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

const tweetCounts = mongoose.model('tweet_counts', tweetCountsSchema);

module.exports = tweetCounts;
