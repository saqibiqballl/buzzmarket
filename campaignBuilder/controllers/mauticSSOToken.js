const axios = require("axios");
// const getMauticToken = require("../utils/mauticToken");


async function generateMauticSSOToken(req, res) {
    try {

        // const token = await getMauticToken();
        const response = await axios.post(`${process.env.MAUTIC_BASE_URL}/iframe/token/generate`, {
            api_key: process.env.MAUTIC_SSO_TOKEN_KEY,
            user_id: process.env.MAUTIC_USER_ID,
        });

        return res.status(200).json({
            success: true,
            message: `Successfully iframe URL generated`,
            data: response.data
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to generate iframe URL",
            error: error
        });
    }
}

module.exports = {
    generateMauticSSOToken
};