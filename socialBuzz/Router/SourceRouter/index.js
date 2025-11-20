const {
    CreateSources,
    getSources,
    getOneSource
} = require("../../Controller/SourceController");
const SourceRouter = require("express").Router();

// /**
//  * @swagger
//  * tags:
//  *   name: Sources
//  *   description: API for managing Sources
//  */

// /**
//  * @swagger
//  * /Source/createSource:
//  *   post:
//  *     tags: [Sources]
//  *     summary: Create a new source
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               source_id:
//  *                 type: string
//  *               domain:
//  *                 type: string
//  *               language:
//  *                 type: string
//  *               locale:
//  *                 type: string
//  *               categories:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *     responses:
//  *       200:
//  *         description: Source Added
//  *       500:
//  *         description: Error occurred
//  */
SourceRouter.post('/createSource', CreateSources);

// /**
//  * @swagger
//  * /Source/getSources:
//  *   get:
//  *     tags: [Sources]
//  *     summary: Retrieve all sources
//  *     responses:
//  *       200:
//  *         description: Sources Successfully Fetched
//  *       500:
//  *         description: Error occurred
//  */
SourceRouter.get('/getSources', getSources);

// /**
//  * @swagger
//  * /Source/getOneSource/{sid}:
//  *   get:
//  *     tags: [Sources]
//  *     summary: Retrieve a single source by ID
//  *     parameters:
//  *       - name: sid
//  *         in: path
//  *         required: true
//  *         description: The ID of the source
//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:
//  *         description: Source Successfully Fetched
//  *       500:
//  *         description: Error occurred
//  */
SourceRouter.get('/getOneSource/:sid', getOneSource);

module.exports = SourceRouter;