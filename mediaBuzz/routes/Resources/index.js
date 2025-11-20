const { getMarketRadarSettings } = require('../../Controllers/Settings/index')
const ResourcesRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Resources
 *   description: API for managing Resources
 */

/**
 * @swagger
 * /Resources/settings:
 *   get:
 *     summary: Retrieve market radar settings
 *     tags: [Resources]
 *     responses:
 *       200:
 *         description: Categories fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 radarSettings:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 */
ResourcesRouter.get("/settings", getMarketRadarSettings);

module.exports = ResourcesRouter;