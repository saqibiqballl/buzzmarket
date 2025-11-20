const mongoose = require("mongoose");
const { Schema, model, Types } = require("mongoose");

const CollectionSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    sources: [{
        type: Types.ObjectId,
        ref: 'web_shot_sources',
        required: true
    }]
}, {
    timestamps: true,
});

const CollectionModel = mongoose.model("collection", CollectionSchema);

module.exports = CollectionModel;
