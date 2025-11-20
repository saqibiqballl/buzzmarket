// @ts-nocheck
/* eslint-disable no-underscore-dangle */
require("dotenv").config();
const socialmediaposts = require("../../Models/post/index");
// API routes for social media posts
// const {
//     fetchPosts,
//     fetchSettingPosts
// } = require("../../Controller/postController");
// const {isAuthenticated} = require("../../Middleware/isAuthenticated")
const tinfoLeakRouter = require("express").Router();


// /**
//  * @swagger
//  * tags:

//  *   name: Twitter Info

//  *   description: API for managing Twitter Info

//  */

// /**

//  * @swagger
//  * /account/tinfoleak:
//  *   get:
//  *     summary: Retrieve a list of social media posts

//  *     tags: [Twitter Info]
//  *     responses:
//  *       200:

//  *         description: A list of social media posts
//  *         content:
//  *           application/json:

//  *             schema:

//  *               type: array

//  *               items:
//  *                 type: object

//  *                 properties:
//  *                   _id:

//  *                     type: string

//  *                   title:
//  *                     type: string
//  *                   content:
//  *                     type: string
//  *                   createdAt:

//  *                     type: string

//  *                     format: date-time
//  *       500:

//  *         description: Server error

//  */

tinfoLeakRouter.get('/tinfoleak', async (req, res, next) => {
  try {
    const axios = require('axios');
    const OAuth = require('oauth-1.0a');
    const crypto = require('crypto');
    const apiKey = process.env.TWITTER_CONSUMER_KEY;
    const apiSecretKey = process.env.TWITTER_CONSUMER_SECRET;
    const accessToken = process.env.TWITTER_ACCESS_TOKEN;
    const accessTokenSecret = process.env.TWITTER_ACCESS_TOKEN_SECRET;
    const oauth = OAuth({
      consumer: {
        key: apiKey,
        secret: apiSecretKey
      },
      signature_method: 'HMAC-SHA1',
      hash_function: (baseString, key) => crypto.createHmac('sha1', key).update(baseString).digest('base64'),
    });

    socialmediaposts.find({}, (err, data) => {
      if (err) {
          console.log(err);
      } else {

        res.send(data);
      }
  })

   

  } catch (e) {
    console.log(e);
    next(e);
  }

});
// Returns a page of social media posts using the given search query
// postRouter.post('/:page', fetchPosts );
module.exports = tinfoLeakRouter;