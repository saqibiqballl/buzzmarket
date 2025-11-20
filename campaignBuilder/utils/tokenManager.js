const axios = require('axios');
const cron = require('node-cron');
const Token = require('../models/token');

const PROVIDER = 'mautic';

let tokenCache = {
    access_token: null,
    expires_at: null
};

async function loadTokenFromDatabase() {
    try {
        const token = await Token.getLatestToken(PROVIDER);
        
        if (token) {
            tokenCache = {
                access_token: token.access_token,
                expires_at: token.expires_at.getTime()
            };
            console.log(`${PROVIDER} token loaded from database`);
        }
    } catch (error) {
        console.error(`Failed to load ${PROVIDER} token from database:`, error.message);
    }
}

function isTokenValid() {
    if (!tokenCache.access_token || !tokenCache.expires_at) {
        return false;
    }

    const currentTime = Date.now();
    return currentTime < tokenCache.expires_at - 30000;
}

async function saveToken(token, expiresIn) {
    tokenCache = {
        access_token: token,
        expires_at: Date.now() + (expiresIn * 1000)
    };
    
    try {
        await Token.saveToken(PROVIDER, token, expiresIn);
        console.log('Token saved to database');
    } catch (error) {
        console.error('Failed to save token to database:', error.message);
    }
}

async function getToken() {
    if (isTokenValid()) {
        return tokenCache.access_token;
    }

    try {
        const token = await Token.getLatestToken(PROVIDER);
        if (token && token.expires_at > new Date(Date.now() + 30000)) { 
            tokenCache = {
                access_token: token.access_token,
                expires_at: token.expires_at.getTime()
            };
            return token.access_token;
        }
    } catch (error) {
        console.error('Failed to get token from database:', error.message);
    }
    
    return null;
}

async function clearToken() {
    tokenCache = {
        access_token: null,
        expires_at: null
    };
    
    try {
        await Token.deleteMany({ provider: PROVIDER });
        console.log('Token deleted from database');
    } catch (error) {
        console.error('Failed to delete token from database:', error.message);
    }
}

async function requestNewToken() {
    try {
        const response = await axios.post(
            `${process.env.MAUTIC_BASE_URL}/oauth/v2/token`,
            new URLSearchParams({
                client_id: process.env.MAUTIC_CLIENT_ID,
                client_secret: process.env.MAUTIC_CLIENT_SECRET,
                grant_type: "client_credentials"
            }),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            }
        );

        await saveToken(response.data.access_token, response.data.expires_in);
        console.log('New Mautic token acquired and saved');
        
        return response.data.access_token;
    } catch (error) {
        console.error('Failed to request new Mautic token:', error.message);
        throw error;
    }
}

function initTokenRefreshCron() {
    loadTokenFromDatabase();
    
    cron.schedule('*/10 * * * *', async () => {
        console.log('Checking Mautic token validity...');
        if (!isTokenValid()) {
            console.log('Token expired, requesting new token');
            try {
                await requestNewToken();
            } catch (error) {
                console.error('Token refresh failed in cron job:', error.message);
            }
        } else {
            console.log('Token still valid, no refresh needed');
        }
    });
    
    console.log('Mautic token refresh cron job scheduled');
}

module.exports = {
    isTokenValid,
    saveToken,
    getToken,
    clearToken,
    requestNewToken,
    initTokenRefreshCron,
    loadTokenFromDatabase
};
