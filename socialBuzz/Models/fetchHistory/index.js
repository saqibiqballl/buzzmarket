const {
    Schema,
    model
} = require("mongoose");
const fetchHistorySchema = new Schema({
    query: {
        type: String,
        minLength: 5,
        maxLength: 500,
        trim: true,
    },
    keywordcounts:[],
    topiccounts:[],
    iterations: {
        type: Number,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fetchsettingid:{
        type: Schema.Types.ObjectId,
        ref: 'FetchSettings',
        required: true
    }
}, {
    timestamps: true,
}, );
const FetchHistoryModel = model("FetchHistory", fetchHistorySchema);
module.exports = FetchHistoryModel;