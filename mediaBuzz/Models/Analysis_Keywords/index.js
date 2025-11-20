const { Schema, model } = require("mongoose");

const keywordCountSchema = new Schema({
    keyword: {
        type: String,
    },
    count: {
        type: Number,
    },
});

const monthDataSchema = new Schema({
    keywords_counts: [keywordCountSchema],
    posts_count: {
        type: Number,
    },
});

const keywordsSchema = new Schema({
    source: {
        type: String,
    },
    year: {
        type: String,
    },
    pub_country: {
        type: String,
    },
    pub_state: {
        type: String,
    },
    media_type: {
        type: String,
    },
    category: {
        type: String,
    },
    months_data: {
        type: Map,
        of: monthDataSchema,
    },
});

const analysis_Keywords_Model = model("analysis_keywords", keywordsSchema, "analysis_keywords");
module.exports = analysis_Keywords_Model;
