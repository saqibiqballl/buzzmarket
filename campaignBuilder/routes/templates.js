const express = require('express');
const router = express.Router();
const templatesController = require('../controllers/mauticTemplates');

// Mautic sync endpoints
router.post('/sync-email-templates', templatesController.fetchEmailTemplates);
router.post('/sync-sms-templates', templatesController.fetchSmsTemplates);
router.delete('/delete-template/:id', templatesController.deleteTemplate);

module.exports = router;
