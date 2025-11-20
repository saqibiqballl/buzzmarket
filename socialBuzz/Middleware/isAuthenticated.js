require("dotenv").config();
const jwt = require("jsonwebtoken");

exports.isAuthenticated = async (req, res, next) => {
    
    try {
        const token = req.headers.authorization;
        if (!token?.length > 0) {
            return res.status(401).json({ 
                error: "Authentication failed: No token provided", 
                authError: true 
            });
        }

        const decoded = await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (error, decoded) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(decoded);
                }
            });
        });

        req.user = decoded.user;
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        return res.status(401).json({ 
            error: "Authentication failed: Invalid or expired token",
            authError: true 
        });
    }
};