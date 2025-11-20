const {
    CreateRole,
    UpdateRole,
    DeleteRole,
    GetRole,
    GetRoles,
    GetRolesList,
    AddOrUpdatePermissions
} = require("../../Controller/roles");

const rolesPermissionRouter = require("express").Router();

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: API for managing Roles
 */

/**
 * @swagger
 * /roles/add:
 *   post:
 *     summary: Create a new role
 *     tags: [Roles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Admin"  
 *               description:
 *                 type: string
 *                 example: "Admin"
 *     responses:
 *       200:
 *         description: Role added successfully
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.post('/add', CreateRole);

/**
 * @swagger
 * /roles/update/{roleId}:
 *   put:
 *     summary: Update an existing role
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: ID of the role to update
 *         schema:
 *           type: string
 *           example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Admin"  
 *               description:
 *                 type: string
 *                 example: "Admin"
 *     responses:
 *       200:
 *         description: Role updated successfully
 *       404:
 *         description: Role not found
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.put('/update/:roleId', UpdateRole);

/**
 * @swagger
 * /roles/delete/{roleId}:
 *   delete:
 *     summary: Delete a role
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: ID of the role to delete
 *         schema:
 *           type: string
 *           example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *       404:
 *         description: Role not found
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.delete('/delete/:roleId', DeleteRole);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Get roles with pagination and search
 *     tags: [Roles]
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
 *                 example: "Admin"
 *     responses:
 *       200:
 *         description: List of roles
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.post('/', GetRoles);

/**
 * @swagger
 * /roles/list:
 *   get:
 *     summary: Get a list of roles
 *     tags: [Roles]
 *     responses:
 *       200:
 *         description: List of roles
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.get('/list', GetRolesList);

/**
 * @swagger
 * /roles/{roleId}:
 *   get:
 *     summary: Get a specific role by ID
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: ID of the role to retrieve
 *         schema:
 *           type: string
 *           example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     responses:
 *       200:
 *         description: Role found
 *       404:
 *         description: Role not found
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.get('/:roleId', GetRole);

/**
 * @swagger
 * /roles/permissions/{roleId}:
 *   post:
 *     summary: Add or update permissions for a role
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         description: ID of the role to update permissions
 *         schema:
 *           type: string
 *           example: "64b8d0b9b9b9b9b9b9b9b9b9"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   example: []
 *     responses:
 *       200:
 *         description: Permissions updated successfully
 *       404:
 *         description: Role not found
 *       500:
 *         description: Internal server error
 */
rolesPermissionRouter.post('/permissions/:roleId', AddOrUpdatePermissions);

module.exports = rolesPermissionRouter;