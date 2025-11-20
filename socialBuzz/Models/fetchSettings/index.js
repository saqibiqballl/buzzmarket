const {
    Schema,
    model
} = require("mongoose");

const fetchSettingsSchema = new Schema({
    name: {
        type: String,
        trim: true,
        required: true,
    },
    andKeywords: [],
    orKeywords:[],
    notKeywords:[],
    topics: [{
        name: {
            type: String,
            trim: true,
            default: "",
        },
        subtopics: {
            type: String,
            trim: true,
            default: "",

        }
    }],
    iterations: {
        type: Number,
        required: true,
    },
    fetchcounts: {
        type: Number,
        default:0
    },
    locations:[],
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
}, {
    timestamps: true,
}, );
const FetchSettingsModel = model("fetchsettings", fetchSettingsSchema);
module.exports = FetchSettingsModel;