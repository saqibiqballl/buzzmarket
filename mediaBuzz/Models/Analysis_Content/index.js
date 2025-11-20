const { Schema, model } = require("mongoose");

const ContentSchema = new Schema({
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
    posts_months_data: {
        type: Object
    },
});

const analysis_content_Model = model("analysis_content", ContentSchema, "analysis_content");
module.exports = analysis_content_Model;
