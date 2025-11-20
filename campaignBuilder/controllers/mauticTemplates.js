const axios = require("axios");
const Template = require("../models/template");
const { logToFile, logError } = require('../utils/logger');
const getMauticToken = require("../utils/mauticToken");

async function fetchEmailTemplates(req, res) {
    try {
        const { whichProject, page = 1, pageSize = 5, searchValue } = req.body;

        const token = await getMauticToken();
        const response = await axios.get(`${process.env.MAUTIC_BASE_URL}/api/emails`, {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const emails = response.data.emails;
        let syncCount = 0;

        for (const id in emails) {
            const tmpl = emails[id];

            const projectId = `emails-${tmpl.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}-${tmpl.id}`;

            await Template.findOneAndUpdate(
                { mauticId: tmpl.id, type: "emails" },
                {
                    mauticId: tmpl.id,
                    name: tmpl.name,
                    subject: tmpl.subject,
                    content: tmpl.customHtml,
                    project: projectId,
                    type: "emails",
                    fromAddress: tmpl.fromAddress || '',
                    fromName: tmpl.fromName || '',
                    replyToAddress: tmpl.replyToAddress || null,
                    bccAddress: tmpl.bccAddress || null,
                    language: tmpl.language || 'en',
                    category: tmpl.category || null,
                    isPublished: tmpl.isPublished || false,
                    utmTags: tmpl.utmTags || {},
                    preheaderText: tmpl.preheaderText || null,
                    mauticCreatedBy: tmpl.createdByUser || null,
                    mauticModifiedBy: tmpl.modifiedByUser || null,
                    dateAdded: tmpl.dateAdded ? new Date(tmpl.dateAdded) : null,
                    dateModified: tmpl.dateModified ? new Date(tmpl.dateModified) : null,
                    updatedAt: new Date(tmpl.dateModified || tmpl.dateAdded),
                    lastSyncedAt: new Date()
                },
                { upsert: true }
            );
            syncCount++;
        }
        const searchFilter = searchValue
            ? {
                type: "emails",
                $or: [
                    { name: { $regex: searchValue, $options: 'i' } }
                ]
            }
            : { type: "emails" };

        const templates = await Template.find(searchFilter)
            .sort({ updatedAt: -1 })
            .skip((page - 1) * pageSize)
            .limit(Number(pageSize))
            .lean()
            .exec();

        const total = await Template.countDocuments(searchFilter);

        return res.status(200).json({
            success: true,
            message: `Successfully synced ${syncCount} email templates`,
            syncCount: syncCount,
            data: templates,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / pageSize),
                totalItems: total,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to sync email templates",
            error: error.message
        });
    }
}

async function fetchSmsTemplates(req, res) {
    try {
        const { whichProject, page = 1, pageSize = 5, searchValue } = req.body;

        const token = await getMauticToken();
        const response = await axios.get(`${process.env.MAUTIC_BASE_URL}/api/smses`, {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const smses = response.data.smses;
        let syncCount = 0;

        // const smsLogFile = path.join(__dirname, '../logs/sms_templates.log');
        // fs.writeFileSync(smsLogFile, JSON.stringify(smses, null, 2));

        for (const id in smses) {
            const tmpl = smses[id];

            const projectId = `smses-${tmpl.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}-${tmpl.id}`;

            await Template.findOneAndUpdate(
                { mauticId: tmpl.id, type: "smses" },
                {
                    mauticId: tmpl.id,
                    name: tmpl.name,
                    content: tmpl.message,
                    project: projectId,
                    type: "smses",
                    language: tmpl.language || 'en',
                    category: tmpl.category || null,
                    isPublished: tmpl.isPublished || false,
                    mauticCreatedBy: tmpl.createdByUser || null,
                    mauticModifiedBy: tmpl.modifiedByUser || null,
                    dateAdded: tmpl.dateAdded ? new Date(tmpl.dateAdded) : null,
                    dateModified: tmpl.dateModified ? new Date(tmpl.dateModified) : null,
                    publishUp: tmpl.publishUp || null,
                    publishDown: tmpl.publishDown || null,
                    sentCount: tmpl.sentCount || 0,
                    updatedAt: new Date(tmpl.dateModified || tmpl.dateAdded),
                    lastSyncedAt: new Date()
                },
                { upsert: true }
            );
            syncCount++;
        }

        const searchFilter = searchValue
            ? {
                type: "smses",
                $or: [
                    { name: { $regex: searchValue, $options: 'i' } }
                ]
            }
            : { type: "smses" };

        const templates = await Template.find(searchFilter)
            .sort({ updatedAt: -1 })
            .skip((page - 1) * pageSize)
            .limit(Number(pageSize))
            .lean()
            .exec();

        const total = await Template.countDocuments(searchFilter);

        return res.status(200).json({
            success: true,
            message: `Successfully synced ${syncCount} SMS templates`,
            syncCount: syncCount,
            data: templates,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / pageSize),
                totalItems: total,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to sync SMS templates",
            error: error.message
        });
    }
}

async function deleteTemplate(req, res) {
    try {
        const { whichProject, templateType, id } = req.query;
        const token = await getMauticToken();
        const response = await axios.delete(`${process.env.MAUTIC_BASE_URL}/api/${templateType}/${id}/delete`, {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const template = await Template.findOneAndDelete({ 
            mauticId: id,
            type: templateType 
        });
        if (!template) {
            return res.status(404).json({
                success: false,
                message: "Template not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Template deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete template",
            error: error.message
        });
    }
}

module.exports = {
    fetchEmailTemplates,
    fetchSmsTemplates,
    deleteTemplate
};