const {
  getTweetCounts,
} = require("../../Controller/tweetCountsController");
const { isAuthenticated } = require("../../Middleware/isAuthenticated");
const tweetCountsRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Tweet Counts
 *   description: API for managing Tweet Counts
 */

/**
 * @swagger
 * /tweetcounts/getTweetCounts:
 *   get:
 *     summary: Retrieve tweet counts
 *     tags: [Tweet Counts]
 *     responses:
 *       200:
 *         description: A list of tweet counts
 *       500:
 *         description: Server error
 */

tweetCountsRouter.get(
  "/getTweetCounts",
  isAuthenticated,
  getTweetCounts
);
module.exports = tweetCountsRouter;