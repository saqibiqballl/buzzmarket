const mongoose = require('mongoose');

const PreComputedDataSchema = new mongoose.Schema({
    type: { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed },
    updatedAt: { type: Date, default: Date.now }
});

const PreComputedDataModel = mongoose.model('PreComputedData', PreComputedDataSchema);

module.exports = PreComputedDataModel;