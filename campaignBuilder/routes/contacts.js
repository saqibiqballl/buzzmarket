const express = require('express');
const router = express.Router();
const contactsController = require('../controllers/mauticContacts');
const apiKeyValidator = require('../middleware/apiKeyValidator');

// Apply API key validation middleware to all routes
router.use(apiKeyValidator);

// Routes for Mautic contacts
router.get('/sync', contactsController.fetchAndSyncContacts);
router.get('/', contactsController.getAllContacts);
router.get('/:id', contactsController.getContactById);
router.post('/', contactsController.createContact);
router.put('/:id', contactsController.updateContact);
router.delete('/:id', contactsController.deleteContact);
router.post('/:id/tags/add', contactsController.addContactTags);
router.post('/:id/tags/remove', contactsController.removeContactTags);

module.exports = router;
