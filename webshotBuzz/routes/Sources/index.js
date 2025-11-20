const SourceRouter = require("express").Router();
const {
  getSources,
  getAdvancedSources,
  createSource,
  updateSource,
  deleteSources,
  checkScreenshotUrl,
  getDetails
} = require("../../Controllers/Sources/index.js");
const multer = require("multer");
const upload = multer({ dest: "public/uploads/" });

/**
 * @swagger
 * tags:
 *   name: Sources
 *   description: API for managing Sources
 */

/**
 * @swagger
 * /Source/getSources:
 *   get:
 *     summary: Retrieve all sources
 *     tags: [Sources]
 *     responses:
 *       200:
 *         description: Successfully fetched sources
 *       500:
 *         description: Internal server error
 */
SourceRouter.get("/getSources", getSources);

/**
 * @swagger
 * /Source/getAdvancedSources:
 *   post:
 *     summary: Retrieve advanced sources with pagination and sorting
 *     tags: [Sources]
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
 *               sortKey:
 *                 type: string
 *               sortDirection:
 *                 type: string
 *               filters:
 *                 type: object
 *                 description: Filters based on table columns such as category, pub_country, language, etc.
 *           example:
 *             pageSize: 10
 *             page: 1
 *             searchValue: ""
 *             sortKey: "label"
 *             sortDirection: "ascending/descending"
 *             filters: {category: "Business", pub_country: "Bolivia"}
 * 
 *     responses:
 *       200:
 *         description: Successfully fetched advanced sources
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getAdvancedSources", getAdvancedSources);

/**
 * @swagger
 * /Source/create:
 *   post:
 *     summary: Create a new source
 *     tags: [Sources]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               label:
 *                 type: string
 *               domain:
 *                 type: string
 *               screenshot_urls:
 *                 type: string
 *               primary_language:
 *                 type: string
 *               category:
 *                 type: array
 *               subcategory:
 *                 type: array
 *               country:
 *                 type: string
 *               state:
 *                 type: array
 *               website_type:
 *                 type: array
 *           example:
 *             label: "test"
 *             domain: "https://www.youtube.com/"
 *             screenshot_urls: "https://www.youtube.com/"
 *             primary_language: "Abkhazian"
 *             category: ["Business","Health & Medicine"]
 *             subcategory: ["Agriculture","Automotive"]
 *             country: "Afghanistan"
 *             state: ["Badghis","Baghlan"]
 *             website_type: ["print_native","video_broadcast"]
 *     responses:
 *       201:
 *         description: Source created successfully
 *       500:
 *         description: Failed to create source
 */
SourceRouter.post("/create", upload.none(), createSource);

/**
 * @swagger
 * /Source/update:
 *   post:
 *     summary: Update an existing source
 *     tags: [Sources]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               source_id:
 *                 type: string
 *               label:
 *                 type: string
 *               domain:
 *                 type: string
 *               screenshot_urls:
 *                 type: array
 *               primary_language:
 *                 type: string
 *               category:
 *                 type: array
 *               subcategory:
 *                 type: array
 *               country:
 *                 type: string
 *               state:
 *                 type: array
 *               website_type:
 *                 type: array
 *           example:
 *             source_id: "681c3d618f405fc6c452aee6"
 *             label: "test"
 *             domain: "https://www.youtube.com/"
 *             screenshot_urls: ["https://www.youtube.com/", "https://www.youtube.com/"]
 *             primary_language: "Abkhazian"
 *             category: ["Business","Health & Medicine"]
 *             subcategory: ["Agriculture","Automotive"]
 *             country: "Afghanistan"
 *             state: ["Badghis","Baghlan"]
 *             website_type: ["print_native","video_broadcast"]
 *     responses:
 *       200:
 *         description: Source updated successfully
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/update", upload.none(), updateSource);

/**
 * @swagger
 * /Source/delete:
 *   delete:
 *     summary: Delete sources by IDs
 *     tags: [Sources]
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
 *           example:
 *             sids: ["681c3d618f405fc6c452aee6", "681c3d618f405fc6c452aee7"]
 *     responses:
 *       200:
 *         description: Sources deleted successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Source(s) not found
 *       500:
 *         description: Internal server error
 */
SourceRouter.delete("/delete", deleteSources);

/**
 * @swagger
 * /Source/check-url:
 *   post:
 *     summary: Check if a screenshot URL is valid
 *     tags: [Sources]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               screenshotUrl:
 *                 type: string
 *           example:
 *             screenshotUrl: "https://www.youtube.com/"
 *     responses:
 *       200:
 *         description: URL check success
 *       400:
 *         description: Screenshot URL is required
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/check-url", checkScreenshotUrl);

/**
 * @swagger
 * /Source/getDetails:
 *   post:
 *     summary: Get details of a specific source
 *     tags: [Sources]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               captureType:
 *                 type: string
 *                 enum: [image, pdf]
 *           example:
 *             id: "681c3d618f405fc6c452aee6"
 *             captureType: "image"
 *     responses:
 *       200:
 *         description: Successfully fetched source details
 *       404:
 *         description: Source not found
 *       500:
 *         description: Internal server error
 */
SourceRouter.post("/getDetails", getDetails);

module.exports = SourceRouter;