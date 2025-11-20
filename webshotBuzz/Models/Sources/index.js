const { Schema, model, Types } = require("mongoose");

const SourceSchema = new Schema({
  domain_name: {
  type: String,
  required: true,
  unique: true,
  },
  label: {
    type: String,
  },
  screenshot_urls: {
    type: [String]
  },
  category: {
    type: [String],
  },
  sub_categories: {
    type: [String],
  },
  primary_language: {
    type: String,
  },
  service: {
    type: String,
  },
  pub_country: {
    type: String,
  },
  pub_state: {
    type: [String],
  },
  website_type: {
    type: [String],
  },
  url: {
    type: String,
  },
  logo: {
    type: String,
  },
}, {
  timestamps: { createdAt: true, updatedAt: false }
});

SourceSchema.virtual('screenshots', {
  ref: 'webshotbuzz_screenshots',
  localField: '_id',
  foreignField: 'source_id',
  justOne: false
});

SourceSchema.set("toObject", { virtuals: true });
SourceSchema.set("toJSON", { virtuals: true });

const SourceModel = model("web_shot_sources", SourceSchema, "web_shot_sources");

module.exports = SourceModel;
