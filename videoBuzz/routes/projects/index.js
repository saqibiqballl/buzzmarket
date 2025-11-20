const ProjectsRouter = require("express").Router();
const ProjectsController = require("../../controllers/projects");

/**
 * @swagger
 * /projects/list:
 *   get:
 *     summary: Get a list of all projects (name and ID)
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: List of projects retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       label:
 *                         type: string
 *                         description: Project name
 *                         example: "My Project"
 *                       value:
 *                         type: string
 *                         description: Project ID
 *                         example: "507f1f77bcf86cd799439011"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   description: Error message
 *                   example: "Database connection failed"
 */

ProjectsRouter.get("/list", ProjectsController.getProjectsList);

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "New Project"
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["keyword1", "keyword2"]
 *               notKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["exclude1", "exclude2"]
 *               topics:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["topic1", "topic2"]
 *               maxResults:
 *                 type: integer
 *                 example: 100
 *               user:
 *                 type: string
 *                 example: "6813a96d4df6908e85b24795"
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["6813a96d4df6908e85b24795", "6813a96d4df6908e85b24795"]
 *     responses:
 *       201:
 *         description: Project created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: The created project object
 *                 message:
 *                   type: string
 *                   example: "Project Created Successfully"
 *       400:
 *         description: Bad request due to invalid input or server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation error or other issue"
 */

ProjectsRouter.post("/", ProjectsController.createProject);

/**
 * @swagger
 * /projects/all:
 *   post:
 *     summary: Get a list of all projects
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchKey:
 *                 type: string
 *                 example: ""
 *     responses:
 *       200:
 *         description: Projects retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     description: Project object
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.post("/all", ProjectsController.getAllProjects);

/**
 * @swagger
 * /projects/{id}:
 *   post:
 *     summary: Duplicate an existing project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to duplicate
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["6813a96d4df6908e85b24795", "6813a96d4df6908e85b24795"]
 *     responses:
 *       201:
 *         description: Project duplicated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: The duplicated project object
 *                 message:
 *                   type: string
 *                   example: "Project Copied Successfully"
 *       404:
 *         description: Project not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       500:
 *         description: Server error while duplicating the project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.post("/:id", ProjectsController.duplicateProject);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     summary: Get a project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to retrieve
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Project retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: Project object
 *       404:
 *         description: Project not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.get("/:id", ProjectsController.getProjectById);

/**
 * @swagger
 * /projects/{id}:
 *   put:
 *     summary: Update a project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to update
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Updated Project"
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["keyword1", "keyword2"]
 *               notKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["exclude1", "exclude2"]
 *               topics:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["topic1", "topic2"]
 *               maxResults:
 *                 type: integer
 *                 example: 100
 *               user:
 *                 type: string
 *                 example: "6813a96d4df6908e85b24795"
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["6813a96d4df6908e85b24795", "6813a96d4df6908e85b24795"]
 *     responses:
 *       200:
 *         description: Project updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Project Updated Successfully"
 *                 data:
 *                   type: object
 *                   description: Updated project object
 *       404:
 *         description: Project not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 */

ProjectsRouter.put("/:id", ProjectsController.updateProject);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     summary: Delete a project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to delete
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Project deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Project deleted successfully"
 *       404:
 *         description: Project not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */


ProjectsRouter.delete("/:id", ProjectsController.deleteProject);

