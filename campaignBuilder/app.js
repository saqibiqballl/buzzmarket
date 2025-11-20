require('dotenv').config();
const Sentry = require("@sentry/node");
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const mongoose = require('mongoose');
const swaggerUI = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");
const session = require('express-session');
const { connectRoute } = require('./routes/index');
const apiKeyValidator = require('./middleware/apiKeyValidator')
const compression = require('compression');
const helmet = require('helmet');
const { Server } = require("socket.io");
const tokenManager = require('./utils/tokenManager');
const uri = process.env.DATABASE_URL || process.env.LOCAL_DATABASE_URL;
Sentry.init({ dsn: process.env.GLITCH_TIP_URL });
const PORT = process.env.PORT || 4000
const socketPort = process.env.SOCKET_PORT || 4001;
const app = express();

const allowedOrigins = JSON.parse(process.env.API_CORS_ORIGIN);

const getMauticToken = require('./utils/mauticToken');

// Initialize token manager and schedule automatic refresh
tokenManager.initTokenRefreshCron();

// Get initial token
getMauticToken().catch(err => {
    console.error("Error fetching initial Mautic token:", err);
});


// fetchEmailTemplates().then(() => {
//     console.log("Email templates fetched successfully.");
// }).catch(err => {
//     console.error("Error fetching email templates:", err);
// });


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

// {
//   origin: '*',
//   methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
//   // allowedHeaders: ['Content-Type', 'Authorization'],
//   // credentials: true
// };

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Campaign Builder API",
            version: "1.0.0",
            description: "API documentation for Campaign Builder application",
        },
        servers: [
            {
                url: process.env.LOCATION === "server" ? "https://marketbuzz.eventassay.com/api/campaignbuilder" : `http://localhost:${PORT}/api/campaignbuilder`,
            },
        ],
        components: {
            securitySchemes: {
                ApiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "api-key",
                    description: "API key for authorization",
                },
            },
        },
        security: [
            {
                ApiKeyAuth: [],
            },
        ],
    },
    apis: ['./routes/**/*.js'],
};



const specs = swaggerJsDoc(options);
app.use("/4172-api-docs/campaignbuilder", swaggerUI.serve, swaggerUI.setup(specs));
const fs = require('fs');

const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

mongoose.connect(uri)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => console.log('Error connecting to MongoDB:', err));

// Start scheduling jobs when implemented
// captureCrons();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

if (process.env.NODE_ENV === 'production') {
    app.use(helmet());
    app.use(compression());
}

app.use(cors(corsOptions));
app.use(logger('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Add session middleware for token persistence
app.use(session({
    secret: process.env.SESSION_SECRET || 'mautic-token-secret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use('/api/campaignbuilder', express.static(path.join(__dirname, 'public')));


const io = new Server(socketPort, {
    cors: {
        origin: JSON.parse(process.env.SOCKET_CORS_ORIGIN),
        methods: ['GET', 'POST'],
        credentials: true
    }
});

io.on('connection', async (socket) => {
    try {
        console.log('user connected to socket(CampaignBuilder)');

        socket.on('disconnect', () => {
            console.log('user disconnected to socket(CampaignBuilder)');
        });
    } catch (error) {
        console.error('Error in connection handler:', error);
    }
});
app.set('io', io);

// app.use(apiKeyValidator)

// Connect routes to the app
connectRoute(app);

// catch 404 and forward to error handler
app.use((req, res, next) => {
    next(createError(404));
});

// error handler
app.use((err, req, res, next) => {
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    res.status(err.status || 500);
    res.render('error');
});

const socketUrl = 'http://localhost:' + socketPort;
const server = app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Socket is running on url ${socketUrl}`);
});
server.setTimeout(10 * 60 * 1000);
module.exports = app;
