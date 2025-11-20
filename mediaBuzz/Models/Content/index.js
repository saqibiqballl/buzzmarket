const {
    Schema,
    model
} = require("mongoose");

const ContentSchema = new Schema({
    uniqueID: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    pubDate: {
        type: String,
    },
    source: {
        type: String,
    },
    category: {
        type: String
    },
    pub_country: {
        type: String
    },
    pub_state: {
        type: String
    },
    media_type: {
        type: String
    },
    keywords: {
        type: [String]
    }
});

const ContentModel = model("content", ContentSchema , "content");  
module.exports = ContentModel;
