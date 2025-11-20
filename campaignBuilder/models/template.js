const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
    mauticId: {
        type: Number,
        required: true,
        unique: true,
        description: "ID of the template in Mautic system"
    },
    name: {
        type: String,
        required: true,
        trim: true,
        description: "Name of the template"
    },
    subject: {
        type: String,
        trim: true,
        description: "Email subject line (for email templates only)"
    },
    content: {
        type: String,
        description: "HTML content for email templates or text content for SMS templates"
    },
    customHtml: {
        type: String,
        description: "Custom HTML content directly from Mautic"
    },
    project: {
        type: String,
        trim: true,
        description: "Project associated with this template"
    },
    type: {
        type: String,
        enum: ['email', 'sms'],
        required: true,
        description: "Type of template (email or SMS)"
    },
    fromAddress: {
        type: String,
        trim: true,
        description: "Email sender address (for email templates)"
    },
    fromName: {
        type: String,
        trim: true,
        description: "Email sender name (for email templates)"
    },
    replyToAddress: {
        type: String,
        trim: true,
        description: "Reply-to email address"
    },
    bccAddress: {
        type: String,
        trim: true,
        description: "BCC email address"
    },
    language: {
        type: String,
        default: 'en',
        description: "Language code of the template"
    },
    category: {
        type: String,
        trim: true,
        description: "Category of the template in Mautic"
    },
    isPublished: {
        type: Boolean,
        default: true,
        description: "Whether the template is published in Mautic"
    },
    utmTags: {
        utmSource: String,
        utmMedium: String,
        utmCampaign: String,
        utmContent: String
    },
    preheaderText: {
        type: String,
        description: "Email preheader text that appears in email clients"
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        description: "User who created the template in our system"
    },
    mauticCreatedBy: {
        type: String,
        description: "User who created the template in Mautic"
    },
    mauticModifiedBy: {
        type: String,
        description: "User who last modified the template in Mautic"
    },
    dateAdded: {
        type: Date,
        description: "Date when the template was added in Mautic"
    },
    dateModified: {
        type: Date,
        description: "Date when the template was last modified in Mautic"
    },
    lastSyncedAt: {
        type: Date,
        default: Date.now,
        description: "Date when the template was last synced from Mautic"
    }
}, { timestamps: true });


templateSchema.index({ type: 1, name: 1 });
templateSchema.index({ mauticId: 1, type: 1 }, { unique: true });

templateSchema.statics.syncFromMautic = async function(mauticData, type, userId) {
    try {
        const updateData = {
            mauticId: mauticData.id,
            name: mauticData.name,
            type: type,
            isPublished: mauticData.isPublished || false,
            mauticCreatedBy: mauticData.createdByUser || null,
            mauticModifiedBy: mauticData.modifiedByUser || null,
            dateAdded: mauticData.dateAdded ? new Date(mauticData.dateAdded) : null,
            dateModified: mauticData.dateModified ? new Date(mauticData.dateModified) : null,
            lastSyncedAt: new Date(),
            createdBy: userId
        };

        if (type === 'email') {
            updateData.subject = mauticData.subject || '';
            updateData.content = mauticData.customHtml || '';
            updateData.customHtml = mauticData.customHtml || '';
            updateData.fromAddress = mauticData.fromAddress || '';
            updateData.fromName = mauticData.fromName || '';
            updateData.replyToAddress = mauticData.replyToAddress || null;
            updateData.bccAddress = mauticData.bccAddress || null;
            updateData.language = mauticData.language || 'en';
            updateData.category = mauticData.category || null;
            updateData.utmTags = mauticData.utmTags || {};
            updateData.preheaderText = mauticData.preheaderText || null;
        } 

        else if (type === 'sms') {
            updateData.content = mauticData.message || '';
        }

        if (!updateData.project) {
            updateData.project = updateData.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
        }
        
        return this.findOneAndUpdate(
            { mauticId: mauticData.id, type: type },
            updateData,
            { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
        );
    } catch (error) {
        console.error(`Error syncing template from Mautic: ${error.message}`);
        throw error;
    }
};

module.exports = mongoose.model('Template', templateSchema);
