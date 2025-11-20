const {
    Schema,
    model
} = require("mongoose");

const projectsSchema = new Schema({
    name: {
        type: String,
        trim: true,
        required: true,
    },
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
    maxResults: {
        type: Number,
        required: true,
    },
    fetchcounts: {
        type: Number,
        default:0
    },
    user: {
        type: Schema.Types.ObjectId,
        required: true
    },
}, {
    timestamps: true,
}, );
const ProjectsModel = model("projects", projectsSchema);
module.exports = ProjectsModel;