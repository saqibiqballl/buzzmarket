//``````
// @ts-nocheck
// Represents a categorization of a report by an SMTC monitor

const mongoose = require('mongoose');
const { resourceSchema } =  require('../resource')

const tagSchema = new mongoose.Schema({
  // Unique, do we still need to pre-check name?
  name: { type: String, required: true, unique: true },
  color: String,
  description: String,
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users',
    required: true,
  },
  posts: { type: [mongoose.Schema.Types.ObjectId], ref: 'PostId' },
  resources: { type: [resourceSchema], default: [] },
});

const CustomTag = mongoose.model('CustomTag', tagSchema);
module.exports = CustomTag;

