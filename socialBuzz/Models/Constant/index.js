const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ConstantSchema = new Schema({
    id: {
        type: Number,
        required: true
    },
    data: {
        type: String,
        required: true
    }
}, {
    timestamps: true,
});

const ConstantModel = mongoose.model("constant", ConstantSchema);

module.exports = ConstantModel;
