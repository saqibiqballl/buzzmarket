const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const settingsSchema = new Schema({
    languages: [String],
    states: [String],
    media_type: [String],
    countries: [String]
});

const MarketRadarSettings = mongoose.model('settings', settingsSchema);

module.exports = MarketRadarSettings;