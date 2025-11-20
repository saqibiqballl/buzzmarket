const tokenManager = require('./tokenManager');

/**
 * Get Mautic OAuth token
 * @returns {Promise<string>} The OAuth token
 */
async function getMauticToken() {
    try {
        // Check if we have a valid cached token
        const cachedToken = await tokenManager.getToken();

        if (cachedToken) {
            return cachedToken;
        }

        // No valid token, request a new one
        return await tokenManager.requestNewToken();
    } catch (error) {
        console.error(`Error getting Mautic token: ${error.message}`);
        throw error;
    }
}

module.exports = getMauticToken;
