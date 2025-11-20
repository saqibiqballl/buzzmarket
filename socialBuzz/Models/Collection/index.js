const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SourceModel = require('../Sources'); 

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
        source_id: {
            type: String,
            ref: 'source',
            required: true
        }
    }]
}, {
    timestamps: true,
});

const CollectionModel = mongoose.model("collection", CollectionSchema);

module.exports = CollectionModel;
