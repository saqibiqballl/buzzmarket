const {
    getAnalysiskeywords,
    getAnalysisContent,
    getCountriesAndStates,
    filterAnalysisContent,
    filterAnalysisKeyword
} = require("../../Controllers/Analysis");
const { AnalysisContentElastic } = require("../../Controllers/ElasticSearch");
const AnalysisRouter = require("express").Router();

// /**
//  * @swagger
//  * tags:
//  *   name: Analysis
//  *   description: API for managing Analysis
//  */

// /**
//  * @swagger
//  * /Analysis/getAnalysiskeywords:
//  *   get:
//  *     summary: Retrieve analysis keywords
//  *     tags: [Analysis]
//  *     responses:
//  *       200:
//  *         description: Successfully fetched keywords
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.get('/getAnalysiskeywords', getAnalysiskeywords );

// /**
//  * @swagger
//  * /Analysis/getAnalysisContent:
//  *   get:
//  *     summary: Retrieve analysis content
//  *     tags: [Analysis]
//  *     responses:
//  *       200:
//  *         description: Successfully fetched content
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.get('/getAnalysisContent', getAnalysisContent );

// /**
//  * @swagger
//  * /Analysis/getCountriesAndStates:
//  *   get:
//  *     summary: Retrieve countries and states
//  *     tags: [Analysis]
//  *     responses:
//  *       200:
//  *         description: Successfully fetched countries and states
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.get('/getCountriesAndStates', getCountriesAndStates );

// /**
//  * @swagger
//  * /Analysis/AnalysisContent:
//  *   post:
//  *     summary: Filter analysis content
//  *     tags: [Analysis]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               sources:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               years:
//  *                 type: array
//  *                 items:
//  *                   type: integer
//  *               pub_countries:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               pub_states:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               media_types:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *     responses:
//  *       200:
//  *         description: Successfully filtered content
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.post('/AnalysisContent', filterAnalysisContent);

// /**
//  * @swagger
//  * /Analysis/AnalysisKeyword:
//  *   post:
//  *     summary: Filter analysis keywords
//  *     tags: [Analysis]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               sources:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               years:
//  *                 type: array
//  *                 items:
//  *                   type: integer
//  *               pub_countries:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               pub_states:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *               media_types:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *     responses:
//  *       200:
//  *         description: Successfully filtered keywords
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.post('/AnalysisKeyword', filterAnalysisKeyword);

// /**
//  * @swagger
//  * /Analysis/GetElasticAnalysis:
//  *   post:
//  *     summary: Get elastic analysis
//  *     tags: [Analysis]
//  *     responses:
//  *       200:
//  *         description: Successfully fetched elastic analysis
//  *       500:
//  *         description: Internal server error
//  */
AnalysisRouter.post('/GetElasticAnalysis', AnalysisContentElastic);

module.exports = AnalysisRouter;