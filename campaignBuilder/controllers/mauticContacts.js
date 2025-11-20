const axios = require('axios');
const Contact = require('../models/contact');
const fs = require('fs');
const path = require('path');
const logger = require('winston');
const getMauticToken = require('../utils/mauticToken');

const logFile = path.join(__dirname, '../logs/mautic_contacts.log');

const logsDir = path.dirname(logFile);
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

logger.configure({
    transports: [
        new logger.transports.File({ filename: logFile, level: 'info' })
    ]
});

async function fetchAndSyncContacts(req, res) {
    try {
        const token = await getMauticToken();
        
        // Use pagination to handle large datasets
        let page = 1;
        let hasNextPage = true;
        const limit = 100;
        let totalSynced = 0;
        
        while (hasNextPage) {
            const response = await axios.get(
                `${process.env.MAUTIC_BASE_URL}/api/contacts`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    params: {
                        limit,
                        page,
                        // You can add filters here if needed
                    }
                }
            );
            
            const contacts = response.data.contacts;
            const total = response.data.total;
            
            if (Object.keys(contacts).length === 0) {
                hasNextPage = false;
            } else {
                // Process each contact
                for (const id in contacts) {
                    const contact = contacts[id];
                    
                    await Contact.findOneAndUpdate(
                        { mauticId: contact.id },
                        {
                            mauticId: contact.id,
                            email: contact.fields.core.email,
                            firstname: contact.fields.core.firstname,
                            lastname: contact.fields.core.lastname,
                            phone: contact.fields.core.phone,
                            company: contact.fields.core.company,
                            position: contact.fields.core.position,
                            points: contact.points,
                            tags: contact.tags || [],
                            customFields: contact.fields.custom || {},
                            lastActive: contact.lastActive ? new Date(contact.lastActive) : null,
                            dateAdded: contact.dateAdded ? new Date(contact.dateAdded) : null,
                            dateModified: contact.dateModified ? new Date(contact.dateModified) : null,
                            owner: contact.owner ? contact.owner.username : null,
                            ipAddresses: Object.keys(contact.ipAddresses || {}),
                            stage: contact.stage ? contact.stage.name : null
                        },
                        { upsert: true, new: true }
                    );
                    
                    totalSynced++;
                }
                
                page++;
                hasNextPage = totalSynced < total;
            }
        }
        
        logger.info(`Successfully synced ${totalSynced} contacts from Mautic`);
        res.status(200).json({ 
            success: true, 
            message: `Successfully synced ${totalSynced} contacts from Mautic`,
            totalSynced 
        });
    } catch (error) {
        logger.error(`Error syncing contacts: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error syncing contacts from Mautic', 
            error: error.message 
        });
    }
}

async function getAllContacts(req, res) {
    try {
        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        
        // Filtering
        const filter = {};
        
        if (req.query.email) {
            filter.email = new RegExp(req.query.email, 'i');
        }
        
        if (req.query.name) {
            const nameRegex = new RegExp(req.query.name, 'i');
            filter.$or = [
                { firstname: nameRegex },
                { lastname: nameRegex }
            ];
        }
        
        if (req.query.tag) {
            filter.tags = req.query.tag;
        }
        
        // Sorting
        const sort = {};
        if (req.query.sortBy) {
            const sortField = req.query.sortBy;
            const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
            sort[sortField] = sortOrder;
        } else {
            // Default sort by dateAdded desc
            sort.dateAdded = -1;
        }
        
        const contacts = await Contact.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit);
            
        const total = await Contact.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            data: {
                contacts,
                pagination: {
                    total,
                    page,
                    limit,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        logger.error(`Error getting contacts: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error retrieving contacts', 
            error: error.message 
        });
    }
}

