const express = require('express');
const router = express.Router();
const cronJobControllers = require('../../Controllers/CronJobs');

/**
 * @swagger
 * tags:
 *   name: CronJob
 *   description: API for managing CronJob
 */


/**
 * @swagger
 * /CronJob/create:
 *   post:
 *     summary: Create a new cron job
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               frequency:
 *                 type: object
 *               captureOptions:
 *                 type: object
 *           example:
 *             frequency:
 *               label: Yearly on January 1st at Midnight
 *               time: 0 0 1 1 *
 *             captureOptions:
 *               urls:
 *                 - url: https://culinary.eventassay.com/
 *                   source_id: 6813a96d4df6908e85b24795
 *               password: ""
 *               type: pdf
 *               userId: 64162195-c763-48e1-b9be-c54bf14cf2b2
 *               darkMode: true
 *               delay: 1
 *               format: resolution
 *               fullPage: true
 *               height: 2160
 *               mimeType: application/pdf
 *               pdf:
 *                 format: resolution
 *                 landscape: true
 *               scale: 1
 *               script: script
 *               style: styles
 *               size: 3840x2160
 *               width: 3840
 *     responses:
 *       200:
 *         description: Cron job created successfully
 *       500:
 *         description: Internal server error
 */
router.post('/create', cronJobControllers.createCronJob);

/**
 * @swagger
 * /CronJob/update/{id}:
 *   put:
 *     summary: Update a cron job
 *     tags: [CronJob]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the cron job to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               frequency:
 *                 type: object
 *               captureOptions:
 *                 type: object
 *           example:
 *             frequency:
 *               label: Yearly on January 1st at Midnight
 *               time: 0 0 1 1 *
 *             captureOptions:
 *               urls:
 *                 - url: https://culinary.eventassay.com/
 *                   source_id: 6813a96d4df6908e85b24795
 *               password: ""
 *               type: pdf
 *               userId: 64162195-c763-48e1-b9be-c54bf14cf2b2
 *               darkMode: true
 *               delay: 1
 *               format: resolution
 *               fullPage: true
 *               height: 2160
 *               mimeType: application/pdf
 *               pdf:
 *                 format: resolution
 *                 landscape: true
 *               scale: 1
 *               script: script
 *               style: styles
 *               size: 3840x2160
 *               width: 3840
 *     responses:
 *       200:
 *         description: Cron job updated successfully
 *       500:
 *         description: Internal server error
 */
router.put('/update/:id', cronJobControllers.updateCronJob);

/**
 * @swagger
 * /CronJob/getCrons:
 *   post:
 *     summary: Get all cron jobs
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 default: 1
 *               pageSize:
 *                 type: integer
 *                 default: 5
 *               searchValue:
 *                 type: string
 *           example:
 *             page: 1
 *             pageSize: 5
 *             searchValue: ""
 *     responses:
 *       200:
 *         description: Cron jobs fetched successfully
 *       500:
 *         description: Internal server error
 */

router.post('/getCrons', cronJobControllers.getAllCronJobs);

/**
 * @swagger
 * /CronJob/cronjobs/{id}:
 *   get:
 *     summary: Get a cron job by ID
 *     tags: [CronJob]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the cron job to retrieve
 *         schema:
 *           type: string
 *         example:
 *           "681c3d618f405fc6c452aee6"
 *     responses:
 *       200:
 *         description: Cron job fetched successfully
 *       404:
 *         description: No such cron job found
 *       500:
 *         description: Internal server error
 */

router.get('/cronjobs/:id', cronJobControllers.getCronJobById);

/**
 * @swagger
 * /CronJob/delete:
 *   delete:
 *     summary: Delete a cron job
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cronIds:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             cronIds: ["681c3d618f405fc6c452aee6", "681c3d618f405fc6c452aee7"]
 *     responses:
 *       200:
 *         description: Cron job deleted successfully
 *       500:
 *         description: Internal server error
 */
router.delete('/delete', cronJobControllers.deleteCronJob);

// overview
/**
 * @swagger
 * /CronJob/screenshot-stats:
 *   post:
 *     summary: Get screenshot stats
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from:
 *                 type: string
 *               to:
 *                 type: string
 *           example:
 *             from: "2025-03-01T00:00:00.000+00:00"
 *             to: "2025-04-30T23:59:59.999+00:00"
 *     responses:
 *       200:
 *         description: Screenshot stats fetched successfully
 *       500:
 *         description: Internal server error
 */
router.post('/screenshot-stats', cronJobControllers.getScreenshotStats)
/**
 * @swagger
 * /CronJob/overview-table-data:
 *   post:
 *     summary: Get cron overview table data
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *               pageSize:
 *                 type: integer
 *               from:
 *                 type: string
 *               to:
 *                 type: string
 *           example:
 *             page: 1
 *             pageSize: 5
 *             from: "2025-03-01T00:00:00.000+00:00"
 *             to: "2025-04-30T23:59:59.999+00:00"
 *     responses:
 *       200:
 *         description: Cron overview table data fetched successfully
 *       500:
 *         description: Internal server error
 */
router.post('/overview-table-data', cronJobControllers.getCronOverViewTableData)
/**
 * @swagger
 * /CronJob/overview-graphs:
 *   post:
 *     summary: Get cron overview graphs
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *              date:
 *                type: string
 *           example:
 *             date: "2025-05"
 *     responses:
 *       200:
 *         description: Cron overview graphs fetched successfully
 *       500:
 *         description: Internal server error
 */
router.post('/overview-graphs', cronJobControllers.getCronOverViewGraphs)

// logs

/**
 * @swagger
 * /CronJob/detailed-logs:
 *   post:
 *     summary: Get detailed logs
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *              from:
 *                type: string
 *              to:
 *                type: string
 *              domain_name:
 *                type: string
 *              page:
 *                type: integer
 *              limit:
 *                type: integer    
 *           example:
 *             from: "2025-03-01T00:00:00.000+00:00"
 *             to: "2025-04-30T23:59:59.999+00:00"
 *             domain_name: "example.com"
 *             page: 1
 *             limit: 10
 *     responses:
 *       200:
 *         description: Detailed logs fetched successfully
 *       500:
 *         description: Internal server error
 */
router.post('/detailed-logs', cronJobControllers.getDetailedLogs)

/**
 * @swagger
 * /CronJob/detailed-logs-csv:
 *   post:
 *     summary: Get detailed logs csv data
 *     tags: [CronJob]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *              from:
 *                type: string
 *              to:
 *                type: string
 *              domain_name:
 *                type: string
 *           example:
 *             from: "2025-03-01T00:00:00.000+00:00"
 *             to: "2025-04-30T23:59:59.999+00:00"
 *             domain_name: ""
 *     responses:
 *       200:
 *         description: Detailed logs csv data fetched successfully
 *       500:
 *         description: Internal server error
 */
router.post('/detailed-logs-csv', cronJobControllers.getDetailedLogsCsvData)

module.exports = router;