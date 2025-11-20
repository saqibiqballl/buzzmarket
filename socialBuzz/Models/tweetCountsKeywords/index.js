const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the schema
const dataSchema = new Schema({
  query: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

// Create a model
const tweetCountsKeywords = mongoose.model('tweet_counts_keywords', dataSchema);

module.exports = tweetCountsKeywords;
