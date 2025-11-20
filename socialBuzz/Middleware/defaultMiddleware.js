const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const session = require("express-session")
const apiKeyValidator = require("./apiKeyValidator");

const allowedOrigins = JSON.parse(process.env.API_CORS_ORIGIN);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('Not allowed by CORS'));
    }
  },
  methods: 'GET, POST, PUT, DELETE, OPTIONS',
  // allowedHeaders: 'Content-Type, Authorization',
  // credentials: true
};

module.exports = (app) => {
    const allMiddleware = [
        cors(corsOptions),
        express.json({ limit: '50mb' }),
        express.urlencoded({ extended: true, limit: '50mb' }),
        morgan("dev"),
        session({
            secret: process.env.SESSION_SECRET,
            resave: false,
            saveUninitialized: true,
            cookie: {
                secure: process.env.NODE_ENV === 'production',
                httpOnly: true,
                sameSite: 'strict',
                maxAge: 12 * 60 * 60 * 1000
            }
        }),
        apiKeyValidator
    ];

    if (app) {
        allMiddleware.forEach((middleware) => app.use(middleware));
    }
};