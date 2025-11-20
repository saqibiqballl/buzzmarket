require('dotenv').config();

const apiKeyValidator = (req, res, next) => {
    const requestApiKey = req.header('api-key');
    const envApiKey = process.env.API_AUTH_KEY;

    if (!requestApiKey || requestApiKey !== envApiKey) {
        return res.status(403).json({ error: 'Forbidden: Invalid API Key' });
    }

    next();
};

module.exports = apiKeyValidator;