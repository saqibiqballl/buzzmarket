
const mongoose = require("mongoose");
// API routes for social media posts
const {
    fetchPosts,
    fetchUsers,
    fetchSettingPosts,
    fetchMostFollow,
    fetchMostLike,
    fetchVerified,
} = require("../../Controller/postController");
const { isAuthenticated } = require("../../Middleware/isAuthenticated");
const socialmediaposts = require("../../Models/post/index.js");
const postRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: API for managing Posts
 */

/**
 * @swagger
 * /post/deleteposts:
 *   post:
 *     summary: Delete posts by setting ID
 *     tags: [Posts]
 *     description: Delete posts by setting ID
 *     parameters:
 *       - name: settingId
 *         in: body
 *         required: true
 *         description: ID of the setting to delete posts for
 *         schema:
 *           type: object
 *           properties:
 *             settingId:
 *               type: string
 *               example: "66e07965805c7412bc58bab0"
 *     responses:
 *       200:
 *         description: Successfully deleted posts
 *       400:
 *         description: Bad request
 */
postRouter.post('/deleteposts', isAuthenticated, async (req, res, next) => {
    try {
        const { settingId } = req.body;
        const result = await socialmediaposts.deleteMany({
            fetchSettingId: mongoose.Types.ObjectId(settingId)
        });

        if (result) {
            const count = result.deletedCount;
            let message = `Deleted ${count} Posts Successfully!`;
            if (count == 0) {
                message = 'There are no posts for this project.';
            }
            res.send({
                message: message,
                data: true,
                result: result
            });
        } else {
            next(result);
        }
    } catch (e) {
        next(e);
    }
});


/**
 * @swagger
 * /post/fetchsettingposts:
 *   post:
 *     summary: Fetch posts based on settings
 *     tags: [Posts]
 *     description: Fetch posts based on settings
 *     parameters:
 *       - name: fetchSettingId
 *         in: body
 *         required: true
 *         description: ID of the fetch setting
 *         schema:
 *           type: object
 *           properties:
 *             fetchSettingId:
 *               type: string
 *               example: "66e07965805c7412bc58bab0" 
 *     responses:
 *       200:
 *         description: Successfully fetched posts
 *       400:
 *         description: Bad request
 */

postRouter.post('/fetchsettingposts', isAuthenticated, fetchSettingPosts);

/**
 * @swagger
 * /post/{page}:
 *   post:
 *     summary: Returns a page of social media posts using the given search query
 *     tags: [Posts]
 *     description: Returns a page of social media posts using the given search query
 *     parameters:
 *       - name: page
 *         in: path
 *         required: true
 *         description: Page number for pagination
 *         schema:
 *           type: integer
 *           example: 0
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *               sortBy:
 *                 type: string
 *               postsPerPage:
 *                 type: integer
 *               andKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               keywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               topic:
 *                 type: array
 *                 items:
 *                   type: string
 *               platforms:
 *                 type: array
 *                 items:
 *                   type: string
 *               dates:
 *                 type: object
 *                 properties:
 *                   from:
 *                     type: string
 *                     format: date-time
 *                   to:
 *                     type: string
 *                     format: date-time
 *               retweet:
 *                 type: boolean
 *               raw:
 *                 type: object
 *               search:
 *                 type: string
 *               userlocations:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             fetchSettingId: "663c658803ac4bfe733483c5"
 *             sortBy: "recent"
 *             postsPerPage: 10
 *             andKeywords: ["all"]
 *             orKeywords: ["all"]
 *             keywords: ["all"]
 *             topic: ["all"]
 *             platforms: ["twitter"]
 *             dates:
 *               from: "1999-12-31T19:00:00.000Z"
 *               to: "2025-05-11T19:00:00.000Z"
 *             retweet: false
 *             raw:
 *               user:
 *                 verified: false
 *             search: ""
 *             userlocations: []
 *     responses:
 *       200:
 *         description: Successfully fetched posts
 *       400:
 *         description: Bad request
 */

postRouter.post('/:page', fetchPosts);

/**
 * @swagger
 * /post/users/{page}:
 *   post:
 *     summary: Returns a page of social media posts using the given search query
 *     tags: [Posts]
 *     description: Returns a page of social media posts using the given search query
 *     parameters:
 *       - name: page
 *         in: path
 *         required: true
 *         description: Page number for pagination
 *         schema:
 *           type: integer
 *           example: 0
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *               sortBy:
 *                 type: string
 *               postsPerPage:
 *                 type: integer
 *               andKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               keywords:
 *                 type: array
 *                 items:
 *                   type: string
 *               topic:
 *                 type: array
 *                 items:
 *                   type: string
 *               platforms:
 *                 type: array
 *                 items:
 *                   type: string
 *               dates:
 *                 type: object
 *                 properties:
 *                   from:
 *                     type: string
 *                     format: date-time
 *                   to:
 *                     type: string
 *                     format: date-time
 *               retweet:
 *                 type: boolean
 *               raw:
 *                 type: object
 *               search:
 *                 type: string
 *               userlocations:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             fetchSettingId: "663c658803ac4bfe733483c5"
 *             sortBy: "recent"
 *             postsPerPage: 10
 *             andKeywords: ["all"]
 *             orKeywords: ["all"]
 *             keywords: ["all"]
 *             topic: ["all"]
 *             platforms: ["twitter"]
 *             dates:
 *               from: "1999-12-31T19:00:00.000Z"
 *               to: "2025-05-11T19:00:00.000Z"
 *             retweet: false
 *             raw:
 *               user:
 *                 verified: false
 *             search: ""
 *             userlocations: []
 *     responses:
 *       200:
 *         description: Successfully fetched posts
 *       400:
 *         description: Bad request
 */

postRouter.post('/users/:page', fetchUsers);

/**
 * @swagger

 * /post/fetch/MostFollow:
 *   post:
 *     summary: Fetch most followed users
 *     tags: [Posts]
 *     description: Fetch most followed users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *                 example: "66e07965805c7412bc58bab0"
 *               sortMostFollow:
 *                 type: number
 *                 example: -1
 *     responses:
 *       200:
 *         description: Successfully fetched most followed users
 *       400:
 *         description: Bad request
 */
postRouter.post('/fetch/MostFollow', fetchMostFollow);

/**

 * @swagger
 * /post/fetch/MostLike:
 *   post:
 *     summary: Fetch most liked posts
 *     tags: [Posts]
 *     description: Fetch most liked posts
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *                 example: "66e07965805c7412bc58bab0"
 *               sortMostLike:
 *                 type: number
 *                 example: -1
 *     responses:
 *       200:
 *         description: Successfully fetched most liked posts
 *       400:
 *         description: Bad request
 */

postRouter.post('/fetch/MostLike', fetchMostLike);

/**
 * @swagger
 * /post/fetch/verified:
 *   post:
 *     summary: Fetch verified users
 *     tags: [Posts]
 *     description: Fetch verified users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *                 example: "66e07965805c7412bc58bab0"
 *               sortMostVerified:
 *                 type: number
 *                 example: -1
 *     responses:
 *       200:
 *         description: Successfully fetched verified users
 *       400:
 *         description: Bad request
 */

postRouter.post('/fetch/verified', fetchVerified);

module.exports = postRouter;
