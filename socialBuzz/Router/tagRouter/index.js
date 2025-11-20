/* eslint-disable no-param-reassign */
//@ts-nocheck
// API tagRouter for partner organizations
const mongoose = require('mongoose');
const useDebug = require('debug');
const tagRouter = require('express').Router();
const UserModel = require('../../Models/user/index.js');
var customTag = require('../../Models/customTag/index.js');
const { ObjectId } = require('mongodb');
const jwt = require("jsonwebtoken");
const debug = useDebug('api');
require("dotenv").config();

/**
 * @swagger
 * tags:
 *   name: Tags
 *   description: API for managing Tags
 */

/**
 * @swagger
 * /tag/:
 *   get:
 *     summary: Get all tags for an organization
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: A list of tags
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

// Returns all of the tags for a given organization
tagRouter.get('/', async (req, res, next) => {

  try {
    const userId = req.headers.userid;
    const token = req.headers.authorization;
    if (!userId?.length > 0 || !token?.length > 0) {
      res.json({
        error: "Sorry, you are not a logged-in user",
        authError: true
      });
    } else {
      jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (error, decoded) => {
        if (error) {
          res.json({
            error: "Sorry, you are not a logged-in user",
            authError: true
          });
        } else {
          if (decoded.user._id === userId) {
            req.user = decoded.user;
            // Move the response sending outside of this else block
          } else {
            res.json({
              error: "Sorry, you are not a logged-in user",
              authError: true
            });
          }
        }

        // This part of the code is moved outside of the else block
        let tags = await customTag.find({
          organization: userId
        });
        res.status(200).send(tags);
      });
    }
  } catch (err) {
    next(err);
  }

  // Not sure if necc
  // tags.forEach((tag) => strip(tag));

});

/**
 * @swagger
 * /tag/:
 *   post:
 *     summary: Create a new tag
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Climate"
 *               color:
 *                 type: string
 *                 example: "#00FF00"
 *               description:
 *                 type: string
 *                 example: "All climate-related posts"
 *               organization:
 *                 type: string
 *                 example: "60f8c0e2b4e5c5a4e0d2a1e3"
 *               posts:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["609bda561d1b2a3456789123"]
 *               resources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                       example: "Climate Report 2024"
 *                     url:
 *                       type: string
 *                       example: "https://example.com/report"
 *     responses:
 *       200:
 *         description: The created tag
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */


// Posts a new tag
tagRouter.post('/', async (req, res) => {
  try {
    const userId = req.headers.userid;

    // Validate input
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Find user and validate
    const org = await mongoose.connection.client
      .db('marketradar')
      .collection("users")
      .findOne({ _id: new ObjectId(userId) });

    if (!org) {
      return res.status(404).json({ error: "User not found" });
    }

    // Parse and create tag
    const tagData = req.body
    tagData.organization = org;

    const tag = await customTag.create(tagData);
    res.status(201).json(tag);

  } catch (err) {
    console.error('Tag creation error:', err);
    res.status(500).json({ error: "Failed to create tag" });
  }
});

/**
 * @swagger
 * /tag/replace:
 *   put:
 *     summary: Update a tag via replacement
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tag:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *               replacementTag:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: "Climate"
 *                   color:
 *                     type: string
 *                     example: "#00FF00"
 *                   description:
 *                     type: string
 *                     example: "All climate-related posts"
 *                   organization:
 *                     type: string
 *                     example: "60f8c0e2b4e5c5a4e0d2a1e3"
 *                   posts:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["609bda561d1b2a3456789123"]
 *                   resources:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         title:
 *                           type: string
 *                           example: "Climate Report 2024"
 *                         url:
 *                           type: string
 *                           example: "https://example.com/report"
 *     responses:
 *       200:
 *         description: Tag updated successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Tag not found
 *       500:
 *         description: Internal server error
 */


// Update a tag via replacement
tagRouter.put('/replace', async (req, res) => {
  const {
    tag,
    replacementTag
  } = req.body;
  const _id = tag._id;
  const replacement = replacementTag;
  if (typeof tag._id !== 'string') {
    res.status(400).send();

  }
  try {
    const result = await customTag.replaceOne({
      _id
    }, replacement);
    if (result.modifiedCount === 0) {
      res.status(404).send();

    }
    res.status(200).send();
  } catch (err) {
    debug(`${err}`);
    res.status(500).send();
  }
});


/**
 * @swagger
 * /tag/delete:
 *   delete:
 *     summary: Delete a tag
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *                 example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     responses:
 *       200:
 *         description: Tag deleted successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Tag not found
 *       500:
 *         description: Internal server error
 */
// Deletes a tag
tagRouter.delete('/delete', async (req, res) => {
  const {
    _id
  } = req.body;
  if (typeof _id !== 'string') {
    res.status(400).send();

  }
  try {
    const result = await customTag.deleteOne({
      _id
    });
    if (result.deletedCount === 0) {
      res.status(404).send();
      return;
    }
    res.status(200).send();
  } catch (err) {
    debug(`${err}`);
    res.status(500).send();
  }
});

/**
 * @swagger
 * /tag/deleteAll:
 *   delete:
 *     summary: Delete multiple tags
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: string
 *               example: ["64b8d0b9b9b9b9b9b9b9b9b9"]
 *     responses:
 *       200:
 *         description: Tags deleted successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: No tags found to delete
 *       500:
 *         description: Internal server error
 */

// Deletes a tag
tagRouter.delete('/deleteAll', async (req, res) => {
  const ids = req.body.map((tags) => tags);
  if (ids.length === 0) {
    res.status(400).send();

  }
  try {
    const result = await customTag.deleteMany({
      _id: {
        $in: ids,
      },
    });
    if (result.deletedCount === 0) {
      res.status(404).send();

    }
    res.status(200).send();
  } catch (err) {
    debug(`${err}`);
    res.status(500).send();
  }
});

module.exports = tagRouter;