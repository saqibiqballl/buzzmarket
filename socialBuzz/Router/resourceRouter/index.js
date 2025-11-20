const { isAuthenticated } = require("../../Middleware/isAuthenticated.js");
const resourceRouter = require("express").Router();
const {
    getPage,
    createResource,
    deleteResource,
    updateResource,
    getRelevantResources
} = require("../../Controller/resourceController/index.js");

// /**
//  * @swagger
//  * tags:
//  *   name: Resource 
//  *   description: API for managing Resource
//  */
// // API routes for resources

// /**
//  * @swagger
//  * /resource/{page}:
//  *   post:
//  *     tags: [Resource]
//  *     summary: Returns a page of resource posts using the given search query
//  *     parameters:
//  *       - in: path
//  *         name: page
//  *         required: true
//  *         description: Page number for pagination
//  *         schema:
//  *           type: integer
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               search:
//  *                 type: string
//  *               dates:
//  *                 type: object
//  *                 properties:
//  *                   from:
//  *                     type: string
//  *                     format: date
//  *                   to:
//  *                     type: string
//  *                     format: date
//  *               topic:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: A page of resource posts
//  *       400:
//  *         description: Invalid request
//  *       500:
//  *         description: Internal server error
//  */
resourceRouter.post('/:page', getPage);

// /**
//  * @swagger
//  * /resource/:
//  *   post:
//  *     tags: [Resource]
//  *     summary: Creates a new Resource
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               userId:
//  *                 type: string
//  *               title:
//  *                 type: string
//  *               content:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Resource created successfully
//  *       400:
//  *         description: Invalid request
//  *       500:
//  *         description: Internal server error
//  */
resourceRouter.post('/', isAuthenticated, createResource);

// /**
//  * @swagger
//  * /resource/:
//  *   delete:
//  *     tags: [Resource]
//  *     summary: Deletes a resource given URL
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               url:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Resource deleted successfully
//  *       400:
//  *         description: Invalid request
//  *       404:
//  *         description: Resource not found
//  *       500:
//  *         description: Internal server error
//  */

resourceRouter.delete('/', deleteResource);

// /**
//  * @swagger
//  * /resource/:
//  *   put:
//  *     tags: [Resource]
//  *     summary: Update a resource via replacement
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               url:
//  *                 type: string
//  *               replacementResource:
//  *                 type: object
//  *     responses:
//  *       200:
//  *         description: Resource updated successfully
//  *       400:
//  *         description: Invalid request
//  *       404:
//  *         description: Resource not found
//  *       500:
//  *         description: Internal server error
//  */
resourceRouter.put('/', updateResource);

// /**
//  * @swagger
//  * /resource/relevant-resources:
//  *   post:
//  *     tags: [Resource]
//  *     summary: Get relevant resources for a given post ID
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               id:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Relevant resources retrieved successfully
//  *       400:
//  *         description: Invalid request
//  *       404:
//  *         description: Post not found
//  *       500:
//  *         description: Internal server error
//  */
resourceRouter.post('/relevant-resources', getRelevantResources);

module.exports = resourceRouter;
