const {
  getSources,
  getOneSource,
  getUniqueSources,
  getAdvancedSources,
  updateSource,
  updateSourceFeed,
  deleteSourceFeed,
  getCoverageOverTime,
  deleteSources,
  getCSVData,
  getDetails,
  getPostChartData,
  getSourcesCategories,
} = require("../../Controllers/Sources/index.js");
const multer = require("multer");
const upload = multer({ dest: "public/uploads/" });
const SourceRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Source
 *   description: API for managing Source
 */

/**
 * @swagger
 * /Source/getSources:
 *   get:
 *     summary: Retrieve a list of sources
 *     tags: [Source]
 *     responses:
 *       200:
 *         description: A list of sources
 *       500:
 *         description: Internal server error
 *       304:
 *         description: Internal server error
 */
SourceRouter.get("/getSources", getSources);

/**
 * @swagger
 * /Source/getOneSource/{sid}:
 *   get:
 *     summary: Retrieve a single source by ID
 *     tags: [Source]
 *     parameters:
 *       - name: sid
 *         in: path
 *         required: true
 *         description: The ID of the source to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A single source
 *       404:
 *         description: Source not found
 *       500:
 *         description: Internal server error
 */
SourceRouter.get("/getOneSource/:sid", getOneSource);

// /**
//  * @swagger
//  * /Source/getUniqueSources:
//  *   get:
//  *     summary: Retrieve a list of unique sources
//  *     tags: [Source]
//  *     responses:
//  *       200:
//  *         description: A list of unique sources
//  *       500:
//  *         description: Internal server error
//  */
// SourceRouter.get("/getUniqueSources", getUniqueSources);

/**
 * @swagger
 * /Source/getSourcesCategories:
 *   get:
 *     summary: Retrieve a list of source categories
 *     tags: [Source]
 *     responses:
 *       200:
 *         description: A list of source categories
 *       500:
 *         description: Internal server error
 */
SourceRouter.get("/getSourcesCategories", getSourcesCategories);

/**
 * @swagger
 * /Source/getAdvancedSources:
 *   post:
 *     summary: Retrieve advanced sources with pagination and filtering
 *     tags: [Source]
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
 *               searchValue:
 *                 type: string
 *                 example: "test"
 *               sortKey:
 *                 type: string
 *                 enum: [total_post, total_feed, total_post_last_week]
 *               sortDirection:
 *                 type: string
 *                 enum: [ascending, descending]
 *     responses:
 *       200:
 *         description: A list of advanced sources
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getAdvancedSources", getAdvancedSources);

/**
 * @swagger
 * /Source/update:
 *   post:
 *     summary: Update a source
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               source_id:
 *                 type: string
 *                 example: "654d5d5d5d5d5d5d5d5d5d5d"
 *               label:
 *                 type: string
 *                 example: "test"
 *               domain:
 *                 type: string
 *                 example: "test"
 *               urls:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["wwww.test.com", "wwww.test2.com"]
 *               service:
 *                 type: string
 *                 example: "test"
 *               category:
 *                 type: string
 *                 example: "test"
 *               subcategory:
 *                 type: string
 *                 example: "test"
 *               primary_language:
 *                 type: string
 *                 example: "test"
 *               country:
 *                 type: string
 *                 example: "test"
 *               state:
 *                 type: string
 *                 example: "test"
 *               media_type:
 *                 type: string
 *                 example: "test"
 *     responses:
 *       200:
 *         description: Source updated successfully
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/update", upload.single("image"), updateSource);

// /**
//  * @swagger
//  * /Source/update-feed:
//  *   post:
//  *     summary: Update a source feed
//  *     tags: [Source]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               _id:
//  *                 type: string
//  *               post_url:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Source feed updated successfully
//  *       500:
//  *         description: Internal server error
//  */
// SourceRouter.post("/update-feed", upload.none(), updateSourceFeed);

// /**
//  * @swagger
//  * /Source/delete-feed/{sid}:
//  *   delete:
//  *     summary: Delete a source feed by ID
//  *     tags: [Source]
//  *     parameters:
//  *       - name: sid
//  *         in: path
//  *         required: true
//  *         description: The ID of the source feed to delete
//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:
//  *         description: Source feed deleted successfully
//  *       500:
//  *         description: Internal server error
//  */
// SourceRouter.delete("/delete-feed/:sid", deleteSourceFeed);

/**
 * @swagger
 * /Source/delete:
 *   delete:
 *     summary: Delete multiple sources
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sids:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Sources deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
SourceRouter.delete("/delete", deleteSources);

/**
 * @swagger
 * /Source/getCSVData:
 *   post:
 *     summary: Retrieve CSV data for sources
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchValue:
 *                 type: string
 *     responses:
 *       200:
 *         description: CSV data retrieved successfully
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getCSVData", getCSVData);

/**
 * @swagger
 * /Source/getDetails:
 *   post:
 *     summary: Retrieve details of a source
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Source details retrieved successfully
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getDetails", getDetails);

/**
 * @swagger
 * /Source/getPostChartData:
 *   post:
 *     summary: Retrieve post chart data for a source
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               interval:
 *                 type: string
 *                 enum: [1d, 1w, 1m, 1y]
 *               id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Post chart data retrieved successfully
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getPostChartData", getPostChartData);

/**
 * @swagger
 * /Source/coverageOverTime:
 *   post:
 *     summary: Retrieve coverage over time for a specific source
 *     tags: [Source]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Coverage data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     lineData:
 *                       type: object
 *                     pieData:
 *                       type: object
 *                     barData:
 *                       type: object
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalPosts:
 *                           type: integer
 *                         lastWeekPosts:
 *                           type: integer
 *                         totalFeeds:
 *                           type: integer
 *       404:
 *         description: Source not found
 *       500:
 *         description: Internal server error
 */

SourceRouter.post("/coverageOverTime", getCoverageOverTime);

module.exports = SourceRouter;