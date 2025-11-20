const {
    login,
    directLogin,
    logout,
    verifyToken,
    twitterAuthAccessToken,
    twitterAuthAccessTokenClient,
    twitterLogout
} = require("../../Controller/authController");

const loginValidator = require("../../Validator/loginValidator");

const authRouter = require("express").Router();
/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: API for managing Authentication
 */

/**
 * @swagger
 * /auth/4172-login:
 *   post:
 *     summary: Authenticate user and get access token
 *     description: Endpoint to authenticate users using either password or login code
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usernameOrEmail
 *             properties:
 *               usernameOrEmail:
 *                 type: string
 *                 description: User's email address or username
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 description: User's password
 *                 example: "password"
 *               user_login_code:
 *                 type: string
 *                 description: Alternative login code
 *                 example: "5f1e2b3c4d5e6f7g8h9i0j1k2"
 *             oneOf:
 *               - required: ['password']
 *               - required: ['user_login_code']
 *     responses:
 *       200:
 *         description: Successfully authenticated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isLoggedIn:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     username:
 *                       type: string
 *                     roles:
 *                       type: array
 *                       items:
 *                         type: object
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *       403:
 *         description: User is not active
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User is not active"
 *       400:
 *         description: Invalid request or validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Failed to login"
 */
authRouter.post('/4172-login', loginValidator, login );

/**
 * @swagger
 * /auth/7882-direct-login:
 *   post:
 *     summary: Directly log in a user using a token
 *     description: Endpoint to log in a user directly using a valid token
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: JWT access token
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
 *     responses:
 *       200:
 *         description: Successfully logged in
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     username:
 *                       type: string
 *                     roles:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         description: Token is required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Token is required"
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User not found"
 *       403:
 *         description: Invalid token or session expired
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Session expired, please log in again."
 */
authRouter.post('/7882-direct-login', loginValidator, directLogin );

/**
 * @swagger
 * /auth/verify-token:
 *   post:
 *     summary: Verify a JWT token
 *     description: Endpoint to verify a JWT token and return user information
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: JWT access token
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
 *     responses:
 *       200:
 *         description: Successfully verified token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     isLoggedIn:
 *                       type: boolean
 *                       example: true
 *                     email:
 *                       type: string
 *                     username:
 *                       type: string
 *                     roles:
 *                       type: array
 *                       items:
 *                         type: object
 *       403:
 *         description: Invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid token"
 *       400:
 *         description: Token is not provided
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "token is not provided"
 */
authRouter.post('/verify-token', verifyToken);

// /**
//  * @swagger
//  * /auth/twitter/oauth/request_token:
//  *   post:
//  *     summary: Request Twitter OAuth token
//  *     description: Endpoint to request a Twitter OAuth token
//  *     tags:
//  *       - Authentication
//  *     responses:
//  *       200:
//  *         description: Successfully requested OAuth token
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 oauth_token:
//  *                   type: string
//  *       500:
//  *         description: Internal server error
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 error:
//  *                   type: string
//  *                   example: "Internal server error"
//  */
authRouter.post('/twitter/oauth/request_token', twitterAuthAccessToken);

// /**
//  * @swagger
//  * /auth/twitter/oauth/access_token:
//  *   post:
//  *     summary: Exchange request token for access token
//  *     description: Endpoint to exchange request token for access token
//  *     tags:
//  *       - Authentication
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - oauth_token
//  *               - oauth_verifier
//  *             properties:
//  *               oauth_token:
//  *                 type: string
//  *                 description: Request token
//  *               oauth_verifier:
//  *                 type: string
//  *                 description: OAuth verifier
//  *     responses:
//  *       200:
//  *         description: Successfully exchanged for access token
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *       403:
//  *         description: Request tokens do not match
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 message:
//  *                   type: string
//  *                   example: "Request tokens do not match"
//  *       500:
//  *         description: Internal server error
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 error:
//  *                   type: string
//  *                   example: "Internal server error"
//  */
authRouter.post('/twitter/oauth/access_token', twitterAuthAccessTokenClient);

// /**
//  * @swagger
//  * /auth/twitter/logout:
//  *   post:
//  *     summary: Logout from Twitter
//  *     description: Endpoint to logout from Twitter
//  *     tags:
//  *       - Authentication
//  *     responses:
//  *       200:
//  *         description: Successfully logged out
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *       403:
//  *         description: Missing, invalid, or expired tokens
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 message:
//  *                   type: string
//  *                   example: "Missing, invalid, or expired tokens"
//  */
authRouter.post('/twitter/logout', twitterLogout);

module.exports = authRouter;