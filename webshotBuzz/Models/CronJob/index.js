const mongoose = require('mongoose');

const cronJobSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        unique: true 
    },
    frequency: { 
        label: { type: String, required: true },
        time: { type: String, required: true }   
    },
    lastRun: Date,
    captureOptions: { type: Object, default: {} },
});

module.exports = mongoose.model('CronJob', cronJobSchema);