const {
    getContents,
    getPostsPerWeek,
    getFilteredContents,
    getAdvancedStories,
} = require("../../Controllers/Content");
const { getFilteredElasticContents } = require("../../Controllers/ElasticSearch");

const ContentRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Content
 *   description: API for managing Content
 */

ContentRouter.get('/getTopTen', getContents);

// /**
//  * @swagger
//  * /Content/getPostsPerWeek:
//  *   post:
//  *     summary: Retrieve the number of posts per week
//  *     tags: [Content]
//  *     responses:
//  *       200:
//  *         description: A list of sources with posts per week
//  *       500:
//  *         description: Internal server error
//  */
ContentRouter.post('/getPostsPerWeek', getPostsPerWeek);

// /**
//  * @swagger
//  * /Content/getFilteredContents:
//  *   post:
//  *     summary: Retrieve filtered contents based on parameters
//  *     tags: [Content]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               searchTerms:
//  *                 type: array
//  *                 items:
//  *                   type: object
//  *                   properties:
//  *                     word:
//  *                       type: string
//  *                     op:
//  *                       type: string
//  *               limit:
//  *                 type: integer
//  *               page:
//  *                 type: integer
//  *     responses:
//  *       200:
//  *         description: A list of filtered contents
//  *       500:
//  *         description: Internal server error
//  */
ContentRouter.post('/getFilteredContents', getFilteredContents);

/**
 * @swagger
 * /Content/getFilteredElasticContents:
 *   post:
 *     summary: Retrieve filtered contents from Elasticsearch
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               all_words:
 *                 type: string
 *                 example: "test"
 *               exact_phrase:
 *                 type: string
 *                 example: "test"
 *               any_words:
 *                 type: string
 *                 example: "test"
 *               none_words:
 *                 type: string
 *                 example: "test"
 *               advanceSearch:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     word:
 *                       type: string
 *                       example: "test"
 *                     op:
 *                       type: string
 *                       example: "AND, OR, NOT"
 *               searchableFields:
 *                 type: array
 *                 items:
 *                   type: string
 *                   example: "title, description"
 *               source:
 *                 type: array
 *                 items:
 *                   type: string
 *                   example: "test.com"
 *               from:
 *                 type: string
 *                 example: "2023-01-01"
 *               to:
 *                 type: string
 *                 example: "2023-12-31"
 *               pub_country:
 *                 type: string
 *                 example: "test"
 *               media_type:
 *                 type: string
 *                 example: "test"
 *               pub_state:
 *                 type: string
 *                 example: "test"
 *               limit:
 *                 type: integer
 *                 example: 10
 *               page:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: A list of filtered contents from Elasticsearch
 *       500:
 *         description: Internal server error
 */
ContentRouter.post('/getFilteredElasticContents', getFilteredElasticContents);

/**
 * @swagger
 * /Content/getAdvancedStories:
 *   post:
 *     summary: Retrieve advanced stories based on collection
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *               page:
 *                 type: integer
 *                 example: 1
 *               collection_id:
 *                 type: string
 *                 example: "all or collection id"
 *     responses:
 *       200:
 *         description: A list of advanced stories
 *       500:
 *         description: Internal server error
 */
ContentRouter.post('/getAdvancedStories', getAdvancedStories);

module.exports = ContentRouter;