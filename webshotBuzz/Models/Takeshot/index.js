const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ScreenshotDetailsSchema = new Schema({
    width: {
        type: Number,
        required: true
    },
    height: {
        type: Number,
        required: true
    },
    full_size: {
        type: Boolean,
        required: true
    },
    darkmode: {
        type: Boolean,
        required: true
    },
    scale: {
        type: Number,
        required: true
    },
    format: {
        type: String,
        required: true
    },
    script: {
        type: Schema.Types.Mixed,
    },
    styles: {
        type: Schema.Types.Mixed,
    }
});

const WebshotbuzzScreenshotSchema = new Schema({
    source_id: {
        type: Schema.Types.ObjectId,
        ref: "web_shot_sources",
        required: true
    },
    uniqueID: {
        type: String,
        required: true
    },
    domain_name: {
        type: String,
        required: true
    },
    thumbnail_url: {
        type: String,
        default: null
    },
    screenshot_url: {
        type: String,
        default: null
    },
    original_url: {
        type: String,
        required: true
    },
    screenshot_details: {
        type: ScreenshotDetailsSchema,
        required: true
    },
    path_reference: {
        type: String,
        required: true
    },
    publish_date: {
        type: Date,
        default: Date.now
    },
    success: {
        type: Boolean,
        required: true
    },
    error: {
        type: String,
        required: false
    },
}, {
    timestamps: true,
});

const WebshotbuzzScreenshots = mongoose.model("webshotbuzz_screenshots", WebshotbuzzScreenshotSchema);

module.exports = WebshotbuzzScreenshots;
