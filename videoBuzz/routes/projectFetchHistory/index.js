const ProjectFetchHistoryRouter = require("express").Router();
const { getAllProjectFetchHistory } = require("../../controllers/projectFetchHistory")

/**
 * @swagger
 * /projectFetchHistory/{projectId}:
 *   post:
 *     summary: Get paginated fetch history for a project
 *     tags: [Fetch History]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the project
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pageSize:
 *                 type: integer
 *                 example: 20
 *               page:
 *                 type: integer
 *                 example: 1
 *               date_from:
 *                 type: string
 *                 format: date
 *                 example: "2025-04-16"
 *               date_to:
 *                 type: string
 *                 format: date
 *                 example: "2025-04-16"
 *             required:
 *               - pageSize
 *               - page
 *     responses:
 *       200:
 *         description: Project fetch history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Project fetch history retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       projectid:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 100
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     pageSize:
 *                       type: integer
 *                       example: 20
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *       500:
 *         description: Failed to retrieve project history
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Failed to retrieve project history"
 *                 error:
 *                   type: string
 *                   example: "Database connection error"
 */

ProjectFetchHistoryRouter.post('/:projectId', getAllProjectFetchHistory)

module.exports = ProjectFetchHistoryRouter;