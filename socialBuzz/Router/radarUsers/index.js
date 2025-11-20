const {
    getUserMenu,
    CreateRadarUser,
    RadarUserRegisteration,
    GetRadarUsers,
    UpdateRadarUsers,
    DeleteRadarUser
} = require("../../Controller/radarUserController");

const radarUserRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: RadarUsers
 *   description: API for managing RadarUsers
 */

/**
 * @swagger
 * /radarUsers/menu_list:
 *   post:
 *     summary: Get user menu
 *     tags: [RadarUsers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: User menu retrieved successfully
 *       404:
 *         description: User not found
 */
radarUserRouter.post('/menu_list', getUserMenu);

/**
 * @swagger
 * /radarUsers/add:
 *   post:
 *     summary: Create a new Radar user
 *     tags: [RadarUsers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               name:
 *                 type: string
 *                 example: User Name
 *               password:
 *                 type: string
 *                 example: password
 *               phoneNumber:
 *                 type: string
 *                 example: +911234567890
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *                   example: ["652b28f4d22c5ab2d504b4d1"]
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid email format or domain not active
 *       409:
 *         description: User with this email already exists
 */
radarUserRouter.post('/add', CreateRadarUser);

/**
 * @swagger
 * /radarUsers/register:
 *   post:
 *     summary: Register a new Radar user
 *     tags: [RadarUsers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: password
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid email format or domain not active
 *       409:
 *         description: User with this email already exists
 */
radarUserRouter.post('/register', RadarUserRegisteration);

/**
 * @swagger
 * /radarUsers/:
 *   post:
 *     summary: Get a list of Radar users
 *     tags: [RadarUsers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               page:
 *                 type: number
 *                 example: 1
 *               searchValue:
 *                 type: string
 *                 example: ""
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
 */
radarUserRouter.post('/', GetRadarUsers);

/**
 * @swagger
 * /radarUsers/{userId}:
 *   delete:
 *     summary: Delete a Radar user
 *     tags: [RadarUsers]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: ID of the user to delete
 *         schema:
 *           type: string
 *           example: "652b28f4d22c5ab2d504b4d1"
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 */
radarUserRouter.delete('/:userId', DeleteRadarUser);

/**
 * @swagger
 * /radarUsers/{userId}:
 *   put:
 *     summary: Update a Radar user
 *     tags: [RadarUsers]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: ID of the user to update
 *         schema:
 *           type: string
 *           example: "652b28f4d22c5ab2d504b4d1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               name:
 *                 type: string
 *                 example: User Name
 *               phoneNumber:
 *                 type: string
 *                 example: +911234567890
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *                   example: ["652b28f4d22c5ab2d504b4d1"]
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation failed
 *       404:
 *         description: User not found
 */
radarUserRouter.put('/:userId', UpdateRadarUsers);

module.exports = radarUserRouter;