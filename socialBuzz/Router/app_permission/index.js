const express = require('express');
const router = express.Router();
const permissionController = require('../../Controller/app_permission');

/**
 * @swagger
 * tags:
 *   name: Permissions
 *   description: API for managing Permissions
 */

/**
 * @swagger
 * /app_permission/module:
 *   post:
 *     tags: [Permissions]
 *     summary: Add a new module
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               module:
 *                 type: string
 *                 example: "Dashboard" 
 *               enable:
 *                 type: boolean
 *                 example: false
 *               id:
 *                 type: string
 *                 example: "module_dashboard"
 *     responses:
 *       200:
 *         description: Module added successfully
 *       500:
 *         description: Internal server error
 */
router.post('/module', permissionController.addModule);

/**
 * @swagger
 * /app_permission/module/{moduleId}:
 *   put:
 *     tags: [Permissions]
 *     summary: Update an existing module
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module to update
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               module:
 *                 type: string
 *                 example: "Dashboard"
 *               enable:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Module updated successfully
 *       404:
 *         description: Module not found
 *       500:
 *         description: Internal server error
 */
router.put('/module/:moduleId', permissionController.updateModule);

/**
 * @swagger
 * /app_permission/module/{moduleId}:
 *   delete:
 *     tags: [Permissions]
 *     summary: Remove a module
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module to remove
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *     responses:
 *       200:
 *         description: Module removed successfully
 *       404:
 *         description: Module not found
 *       500:
 *         description: Internal server error
 */
router.delete('/module/:moduleId', permissionController.removeModule);

// Submodule routes
/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule:
 *   post:
 *     tags: [Permissions]
 *     summary: Add a new submodule to a module
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module to add the submodule to
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               submodule:
 *                 type: string
 *                 example: "submodule_dashboard_main"
 *               enable:
 *                 type: boolean
 *                 example: false
 *               id:
 *                 type: string
 *                 example: "submodule_dashboard_main"
 *     responses:
 *       200:
 *         description: Submodule added successfully
 *       500:
 *         description: Internal server error
 */
router.post('/module/:moduleId/submodule', permissionController.addSubmodule);

/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule/{submoduleId}:
 *   put:
 *     tags: [Permissions]
 *     summary: Update an existing submodule
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *       - in: path
 *         name: submoduleId
 *         required: true
 *         description: ID of the submodule to update
 *         schema:
 *           type: string
 *         example: "submodule_dashboard_main"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               submodule:
 *                 type: string
 *                 example: "submodule_dashboard_main"
 *               enable:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Submodule updated successfully
 *       404:
 *         description: Submodule not found
 *       500:
 *         description: Internal server error
 */
router.put('/module/:moduleId/submodule/:submoduleId', permissionController.updateSubmodule);

/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule/{submoduleId}:
 *   delete:
 *     tags: [Permissions]
 *     summary: Remove a submodule from a module
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *       - in: path
 *         name: submoduleId
 *         required: true
 *         description: ID of the submodule to remove
 *         schema:
 *           type: string
 *         example: "submodule_dashboard_main"
 *     responses:
 *       200:
 *         description: Submodule removed successfully
 *       404:
 *         description: Submodule not found
 *       500:
 *         description: Internal server error
 */
router.delete('/module/:moduleId/submodule/:submoduleId', permissionController.removeSubmodule);

// Feature routes
/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule/{submoduleId}/feature:
 *   post:
 *     tags: [Permissions]
 *     summary: Add a new feature to a submodule
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *       - in: path
 *         name: submoduleId
 *         required: true
 *         description: ID of the submodule to add the feature to
 *         schema:
 *           type: string
 *         example: "submodule_dashboard_main"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 example: "feature_dashboard_main_number_analytics"
 *               name:
 *                 type: string
 *                 example: "numberAnalytics"
 *               label:
 *                 type: string
 *                 example: "Number Analytics"
 *               project:
 *                 type: string
 *                 example: "numberAnalytics"
 *               enable:
 *                 type: boolean
 *                 example: false
 *               otherPermissions:
 *                 type: object
 *                 example: {
 *                   "contentWordsLimit": 3,
 *                 }
 *     responses:
 *       200:
 *         description: Feature added successfully
 *       500:
 *         description: Internal server error
 */
