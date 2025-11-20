const express = require('express');
const router = express.Router();
const { mediaCloudAnalytics, getAdvancedStoriesCounts, getPublicationFrequency } = require("../../Controllers/DashboardAnalytics");

/**
 * @swagger
 * tags:
 *   name: DashboardAnalytics
 *   description: Analytics endpoints for MediaCloud content and sources
 */

/**
 * @swagger
 * /Dashboard/:
 *   get:
 *     summary: Get MediaCloud dashboard analytics for sources and articles.
 *     tags: [DashboardAnalytics]
 *     responses:
 *       200:
 *         description: Analytics data retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 numbers:
 *                   type: object
 *                   properties:
 *                     totalSources:
 *                       type: integer
 *                       description: Total number of sources.
 *                     totalArticles:
 *                       type: integer
 *                       description: Total number of articles.
 *                     totalCountries:
 *                       type: integer
 *                       description: Number of distinct countries.
 *                     totalCategories:
 *                       type: integer
 *                       description: Number of distinct categories.
 *                 top5Sources:
 *                   type: array
 *                   description: Top 5 sources by total_post.
 *                   items:
 *                     type: object
 *                     properties:
 *                       domain_name:
 *                         type: string
 *                       total_post:
 *                         type: integer
 *                 top5Articles:
 *                   type: array
 *                   description: Top 5 latest articles.
 *                   items:
 *                     type: object
 *                     properties:
 *                       title:
 *                         type: string
 *                       pubDate:
 *                         type: string
 *                         format: date-time
 *                       source:
 *                         type: string
 *                       url:
 *                         type: string
 *                 geographicalDistribution:
 *                   type: array
 *                   description: Source distribution by country (emitted via websocket).
 *                   items:
 *                     type: object
 *                     properties:
 *                       country:
 *                         type: string
 *                       percentage:
 *                         type: string
 *                       lat:
 *                         type: number
 *                       lng:
 *                         type: number
 *       500:
 *         description: Failed to fetch analytics data.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.get("/", mediaCloudAnalytics);

/**
 * @swagger
 * /Dashboard/post-count:
 *   post:
 *     summary: Get daily post counts for a given month.
 *     tags: [DashboardAnalytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: yyyy-MM
 *                 example: "2025-04"
 *                 description: "Month to retrieve post counts for (format: YYYY-MM)."
 *     responses:
 *       200:
 *         description: Daily post counts for the month.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 month:
 *                   type: string
 *                 dailyPostCounts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       count:
 *                         type: integer
 *       400:
 *         description: Invalid or missing date format.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.post("/post-count", getAdvancedStoriesCounts);

/**
 * @swagger
 * /Dashboard/publication-frequency:
 *   post:
 *     summary: Get publication frequency by week for a given month.
 *     tags: [DashboardAnalytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: yyyy-MM
 *                 example: "2025-04"
 *                 description: "Month to retrieve publication frequency for (format: YYYY-MM)."
 *     responses:
 *       200:
 *         description: Publication frequency by week.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 labels:
 *                   type: array
 *                   items:
 *                     type: string
 *                   description: Week labels.
 *                 data:
 *                   type: array
 *                   items:
 *                     type: integer
 *                   description: Number of publications per week.
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 labels:
 *                   type: array
 *                   items:
 *                     type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: integer
 */
router.post("/publication-frequency", getPublicationFrequency);

module.exports = router;