/**
 * @swagger
 * /projects/videos/{id}:
 *   post:
 *     summary: Get videos by project ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to fetch videos for
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 example: 1
 *               pageSize:
 *                 type: integer
 *                 example: 5
 *               sortBy:
 *                 type: string
 *                 example: "views ,likes, comments, favorites"
 *               searchValue:
 *                 type: string
 *                 example: ""
 *               from:
 *                 type: string
 *                 example: ""
 *               to:
 *                 type: string
 *                 example: ""
 *               byUpload:
 *                 type: string
 *                 example: "today, last_hour, this_week, this_month, this_year"
 *               channelId:
 *                 type: string
 *                 example: ""
 *             example:
 *               page: 1
 *               pageSize: 5
 *               sortBy: "views"
 *               searchValue: ""
 *               from: "2025-04-30T19:00:00.000Z"
 *               to: "2025-05-17T18:59:59.999Z"
 *               byUpload: "today"
 *               channelId: "UCYO_jab_esuFRV4b17AJtAw"
 *     responses:
 *       200:
 *         description: Successfully fetched project videos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Project videos fetched successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       videoId:
 *                         type: string
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       thumbnails:
 *                         type: object
 *                         properties:
 *                           default:
 *                             type: object
 *                             properties:
 *                               url:
 *                                 type: string
 *       400:
 *         description: Invalid request body
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid request body"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.post("/videos/:id", ProjectsController.getVideosByProjectId);

/**
 * @swagger
 * /projects/videos/stats/{id}:
 *   get:
 *     summary: Get video statistics for a project by project ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to fetch video statistics for
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: page
 *         required: false
 *         description: Page number for pagination
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         required: false
 *         description: Number of results per page
 *         schema:
 *           type: integer
 *           default: 5
 *       - in: query
 *         name: searchValue
 *         required: false
 *         description: Search term for filtering videos by title
 *         schema:
 *           type: string
 *       - in: query
 *         name: most
 *         required: false
 *         description: Type of statistic to fetch (views, likes, comments, favorites)
 *         schema:
 *           type: string
 *           enum: [views, likes, comments, favorites]
 *           example: "views"
 *     responses:
 *       200:
 *         description: Successfully fetched video statistics for the project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Project video statistics fetched successfully"
 *                 stats:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       videoId:
 *                         type: string
 *                       count:
 *                         type: integer
 *                         description: The count of views/likes/comments/favorites for the video
 *                       title:
 *                         type: string
 *                         description: The title of the video
 *                       thumbnailUrl:
 *                         type: string
 *                         description: The URL of the video's thumbnail
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 100
 *                     totalPages:
 *                       type: integer
 *                       example: 20
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     pageSize:
 *                       type: integer
 *                       example: 5
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid request parameters"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.get("/videos/stats/:id", ProjectsController.getVideoStatsByProjectId);

/**
 * @swagger
 * /projects/videos/analytics/{id}:
 *   get:
 *     summary: Get video analytics for a project by project ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to fetch video analytics for
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: searchValue
 *         required: false
 *         description: Search term for filtering videos by title
 *         schema:
 *           type: string
 *       - in: query
 *         name: most
 *         required: false
 *         description: Type of statistics to fetch (e.g., views, likes, comments, favorites)
 *         schema:
 *           type: string
 *           enum: [views, likes, comments, favorites]
 *           example: "views"
 *     responses:
 *       200:
 *         description: Successfully fetched video analytics for the project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Video analytics fetched successfully"
 *                 analytics:
 *                   type: object
 *                   properties:
 *                     keywordCounts:
 *                       type: object
 *                       description: A breakdown of keyword occurrences in video titles/descriptions
 *                       additionalProperties:
 *                         type: integer
 *                     channelContributions:
 *                       type: object
 *                       description: Contribution per channel in terms of video count
 *                       additionalProperties:
 *                         type: integer
 *                     topPerformingVideos:
 *                       type: array
 *                       description: Top performing videos based on the selected metric
 *                       items:
 *                         type: object
 *                         properties:
 *                           videoId:
 *                             type: string
 *                             description: The ID of the video
 *                           title:
 *                             type: string
 *                             description: The title of the video
 *                           views:
 *                             type: integer
 *                             description: The number of views the video has
 *                           likes:
 *                             type: integer
 *                             description: The number of likes the video has
 *                           comments:
 *                             type: integer
 *                             description: The number of comments on the video
 *                     topicBreakdown:
 *                       type: object
 *                       description: Breakdown of videos by topics
 *                       additionalProperties:
 *                         type: integer
 *                     videoLengthAnalysis:
 *                       type: object
 *                       description: Breakdown of videos by their lengths (e.g., short, medium, long)
 *                       additionalProperties:
 *                         type: integer
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid request parameters"
 *       404:
 *         description: No videos found for this project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No videos found for this project."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.get('/videos/analytics/:id', ProjectsController.getVideoAnalyticsByProjectId);

/**
 * @swagger
 * /projects/videos/analytics/{id}/{analytics}:
 *   get:
 *     summary: Get specific video analytics for a project by project ID and analytics type
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the project to fetch video analytics for
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *       - in: path
 *         name: analytics
 *         required: true
 *         description: Type of analytics to fetch (e.g., 'trends' or 'engagement')
 *         schema:
 *           type: string
 *           enum: [trends, engagement]
 *           example: "trends"
 *       - in: query
 *         name: year
 *         required: false
 *         description: The year for the analytics (defaults to current year)
 *         schema:
 *           type: integer
 *           example: 2023
 *       - in: query
 *         name: month
 *         required: false
 *         description: The month for the analytics (defaults to current month)
 *         schema:
 *           type: integer
 *           example: 5
 *     responses:
 *       200:
 *         description: Successfully fetched the requested video analytics for the project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: The result of the requested analytics (e.g., trends or engagement)
 *       400:
 *         description: Invalid analytics type or parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid analytics type"
 *       404:
 *         description: No data found for the given project ID and analytics type
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No data found for this project with the given analytics type."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

ProjectsRouter.get('/videos/analytics/:id/:analytics', ProjectsController.getVideoAnalyticsByProjectIdByDate);

module.exports = ProjectsRouter;