router.post('/module/:moduleId/submodule/:submoduleId/feature', async (req, res, next) => {
  const features = req.body;

  console.log("features", features)
  try {
    let result;
    if (Array.isArray(features)) {
      result = await Promise.all(features.map(feature =>
        permissionController.addFeature(
          req.params.moduleId,
          req.params.submoduleId,
          feature
        )
      ));
    } else {
      result = await permissionController.addFeature(
        req.params.moduleId,
        req.params.submoduleId,
        features
      );
    }
    return res.status(200).json({
      success: true,
      message: 'Feature(s) processed successfully',
    });
  } catch (err) {
    // console.error('Error adding features:', err);
    // next(err);
    // if (err.message === 'Feature with this ID already exists') {
    //   return res.status(409).json({
    //     success: false,
    //     message: 'Feature with this ID already exists',
    //   });
    // }
    // return res.status(500).json({
    //   success: false,
    //   message: err.message,
    // });
  }
});

/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule/{submoduleId}/feature/{featureId}:
 *   put:
 *     tags: [Permissions]
 *     summary: Update an existing feature
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *       - in: path
 *         name: submoduleId
 *         required: true
 *         description: ID of the submodule
 *         schema:
 *           type: string
 *         example: "submodule_dashboard_main"
 *       - in: path
 *         name: featureId
 *         required: true
 *         description: ID of the feature to update
 *         schema:
 *           type: string
 *         example: "feature_dashboard_main_number_analytics"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "numberAnalytics"
 *               label:
 *                 type: string
 *                 example: "Number Analytics"
 *               enable:
 *                 type: boolean
 *                 example: false
 *               otherPermissions:
 *                 type: object
 *                 example: {
 *                   "contentWordsLimit": 3,
 *                 }
 *     responses:
 *       200:
 *         description: Feature updated successfully
 *       404:
 *         description: Feature not found
 *       500:
 *         description: Internal server error
 */
router.put('/module/:moduleId/submodule/:submoduleId/feature/:featureId', async (req, res, next) => {
  try {
    await permissionController.updateFeature(
      req.params.moduleId,
      req.params.submoduleId,
      req.params.featureId,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: 'Feature updated successfully',
    });
  } catch (err) {
    next(err);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while updating the feature',
    });
  }
});

/**
 * @swagger
 * /app_permission/module/{moduleId}/submodule/{submoduleId}/feature/{featureId}:
 *   delete:
 *     tags: [Permissions]
 *     summary: Remove a feature from a submodule
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         description: ID of the module
 *         schema:
 *           type: string
 *         example: "module_dashboard"
 *       - in: path
 *         name: submoduleId
 *         required: true
 *         description: ID of the submodule
 *         schema:
 *           type: string
 *         example: "submodule_dashboard_main"
 *       - in: path
 *         name: featureId
 *         required: true
 *         description: ID of the feature to remove
 *         schema:
 *           type: string
 *         example: "feature_dashboard_main_number_analytics"
 *     responses:
 *       200:
 *         description: Feature removed successfully
 *       404:
 *         description: Feature not found
 *       500:
 *         description: Internal server error
 */
router.delete('/module/:moduleId/submodule/:submoduleId/feature/:featureId', async (req, res, next) => {
  try {
    await permissionController.removeFeature(
      req.params.moduleId,
      req.params.submoduleId,
      req.params.featureId
    );
    return res.status(200).json({
      success: true,
      message: 'Feature removed successfully',
    });
  } catch (err) {
    next(err);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while removing the feature',
    });
  }
});

// Initialize permissions route
/**
 * @swagger
 * /app_permission/initialize:
 *   get:
 *     tags: [Permissions]
 *     summary: Initialize permissions
 *     responses:
 *       200:
 *         description: Permissions initialized successfully
 *       500:
 *         description: Internal server error
 */
router.get('/initialize', permissionController.initializePermissions);

module.exports = router;