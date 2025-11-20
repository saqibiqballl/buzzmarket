const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
    provider: {
        type: String,
        required: true,
        default: 'mautic'
    },
    access_token: {
        type: String,
        required: true
    },
    expires_at: {
        type: Date,
        required: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

// We only need one token per provider, so we'll use the findOneAndUpdate method
tokenSchema.statics.saveToken = async function(provider, accessToken, expiresIn) {
    const expiresAt = new Date(Date.now() + (expiresIn * 1000));
    
    return this.findOneAndUpdate(
        { provider },
        { 
            provider,
            access_token: accessToken,
            expires_at: expiresAt,
            created_at: new Date()
        },
        { upsert: true, new: true }
    );
};

// Get the latest token for a provider
tokenSchema.statics.getLatestToken = async function(provider) {
    return this.findOne({ provider }).sort({ created_at: -1 });
};

const Token = mongoose.model('Token', tokenSchema);

module.exports = Token;
