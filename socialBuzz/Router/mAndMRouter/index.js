const { addUserLocation } = require("../../Controller/mAndMController")
const { addLocationInSettings, wordsOccured } = require("../../Controller/mAndMController")
const modifyAndMigrationRouter = require("express").Router();
const { isAuthenticated } = require("../../Middleware/isAuthenticated");

/**
 * @swagger
 * tags:
 *   name: Modify and Migration
 *   description: API for managing Modify and Migration
 */
/**

//  * @swagger
//  * /modifyandmigration/adduserlocation:
//  *   get:
//  *     summary: Add user location
//  *     tags: [Modify and Migration]
//  *     responses:
//  *       200:
//  *         description: Successfully added user location
//  *       500:
//  *         description: Internal server error
//  */
modifyAndMigrationRouter.get("/adduserlocation", addUserLocation);

// /**
//  * @swagger
//  * /modifyandmigration/addlocationfetchsettings:
//  *   get:
//  *     summary: Add location in settings
//  *     tags: [Modify and Migration]
//  *     responses:
//  *       200:
//  *         description: Successfully added location in settings
//  *       500:
//  *         description: Internal server error
//  */

modifyAndMigrationRouter.get("/addlocationfetchsettings", addLocationInSettings);

/**
 * @swagger
 * /modifyandmigration/keywordscount:
 *   post:
 *     summary: Count occurrences of keywords in posts
 *     tags: [Modify and Migration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               posts:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["663c590b03ac4bfe733482f9"]
 *     responses:
 *       200:
 *         description: Successfully counted keywords
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */

modifyAndMigrationRouter.post("/keywordscount", wordsOccured);

module.exports = modifyAndMigrationRouter;