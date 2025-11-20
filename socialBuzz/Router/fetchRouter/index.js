const {
    fetchData,
    newFetchSettings,
    getFetchSettings,
    updateFetchSettings,
    deleteFetchSetting,
    getFetchSettingsById
} = require("../../Controller/fetchController");
const {
    fetchSettingsValidator
} = require("../../Validator/fetchSettingsValidator/index.js")
const {
    isAuthenticated
} = require("../../Middleware/isAuthenticated.js");
const fetchRouter = require("express").Router();

/**
 * @swagger
 * /fetch/fetchdata:
 *   post:
 *     summary: Fetch data from social websites and store in MongoDB
 *     tags: [Fetch]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *                 example: "64b3b3b3b3b3b3b3b3b3b3b3"
 *               start_time:
 *                 type: string
 *                 example: "2023-01-01T00:00:00.000Z"
 *               end_time:
 *                 type: string
 *                 example: "2023-01-02T00:00:00.000Z"
 *               iterations:
 *                 type: integer
 *                 example: 1
 * 
 *     responses:
 *       200:
 *         description: Successfully fetched data
 *       500:
 *         description: Error occurred while fetching data
 */
//Fetch data from socialwebsites and store in the socialmediapost collection in mongodb
fetchRouter.post("/fetchdata", isAuthenticated, fetchData);

/**
 * @swagger
 * /fetch/newfetchsettings:
 *   post:
 *     summary: Create new fetch settings
 *     tags: [Fetch]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "ProduceFarm"
 *               andKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["produce", "farm"]
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["vegetable", "fruit", "crops", "livestock", "cultivation", "regenerative", "soil", "cattle", "organic", "natural", "sustainable", "local", "food", "animal", "plant", "botany", "agriculture", "ecology", "biodiversity", "climate", "weather", "season", "harvest"]
 *               notKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["pet", "urban", "hobby"]
 *               topics:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: "Farm"
 *                     subtopics:
 *                       type: string
 *                       example: "farm,agriculture,produce,vegetable,fruit,crops,livestock,cultivation"
 *               iterations:
 *                 type: integer
 *                 example: 200
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["66e07965805c7412bc58bab0"]
 *     responses:
 *       200:
 *         description: Successfully created fetch settings
 *       400:
 *         description: Validation error
 */
//create new fetch settings that will be used to filer the fetched posts,tweets
fetchRouter.post("/newfetchsettings", isAuthenticated, fetchSettingsValidator, newFetchSettings);


/**
 * @swagger
 * /fetch/getfetchsettingsbyid:
 *   post:
 *     summary: Get fetch settings by ID
 *     tags: [Fetch]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 example: "64b3b3b3b3b3b3b3b3b3b3b3"
 *     responses:
 *       200:
 *         description: Successfully retrieved fetch settings
 *       400:
 *         description: Error retrieving fetch settings
 */

//Get fetch Setting which includes keyword and topics
fetchRouter.post("/getfetchsettingsbyid", isAuthenticated, getFetchSettingsById);

/**
 * @swagger
 * /fetch/getfetchsettings:
 *   post:
 *     summary: Get all fetch settings
 *     tags: [Fetch]
 *     responses:
 *       200:
 *         description: Successfully retrieved fetch settings
 *       400:
 *         description: Error retrieving fetch settings
 */

fetchRouter.post("/getfetchsettings", isAuthenticated, getFetchSettings);

/**
 * @swagger
 * /fetch/updatefetchsettings:
 *   post:
 *     summary: Update fetch settings
 *     tags: [Fetch]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *                 example: "662e5ffd95fc5e0566e09b43"
 *               name:
 *                 type: string
 *                 example: "ProduceFarm"
 *               andKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["produce", "farm"]
 *               orKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["vegetable", "fruit", "crops", "livestock", "cultivation", "regenerative", "soil", "cattle", "animal", "poultry", "dairy", "bee", "fish", "forestry", "orchard", "meat", "beef", "pork", "lamb", "chicken", "turkey", "duck", "goose", "quail", "rabbit", "fish", "shrimp", "lobster", "crab", "oyster", "scallop", "clam", "mussel", "snail", "turtle", "frog", "snake", "lizard", "crocodile", "turtle", "frog", "snake", "lizard", "crocodile"]
 *               notKeywords:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["pet", "urban", "hobby"]
 *               topics:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: "Farm"
 *                     subtopics:
 *                       type: string
 *                       example: "farm,agriculture,produce,vegetable,fruit,crops,livestock,cultivation"
 *               iterations:
 *                 type: integer
 *                 example: 200
 *               rolesIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["66e07965805c7412bc58bab0"]
 *     responses:
 *       200:
 *         description: Successfully updated fetch settings
 *       400:
 *         description: Validation error
 */


//Get fetch Setting which includes keyword and topics
fetchRouter.post("/updatefetchsettings", isAuthenticated, updateFetchSettings);

/**
 * @swagger
 * /fetch/deletefetchsetting/{settingId}:
 *   delete:
 *     summary: Delete a fetch setting by ID
 *     tags: [Fetch]
 *     parameters:
 *       - in: path
 *         name: settingId
 *         required: true
 *         description: ID of the fetch setting to delete
 *         schema:
 *           type: string
 *           example: "64b3b3b3b3b3b3b3b3b3b3b3"
 *     responses:
 *       200:
 *         description: Successfully deleted fetch setting
 *       404:
 *         description: Fetch setting not found
 *       500:
 *         description: Internal server error
 */
// //Delete a fetchsetting by Id
fetchRouter.delete('/deletefetchsetting/:settingId', isAuthenticated, deleteFetchSetting);

module.exports = fetchRouter;