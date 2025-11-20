const DashboardRouter = require("express").Router();
const { dashboardAnalytics } = require("../../controllers/dashboard")

/**
 * @swagger
 * /dashboard/:
 *   get:
 *     summary: Get dashboard analytics data
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 numbers:
 *                   type: object
 *                 graphAnalytics:
 *                   type: object
 *       500:
 *         description: Failed to fetch dashboard analytics
 */


DashboardRouter.get('/', dashboardAnalytics)

module.exports = DashboardRouter;