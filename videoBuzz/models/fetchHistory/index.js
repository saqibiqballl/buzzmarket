const {
    Schema,
    model
} = require("mongoose");

const projectFetchHistorySchema = new Schema({
    query: {
        type: String,
        trim: true,
    },
    keywordMatches: [{
        keyword: {
            type: String,
            required: true
        },
        count: {
            type: Number,
            required: true,
            default: 0
        }
    }],
    topicOccurrences: [{
        topic: {
            type: String,
            required: true
        },
        count: {
            type: Number,
            required: true,
            default: 0
        }
    }],
    maxResults: {
        type: Number,
        required: true,
    },
    projectid: {
        type: Schema.Types.ObjectId,
        ref: 'projects',
        required: true
    }
}, {
    timestamps: true,
});

const ProjectFetchHistoryModel = model("projectfetchhistories", projectFetchHistorySchema);
module.exports = ProjectFetchHistoryModel;