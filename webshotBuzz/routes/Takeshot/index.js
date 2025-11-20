const TakeshotRouter = require("express").Router();
const {
  takeWebShot,
} = require("../../Controllers/Takeshot/index.js");

/**
 * @swagger
 * tags:
 *   name: Takeshot
 *   description: API for managing Takeshot
 */

/**
 * @swagger
 * /Takeshot/screenshot:
 *   post:
 *     summary: Take a screenshot of the provided URLs.
 *     tags: [Takeshot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - urls
 *               - type
 *             properties:
 *               urls:
 *                 type: array
 *                 description: List of URLs to capture.
 *                 items:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                       description: The URL to capture.
 *                     source_id:
 *                       type: string
 *                       description: Optional source ID for reference.
 *               type:
 *                 type: string
 *                 enum: [multiple-imgs, pdf]
 *                 description: Type of capture.
 *               darkMode:
 *                 type: boolean
 *                 description: Enable dark mode for the screenshot.
 *               delay:
 *                 type: integer
 *                 description: Delay before screenshot (1-5 seconds).
 *               format:
 *                 type: string
 *                 description: Output format (e.g., png, jpeg, pdf).
 *               fullPage:
 *                 type: boolean
 *                 description: Capture the full page.
 *               height:
 *                 type: integer
 *                 description: Height of the screenshot.
 *               mimeType:
 *                 type: string
 *                 description: Output mime type.
 *               pdf:
 *                 type: object
 *                 description: PDF-specific options.
 *                 properties:
 *                   format:
 *                     type: string
 *                     description: PDF format or 'resolution'.
 *                   landscape:
 *                     type: boolean
 *                     description: Landscape orientation.
 *               scale:
 *                 type: number
 *                 description: Scale factor (0.5-5).
 *               save:
 *                 type: boolean
 *                 description: Whether to save the screenshot.
 *               script:
 *                 type: string
 *                 description: Script to inject.
 *               style:
 *                 type: string
 *                 description: Style to inject.
 *               size:
 *                 type: string
 *                 description: Size preset or custom value.
 *               width:
 *                 type: integer
 *                 description: Width of the screenshot.
 *             example:
 *               urls: [{ url: "https://culinary.eventassay.com/", source_id: "6813a96d4df6908e85b24795" }]
 *               type: "pdf"
 *               darkMode: true
 *               delay: 1
 *               format: "resolution"
 *               fullPage: true
 *               height: 2160
 *               mimeType: "application/pdf"
 *               pdf: { format: "resolution", landscape: true }
 *               scale: 1
 *               script: "script"
 *               style: "styles"
 *               size: "3840x2160"
 *               width: 3840
 *     responses:
 *       200:
 *         description: Successfully taken screenshot.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 processed:
 *                   type: integer
 *                 successful:
 *                   type: integer
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       url:
 *                         type: string
 *                       filename:
 *                         type: string
 *                       success:
 *                         type: boolean
 *                       timestamp:
 *                         type: string
 *       400:
 *         description: Invalid request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 success:
 *                   type: boolean
 *       401:
 *         description: Unauthorized.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 success:
 *                   type: boolean
 *       500:
 *         description: Processing failed.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */

TakeshotRouter.post("/screenshot", takeWebShot);


module.exports = TakeshotRouter;