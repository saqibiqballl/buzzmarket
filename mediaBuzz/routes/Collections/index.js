const {
  createCollection,
  deleteCollection,
  updateCollection,
  getCollections,
  getOneCollection,
  getCollectionsWithSources,
  getChartData,
  getCollectionSources,
  getCSVData,
  getAdvancedCollections,
} = require("../../Controllers/Collection");
// const { isAuthenticated } = require("../../../socialBuzz/Middleware/isAuthenticated");

const CollectionRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Collections
 *   description: API for managing Collections
 */

/**
 * @swagger
 * /Collection/createCollection:
 *   post:
 *     summary: Create a new collection
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Test Collection"
 *               description:
 *                 type: string
 *                 example: "This is a test collection"
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["66e07965805c7412bc58bab0"]
 *               sources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     domain_name:
 *                       type: string
 *                       example: "test.com"
 *                     source_id:
 *                       type: string
 *                       example: "654d2b3c2b3c2b3c2b3c2b3c"
 *     responses:
 *       200:
 *         description: Collection created successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/createCollection", createCollection);

/**
 * @swagger
 * /Collection/updateCollection/{Cid}:
 *   post:
 *     summary: Update an existing collection
 *     tags: [Collections]
 *     parameters:
 *       - in: path
 *         name: Cid
 *         required: true
 *         description: Collection ID
 *         example: "654d2b3c2b3c2b3c2b3c2b3c"
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Test Collection"
 *               description:
 *                 type: string
 *                 example: "This is a test collection"
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["66e07965805c7412bc58bab0"]
 *               sources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     domain_name:
 *                       type: string
 *                       example: "test.com"
 *                     source_id:
 *                       type: string
 *                       example: "654d2b3c2b3c2b3c2b3c2b3c"
 *     responses:
 *       200:
 *         description: Collection updated successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/updateCollection/:Cid", updateCollection);

/**
 * @swagger
 * /Collection/getCollections:
 *   post:
 *     summary: Get all collections
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchKey:
 *                 type: string
 *                 example: "test"
 *     responses:
 *       200:
 *         description: Collections fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getCollections", getCollections);

/**
 * @swagger
 * /Collection/getCollectionsWithSources:
 *   get:
 *     summary: Get collections with sources
 *     tags: [Collections]
 *     responses:
 *       200:
 *         description: Collections fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.get("/getCollectionsWithSources", getCollectionsWithSources);

/**
 * @swagger
 * /Collection/getOneCollection/{Cid}:
 *   get:
 *     summary: Get a single collection by ID
 *     tags: [Collections]
 *     parameters:
 *       - in: path
 *         name: Cid
 *         required: true
 *         description: Collection ID
 *         example: "654d2b3c2b3c2b3c2b3c2b3c"
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Collection fetched successfully
 *       404:
 *         description: Collection not found
 *       500:
 *         description: Internal server error
 */
CollectionRouter.get("/getOneCollection/:Cid", getOneCollection);

/**
 * @swagger
 * /Collection/deleteCollection/{Cid}:
 *   delete:
 *     summary: Delete a collection by ID
 *     tags: [Collections]
 *     parameters:
 *       - in: path
 *         name: Cid
 *         required: true
 *         description: Collection ID
 *         example: "654d2b3c2b3c2b3c2b3c2b3c"
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Collection deleted successfully
 *       404:
 *         description: Collection not found
 *       500:
 *         description: Internal server error
 */
CollectionRouter.delete("/deleteCollection/:Cid", deleteCollection);

/**
 * @swagger
 * /Collection/getChartData:
 *   post:
 *     summary: Get chart data for a collection
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               interval:
 *                 type: string
 *                 example: "1d, 1w, 1m, 1y"
 *               id:
 *                 type: string
 *                 example: "654d2b3c2b3c2b3c2b3c2b3c"
 *     responses:
 *       200:
 *         description: Chart data fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getChartData", getChartData);

/**
 * @swagger
 * /Collection/getCollectionSources:
 *   post:
 *     summary: Get sources for a collection
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 example: "654d2b3c2b3c2b3c2b3c2b3c"
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *               page:
 *                 type: integer
 *                 example: 1
 *               searchValue:
 *                 type: string
 *                 example: "test"
 *               from:
 *                 type: string
 *                 example: "2023-01-01"
 *               to:
 *                 type: string
 *                 example: "2023-12-31"
 *               sortField:
 *                 type: string
 *                 example: "total_posts"
 *               sortOrder:
 *                 type: string
 *                 example: "ascending, descending"
 *     responses:
 *       200:
 *         description: Sources fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getCollectionSources", getCollectionSources);

/**
 * @swagger
 * /Collection/getCSVData:
 *   post:
 *     summary: Get CSV data for a collection
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchValue:
 *                 type: string
 *                 example: "test"
 *               from:
 *                 type: string
 *                 example: "2023-01-01"
 *               to:
 *                 type: string
 *                 example: "2023-12-31"
 *               collection_id:
 *                 type: string
 *                 example: "654d2b3c2b3c2b3c2b3c2b3c"
 *     responses:
 *       200:
 *         description: CSV data fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getCSVData", getCSVData);

/**
 * @swagger
 * /Collection/getAdvancedCollections:
 *   post:
 *     summary: Get advanced collections
 *     tags: [Collections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pageSize:
 *                 type: integer
 *               page:
 *                 type: integer
 *               searchValue:
 *                 type: string
 *                 example: "test"
 *               from:
 *                 type: string
 *                 example: "2023-01-01"
 *               to:
 *                 type: string
   *                 example: "2023-12-31"
 *     responses:
 *       200:
 *         description: Advanced collections fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getAdvancedCollections", getAdvancedCollections);

module.exports = CollectionRouter;