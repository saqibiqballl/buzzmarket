const {
  getTweetCountsKeywords,
  createTweetCountsKeywords,
  deleteTweetCountsKeywords
} = require("../../Controller/tweetCountsKeywordsController");
const { isAuthenticated } = require("../../Middleware/isAuthenticated");
const tweetCountsKeywordsRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Tweet Counts Keywords
 *   description: API for managing Tweet Counts Keywords
 */

/**
 * @swagger
 * /tweetcountskeywords/createtweetcountskeywords:
 *   post:
 *     summary: Create a new tweet counts keyword
 *     tags: [Tweet Counts Keywords]
 *     description: Create a new tweet counts keyword
 *     parameters:
 *       - name: query
 *         in: body
 *         required: true
 *         description: The keyword to be created
 *         schema:
 *           type: object
 *           properties:
 *             query:
 *               type: string
 *               example: "ag inputs"
 *     responses:
 *       200:
 *         description: Settings created successfully
 *       500:
 *         description: Internal server error
 */
tweetCountsKeywordsRouter.post(
  "/createtweetcountskeywords",
  isAuthenticated,
  createTweetCountsKeywords
);

/**
 * @swagger
 * /tweetcountskeywords/gettweetcountskeywords:
 *   get:
 *     summary: Retrieve all tweet counts keywords
 *     tags: [Tweet Counts Keywords]
 *     description: Retrieve all tweet counts keywords
 *     responses:
 *       200:
 *         description: A list of tweet counts keywords
 *       500:
 *         description: Internal server error
 */
tweetCountsKeywordsRouter.get(
  "/gettweetcountskeywords",
  isAuthenticated,
  getTweetCountsKeywords
);

/**
 * @swagger
 * /tweetcountskeywords/delete:
 *   post:
 *     summary: Delete a tweet counts keyword by ID
 *     tags: [Tweet Counts Keywords]
 *     description: Delete a tweet counts keyword by ID
 *     parameters:
 *       - name: id
 *         in: body
 *         required: true
 *         description: The ID of the keyword to be deleted
 *         schema:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     responses:
 *       200:
 *         description: Delete Query successfully
 *       500:
 *         description: Internal server error
 */
tweetCountsKeywordsRouter.post(
  "/delete",
  isAuthenticated,
  deleteTweetCountsKeywords
);

module.exports = tweetCountsKeywordsRouter;