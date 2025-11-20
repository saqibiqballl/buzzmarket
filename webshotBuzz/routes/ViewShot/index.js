const ViewShotRouter = require("express").Router();
const { getSourcesAndAnalytics } = require('../../Controllers/ViewShot')

/**
 * @swagger
 * tags:
 *   name: ViewShot
 *   description: API for managing ViewShot
 */

/**
 * @swagger
 * /ViewShot/getSources:
 *   post:
 *     summary: Get sources and analytics
 *     tags: [ViewShot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               selectSortBy:
 *                 type: string
 *                 enum: [Newest to Oldest, Oldest to Newest]
 *               selectedSources:
 *                 type: array
 *                 items:
 *                   type: string
 *               selectedDateRange:
 *                 type: object
 *                 properties:
 *                   start:
 *                     type: string
 *                     format: date
 *                   end:
 *                     type: string
 *                     format: date
 *               selectedTags:
 *                 type: array
 *                 items:
 *                   type: string
 *               selectedType:
 *                 type: string
 *               selectedCountry:
 *                 type: string
 *               selectedLanguage:
 *                 type: string
 *               captureType:
 *                 type: string
 *                 enum: [image, pdf]
 *               itemsPerPage:
 *                 type: integer
 *               currentPage:
 *                 type: integer
 *                 default: 1
 *     responses:
 *       200:
 *         description: Sources successfully fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 source:
 *                   type: array
 *                   items:
 *                     type: object
 *                 total:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 charts:
 *                   type: object
 *                   properties:
 *                     lineData:
 *                       type: object
 *                     pieData:
 *                       type: object
 *                     barData:
 *                       type: object
 *       500:
 *         description: Internal server error
 */

ViewShotRouter.post("/getSources", getSourcesAndAnalytics);

module.exports = ViewShotRouter;