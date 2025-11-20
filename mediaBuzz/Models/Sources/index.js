const mongoose = require("mongoose");
// const AutoIncrement = require("mongoose-sequence")(mongoose);
const { Schema, model } = mongoose;

// https://mediadir.eventassay.com/api/v1/featured_categories

const SourceSchema = new Schema({
  domain_name: {
    type: String,
    required: true,
  },
  // id_number: {
  //   type: Number,
  //   unique: true,
  // }, removed bcz bulkWrite() doesn't work with mongoose-sequence
  service: {
    type: String,
    default: "online_news",
  },
  label: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  category: {
    type: [String],
    default: [],
  },
  sub_categories: {
    type: [String],
    default: [],
  }, // not available in elastic search 
  primary_language: {
    type: String,
    default: "",
  }, // not available in elastic search 
  pub_country: {
    type: String,
    default: "",
  },
  pub_state: {
    type: [String],
    default: [],
  },
  media_type: {
    type: [String],
    default: [],
  },
  url: {
    type: Schema.Types.Mixed,
    default: [],
  }, // elastic search fetch fetch_xml
  logo: {
    type: String,
    default: "https://mediadir.eventassay.com/assets/corals/images/logo_header_tr.png",
  },
  latest_posts_pages: {
    type: [String],
    default: [],
  },

  pub_date: {
    type: Date,
  },
  keywords: {
    type: [String],
    default: [],
  },
  total_post: {
    type: Number,
    default: 0,
  },
  total_post_last_week: {
    type: Number,
    default: 0,
  },
  last_updated: {
    type: Date,
    default: Date.now,
  },
});

// SourceSchema.plugin(AutoIncrement, { inc_field: 'id_number' });

// const SourceModel = model("fetch_xml", SourceSchema, "fetch_xml");
const SourceModel = model("fetch_xml_test", SourceSchema, "fetch_xml_test");

module.exports = SourceModel;