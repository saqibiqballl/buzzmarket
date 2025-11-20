const {

    getFetchHistory,
    getSingleFetchHistory
    
} = require("../../Controller/fetchHistoryController");
const {
    isAuthenticated
} = require("../../Middleware/isAuthenticated.js");
const fetchHistoryRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Fetch History
 *   description: API for managing Fetch History
 */

/**
 * @swagger
 * /fetchhistory/getfetchhistory:
 *   post:
 *     tags: [Fetch History]
 *     summary: Get fetch history by fetchSettingId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fetchSettingId:
 *                 type: string
 *                 example: "60d1d1d1d1d1d1d1d1d1d1d1"
 *                 description: The ID of the fetch setting to retrieve history for.
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *                 description: The number of items to retrieve.
 *               page:
 *                 type: integer
 *                 example: 1
 *                 description: The page number to retrieve.
 *               from:
 *                 type: string
 *                 example: "2021-01-01T00:00:00.000Z"
 *                 description: The start date to retrieve history for.
 *               to:
 *                 type: string
 *                 example: "2021-01-31T23:59:59.999Z"
 *                 description: The end date to retrieve history for.
 *     responses:
 *       200:
 *         description: Successfully retrieved fetch history.
 *       400:
 *         description: Bad request, fetchSettingId not provided or invalid.
 */
fetchHistoryRouter.post("/getfetchhistory", isAuthenticated, getFetchHistory);

/**
 * @swagger
 * /fetchhistory/getsinglefetchhistory:
 *   post:
 *     tags: [Fetch History]
 *     summary: Get single fetch history by ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 example: "60d1d1d1d1d1d1d1d1d1d1d1"
 *                 description: The ID of the fetch history to retrieve.
 *     responses:
 *       200:
 *         description: Successfully retrieved single fetch history.
 *       400:
 *         description: Bad request, ID not provided or invalid.
 */
fetchHistoryRouter.post("/getsinglefetchhistory", isAuthenticated, getSingleFetchHistory);

module.exports = fetchHistoryRouter;