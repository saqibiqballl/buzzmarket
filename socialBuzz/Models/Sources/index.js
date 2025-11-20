const {
    Schema,
    model
} = require("mongoose");
const SourceSchema = new Schema({

    source_id: {
        type: String,
        required: true,
    },
    domain: {
        type: String,
        required: true
    },
    language:{
        type: String,
        required: true
    },
    locale :{
        type: String,
    },
    categories: {
        type: [String],
    }
}, {
    timestamps: true,
}, );
const SourceModel = model("source", SourceSchema);
module.exports = SourceModel;