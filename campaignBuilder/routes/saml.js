const express = require('express');
const router = express.Router();
const samlController = require('../controllers/samlController');

/**
 * @swagger
 * /api/saml/metadata:
 *   get:
 *     summary: Get IdP metadata
 *     description: Returns SAML Identity Provider metadata XML
 *     responses:
 *       200:
 *         description: SAML metadata XML
 *         content:
 *           application/xml:
 *             schema:
 *               type: string
 */
router.get('/metadata', samlController.getMetadata);

/**
 * @swagger
 * /api/saml/sso:
 *   post:
 *     summary: Handle SAML SSO request
 *     description: Processes SAML authentication request from Service Provider and returns SAML Response
 *     responses:
 *       200:
 *         description: SAML Response sent
 */
router.post('/sso', samlController.handleSSORequest);

/**
 * @swagger
 * /api/saml/callback:
 *   post:
 *     summary: Handle SAML callback
 *     description: Process SAML assertions and callback events
 *     responses:
 *       200:
 *         description: Callback processed successfully
 */
router.post('/callback', samlController.handleCallback);

/**
 * @swagger
 * /api/saml/logout:
 *   post:
 *     summary: Handle SAML logout
 *     description: Process SAML logout request
 *     responses:
 *       200:
 *         description: Logout processed successfully
 */
router.post('/logout', samlController.handleLogout);

module.exports = router;
