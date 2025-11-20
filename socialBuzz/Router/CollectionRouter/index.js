const {
    createCollection,
    deleteCollection,
    updateCollection,
    getCollections,
    getOneCollection
} = require("../../Controller/CollectionController");

const CollectionRouter = require("express").Router();

// /**
//  * @swagger
//  * tags:
//  *   name: Collections
//  *   description: API for managing collections
//  */

// /**
//  * @swagger
//  * /Collection/createCollection:
//  *   post:
//  *     summary: Create a new collection
//  *     tags: [Collections]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               name:
//  *                 type: string
//  *                 example: "My Collection"
//  *               description:
//  *                 type: string
//  *                 example: "Description of my collection"
//  *               sources:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *                   example: ["60d1d1d1d1d1d1d1d1d1d1d1"]
//  *     responses:
//  *       200:
//  *         description: Collection created successfully
//  *       500:
//  *         description: Internal server error
//  */
CollectionRouter.post('/createCollection', createCollection);

// /**
//  * @swagger
//  * /Collection/updateCollection/{Cid}:
//  *   post:
//  *     summary: Update an existing collection
//  *     tags: [Collections]
//  *     parameters:
//  *       - in: path
//  *         name: Cid
//  *         required: true
//  *         description: ID of the collection to update
//  *         schema:
//  *           type: string
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             additionalProperties: true
//  *     responses:
//  *       200:
//  *         description: Collection updated successfully
//  *       404:
//  *         description: Collection not found
//  *       500:
//  *         description: Internal server error
//  */
CollectionRouter.post('/updateCollection/:Cid', updateCollection);

// /**
//  * @swagger
//  * /Collection/getCollections:
//  *   get:
//  *     summary: Fetch all collections
//  *     tags: [Collections]
//  *     responses:
//  *       200:
//  *         description: Collections fetched successfully
//  *       500:
//  *         description: Internal server error
//  */
CollectionRouter.get('/getCollections', getCollections);

// /**
//  * @swagger
//  * /Collection/getOneCollection/{Cid}:
//  *   get:
//  *     summary: Fetch a single collection by ID
//  *     tags: [Collections]
//  *     parameters:
//  *       - in: path
//  *         name: Cid
//  *         required: true
//  *         description: ID of the collection to fetch
//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:
//  *         description: Collection fetched successfully
//  *       404:
//  *         description: Collection not found
//  *       500:
//  *         description: Internal server error
//  */
CollectionRouter.get('/getOneCollection/:Cid', getOneCollection);

// /**
//  * @swagger
//  * /Collection/deleteCollection/{Cid}:
//  *   delete:
//  *     summary: Delete a collection
//  *     tags: [Collections]
//  *     parameters:
//  *       - in: path
//  *         name: Cid
//  *         required: true
//  *         description: ID of the collection to delete
//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:
//  *         description: Collection deleted successfully
//  *       404:
//  *         description: Collection not found
//  *       500:
//  *         description: Internal server error
//  */
CollectionRouter.delete('/deleteCollection/:Cid', deleteCollection);

module.exports = CollectionRouter;