const express = require('express');
const router = express.Router();
const { webShotBuzzAnalytics } = require("../../Controllers/DashboardAnalytics")


/**
 * @swagger
 * tags:
 *   name: DashboardAnalytics
 *   description: Analytics for WebshotBuzz screenshots and sources
 */

/**
 * @swagger
 * /Dashboard/:
 *   get:
 *     summary: Get dashboard analytics for screenshots and sources.
 *     tags: [DashboardAnalytics]
 *     parameters:
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *         description: Month for which to retrieve analytics (1-12). Defaults to current month.
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Year for which to retrieve analytics (2025). Defaults to current year.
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
 *                     totalScreenshots:
 *                       type: integer
 *                       description: Total number of screenshots taken.
 *                     totalSources:
 *                       type: integer
 *                       description: Total number of sources.
 *                     totalUrls:
 *                       type: integer
 *                       description: Total number of unique URLs.
 *                     totalCountries:
 *                       type: integer
 *                       description: Number of distinct countries.
 *                 graphs:
 *                   type: object
 *                   properties:
 *                     screenshotsPerDay:
 *                       type: array
 *                       description: Number of screenshots per day for the selected month.
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           screenshots:
 *                             type: integer
 *                     capturedScreenshotsByCategory:
 *                       type: array
 *                       description: Top 5 categories by successful screenshots.
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Category name
 *                           successful_screenshots:
 *                             type: integer
 *                             description: Number of successful screenshots in this category
 *       500:
 *         description: Failed to fetch analytics data.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Failed to fetch analytics data
 */

router.get("/", webShotBuzzAnalytics);

module.exports = router;