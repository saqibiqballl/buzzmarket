const express = require('express');
const router = express.Router();
const mauticSSOTokenController = require('../controllers/mauticSSOToken');

router.post('/generate', mauticSSOTokenController.generateMauticSSOToken);
module.exports = router;