async function getContactById(req, res) {
    try {
        const contactId = req.params.id;
        let contact;
        
        if (!isNaN(contactId)) {
            contact = await Contact.findOne({ mauticId: contactId });
        } else {
            contact = await Contact.findById(contactId);
        }
        
        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: contact
        });
    } catch (error) {
        logger.error(`Error getting contact: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error retrieving contact', 
            error: error.message 
        });
    }
}

async function createContact(req, res) {
    try {
        const token = await getMauticToken();
        
        if (!req.body.email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }
        const existingContact = await Contact.findOne({ email: req.body.email });
        if (existingContact) {
            return res.status(409).json({
                success: false,
                message: 'Contact with this email already exists',
                contactId: existingContact._id,
                mauticId: existingContact.mauticId
            });
        }

        const contactData = {
            email: req.body.email,
            firstname: req.body.firstname || '',
            lastname: req.body.lastname || '',
            phone: req.body.phone || '',
            company: req.body.company || '',
            position: req.body.position || '',
            shortlink: req.body.shortlink || ''
        };

        if (req.body.customFields && Object.keys(req.body.customFields).length > 0) {
            for (const [key, value] of Object.entries(req.body.customFields)) {
                contactData[key] = value;
            }
        }

        const response = await axios.post(
            `${process.env.MAUTIC_BASE_URL}/api/contacts/new`,
            contactData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log("response", response)
        
        // Check for success response from Mautic
        if (response.data.contact) {
            const mauticContact = response.data.contact;
            
            // Create contact in our database
            const newContact = new Contact({
                mauticId: mauticContact.id,
                email: mauticContact.fields.core.email,
                firstname: mauticContact.fields.core.firstname,
                lastname: mauticContact.fields.core.lastname,
                phone: mauticContact.fields.core.phone,
                company: mauticContact.fields.core.company,
                position: mauticContact.fields.core.position,
                points: mauticContact.points || 0,
                tags: mauticContact.tags || [],
                customFields: {
                    ...mauticContact.fields.custom,
                    shortlink: mauticContact.fields.custom?.shortlink || req.body.shortlink || ''
                },
                dateAdded: mauticContact.dateAdded ? new Date(mauticContact.dateAdded) : new Date(),
                dateModified: mauticContact.dateModified ? new Date(mauticContact.dateModified) : new Date()
            });
            
            await newContact.save();
            
            logger.info(`Successfully created contact with Mautic ID: ${mauticContact.id}`);
            res.status(201).json({
                success: true,
                message: 'Contact created successfully',
                data: newContact
            });
        } else {
            throw new Error('Invalid response from Mautic API');
        }
    } catch (error) {
        logger.error(`Error creating contact: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating contact', 
            error: error.message 
        });
    }
}

async function updateContact(req, res) {
    try {
        const contactId = req.params.id;
        let contact;
     
        if (!isNaN(contactId)) {
            contact = await Contact.findOne({ mauticId: contactId });
        } else {
            contact = await Contact.findById(contactId);
        }
        
        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }
        
        const token = await getMauticToken();
        
        const updateData = {};
        
        if (req.body.email) updateData.email = req.body.email;
        if (req.body.firstname) updateData.firstname = req.body.firstname;
        if (req.body.lastname) updateData.lastname = req.body.lastname;
        if (req.body.phone) updateData.phone = req.body.phone;
        if (req.body.company) updateData.company = req.body.company;
        if (req.body.position) updateData.position = req.body.position;
        if (req.body.shortlink) updateData.shortlink = req.body.shortlink;

        if (req.body.customFields && Object.keys(req.body.customFields).length > 0) {
            for (const [key, value] of Object.entries(req.body.customFields)) {
                updateData[key] = value;
            }
        }
 
        const response = await axios.patch(
            `${process.env.MAUTIC_BASE_URL}/api/contacts/${contact.mauticId}/edit`,
            updateData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        if (response.data.contact) {
            const mauticContact = response.data.contact;

            contact.email = mauticContact.fields.core.email;
            contact.firstname = mauticContact.fields.core.firstname;
            contact.lastname = mauticContact.fields.core.lastname;
            contact.phone = mauticContact.fields.core.phone;
            contact.company = mauticContact.fields.core.company;
            contact.position = mauticContact.fields.core.position;
            contact.shortlink = mauticContact.fields.custom?.shortlink || req.body.shortlink || contact.shortlink || '';
            contact.points = mauticContact.points || 0;
            contact.tags = mauticContact.tags || [];
            contact.customFields = {
                ...mauticContact.fields.custom || {},
                shortlink: mauticContact.fields.custom?.shortlink || req.body.shortlink || contact.shortlink || ''
            };
            contact.dateModified = mauticContact.dateModified ? new Date(mauticContact.dateModified) : new Date();
            
            await contact.save();
            
            logger.info(`Successfully updated contact with Mautic ID: ${contact.mauticId}`);
            res.status(200).json({
                success: true,
                message: 'Contact updated successfully',
                data: contact
            });
        } else {
            throw new Error('Invalid response from Mautic API');
        }
    } catch (error) {
        logger.error(`Error updating contact: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating contact', 
            error: error.message 
        });
    }
}

async function deleteContact(req, res) {
    try {
        const contactId = req.params.id;
        let contact;

        if (!isNaN(contactId)) {
            contact = await Contact.findOne({ mauticId: contactId });
        } else {
            contact = await Contact.findById(contactId);
        }
        
        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }
        
        const token = await getMauticToken();
   
        await axios.delete(
            `${process.env.MAUTIC_BASE_URL}/api/contacts/${contact.mauticId}/delete`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
    
        await Contact.findByIdAndDelete(contact._id);
        
        logger.info(`Successfully deleted contact with Mautic ID: ${contact.mauticId}`);
        res.status(200).json({
            success: true,
            message: 'Contact deleted successfully'
        });
    } catch (error) {
        logger.error(`Error deleting contact: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting contact', 
            error: error.message 
        });
    }
}

