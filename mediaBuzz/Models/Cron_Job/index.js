const mongoose = require('mongoose');

const cronJobSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: String,
    schedule: {
        label: { type: String, required: true },
        value: { type: String, required: true },
    },
    timezone: String,
    status: {
        type: String,
        enum: ['initialized', 'running', 'completed', 'failed'],
        default: 'initialized',
    },
    lastRun: Date,
    error: String,
    history: [{
        status: String,
        timestamp: Date,
        error: String,
    }],
});

cronJobSchema.index({ name: 1 });
cronJobSchema.index({ description: 1 });
cronJobSchema.index({ createdAt: -1 });
cronJobSchema.index({ status: 1 });


module.exports = mongoose.model('CronJob', cronJobSchema);
