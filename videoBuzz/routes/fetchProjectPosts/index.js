const ProjectFetchPostsRouter = require("express").Router();
const { fetchProjectPosts } = require("../../controllers/fetchProjectPosts")

/**
 * @swagger
 * /projectFetchPosts/{projectId}:
 *   post:
 *     summary: Fetch project posts by projectId and optional daysAgo
 *     tags: [Posts]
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
 *               daysAgo:
 *                 type: object
 *                 properties:
 *                   start_time:
 *                     type: integer
 *                   end_time:
 *                     type: integer
 *                 description: start_time and end_time of days ago to fetch posts from
 *     examples:
 *          daysAgo:
 *             start_time: 1746796117175
 *             end_time: 1746709717175
 *     responses:
 *       200:
 *         description: Project posts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 latestFetchHistory:
 *                   type: object
 *                 fetchedVideos:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Failed to fetch project posts
 */


ProjectFetchPostsRouter.post('/:projectId', fetchProjectPosts)

module.exports = ProjectFetchPostsRouter;