async function addContactTags(req, res) {
    try {
        const contactId = req.params.id;
        const { tags } = req.body;
        
        if (!tags || !Array.isArray(tags) || tags.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tags array is required'
            });
        }
        
        let contact;
        
        if (!isNaN(contactId)) {
            contact = await Contact.findOne({ mauticId: contactId });
        } else {
            contact = await Contact.findById(contactId);
        }
        
        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }
        
        const token = await getMauticToken();
        
        const response = await axios.post(
            `${process.env.MAUTIC_BASE_URL}/api/contacts/${contact.mauticId}/tags/add`,
            { tags },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        const updatedTags = [...new Set([...contact.tags, ...tags])];
        contact.tags = updatedTags;
        await contact.save();
        
        logger.info(`Successfully added tags to contact with Mautic ID: ${contact.mauticId}`);
        res.status(200).json({
            success: true,
            message: 'Tags added successfully',
            data: {
                contactId: contact._id,
                mauticId: contact.mauticId,
                tags: contact.tags
            }
        });
    } catch (error) {
        logger.error(`Error adding tags: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding tags', 
            error: error.message 
        });
    }
}


async function removeContactTags(req, res) {
    try {
        const contactId = req.params.id;
        const { tags } = req.body;
        
        if (!tags || !Array.isArray(tags) || tags.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tags array is required'
            });
        }
        
        let contact;
        
        // Check if the ID is a Mautic ID (numeric) or MongoDB ID
        if (!isNaN(contactId)) {
            contact = await Contact.findOne({ mauticId: contactId });
        } else {
            contact = await Contact.findById(contactId);
        }
        
        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact not found'
            });
        }
        
        const token = await getMauticToken();
        
        // Remove tags from contact in Mautic
        const response = await axios.post(
            `${process.env.MAUTIC_BASE_URL}/api/contacts/${contact.mauticId}/tags/remove`,
            { tags },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        // Update tags in our database
        contact.tags = contact.tags.filter(tag => !tags.includes(tag));
        await contact.save();
        
        logger.info(`Successfully removed tags from contact with Mautic ID: ${contact.mauticId}`);
        res.status(200).json({
            success: true,
            message: 'Tags removed successfully',
            data: {
                contactId: contact._id,
                mauticId: contact.mauticId,
                tags: contact.tags
            }
        });
    } catch (error) {
        logger.error(`Error removing tags: ${error.message}`);
        res.status(500).json({ 
            success: false, 
            message: 'Error removing tags', 
            error: error.message 
        });
    }
}

module.exports = {
    fetchAndSyncContacts,
    getAllContacts,
    getContactById,
    createContact,
    updateContact,
    deleteContact,
    addContactTags,
    removeContactTags
};
