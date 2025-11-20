const {
  createCollection,
  deleteCollection,
  updateCollection,
  getCollections,
  getCollectionSources,
  getAdvancedCollections,
} = require("../../Controllers/Collection");
const CollectionRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Collection
 *   description: API for managing Collection
 */


/**
 * @swagger
 * /Collection/createCollection:
 *   post:
 *     summary: Create a new collection
 *     tags: [Collection]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               sourceIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             name: "test2"
 *             description: "test2"
 *             sourceIds:
 *               - "6807ed7c1ee8123826a67cc5"
 *             rolesIds:
 *               - "66e07965805c7412bc58bab0"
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
 *     tags: [Collection]
 *     parameters:
 *       - in: path
 *         name: Cid
 *         required: true
 *         description: ID of the collection to update
 *         schema:
 *           type: string
 *         example:
 *           "681c3d618f405fc6c452aee6"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               sourceIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             name: "test2"
 *             description: "test2"
 *             sourceIds:
 *               - "6807ed7c1ee8123826a67cc5"
 *             rolesIds:
 *               - "66e07965805c7412bc58bab0"
 *     responses:
 *       200:
 *         description: Collection created successfully
 *       500:
 *         description: Internal server error
 */

CollectionRouter.post("/updateCollection/:Cid", updateCollection);

/**
 * @swagger
 * /Collection/getCollections:
 *   post:
 *     summary: Get all collections
 *     tags: [Collection]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchKey:
 *                 type: string
 *     responses:
 *       200:
 *         description: Collections fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getCollections", getCollections);

/**
 * @swagger
 * /Collection/deleteCollection/{Cid}:
 *   delete:
 *     summary: Delete a collection
 *     tags: [Collection]
 *     parameters:
 *       - in: path
 *         name: Cid
 *         required: true
 *         description: ID of the collection to delete
 *         schema:
 *           type: string
 *         example:
 *           "681c3d618f405fc6c452aee6"
 *     responses:
 *       200:
 *         description: Collection deleted successfully
 *       404:
 *         description: No such Collection Found
 *       500:
 *         description: Internal server error
 */
CollectionRouter.delete("/deleteCollection/:Cid", deleteCollection);

/**
 * @swagger
 * /Collection/getCollectionSources:
 *   post:
 *     summary: Get sources for a specific collection
 *     tags: [Collection]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               pageSize:
 *                 type: number
 *               page:
 *                 type: number
 *               searchValue:
 *                 type: string
 *           example:
 *             id: "681c3d618f405fc6c452aee6"
 *             pageSize: 10
 *             page: 1
 *             searchValue: ""
 *     responses:
 *       200:
 *         description: Sources fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getCollectionSources", getCollectionSources);

/**
 * @swagger
 * /Collection/getAdvancedCollections:
 *   post:
 *     summary: Get advanced collections
 *     tags: [Collection]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pageSize:
 *                 type: number
 *               page:
 *                 type: number
 *               searchValue:
 *                 type: string
 *           example:
 *             pageSize: 10
 *             page: 1
 *             searchValue: ""
 *     responses:
 *       200:
 *         description: Advanced collections fetched successfully
 *       500:
 *         description: Internal server error
 */
CollectionRouter.post("/getAdvancedCollections", getAdvancedCollections);

module.exports = CollectionRouter;