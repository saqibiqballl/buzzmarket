const {
    Schema,
    model
} = require("mongoose");
const UniqueSourceSchema = new Schema({

    id: {
        type: Number
    },
    sources_id: {
        type: Number,
        required: true,
    },
    domain_name: {
        type: String,
        required: true
    },
    service: {
        type: String,
    },
    pub_country: {
        type: String,
    },
    pub_state: {
        type: String,
    },
    primary_language:{
        type: String
    },
    media_type: {
        type: String,
    },
    url: {
        type: String,
    },
});
const UniqueSourceModel = model("uniqueSources", UniqueSourceSchema, "uniqueSources");
module.exports = UniqueSourceModel;