const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    mauticId: {
        type: Number,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    firstname: {
        type: String,
        trim: true
    },
    lastname: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    company: {
        type: String,
        trim: true
    },
    position: {
        type: String,
        trim: true
    },
    shortlink: {
        type: String,
        trim: true
    },
    points: {
        type: Number,
        default: 0
    },
    tags: [String],
    customFields: {
        type: mongoose.Schema.Types.Mixed
    },
    lastActive: Date,
    dateAdded: Date,
    dateModified: Date,
    owner: {
        type: String,
        trim: true
    },
    ipAddresses: [String],
    stage: {
        type: String,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
