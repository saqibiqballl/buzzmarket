require("dotenv").config();
const express = require("express");
const swaggerUI = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");
const Sentry = require("@sentry/node");
var path = require('path');
const { Server } = require("socket.io");
const defaultMiddleware = require("./Middleware/defaultMiddleware");
Sentry.init({ dsn: process.env.GLITCH_TIP_URL });
const app = express();
const PORT = process.env.PORT || 5000;
const mongoose = require("mongoose");
const { scheduleJobs } = require('./Controller/CronJobs')
const parse = require("./Services/downStreamEdited/shared/parse");

const {
    connectRoute
} = require("./Router/index");
const fs = require('fs');

const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

const compression = require('compression');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "SocialRadar API",
            version: "1.0.0",
            description: "API documentation for SocialRadar application",
        },
        servers: [
            {
                url: process.env.LOCATION === "server" ? "https://marketbuzz.eventassay.com/api" : `http://localhost:${PORT}/api`,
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
                UserId: {
                    type: "apiKey",
                    in: "header",
                    name: "userid",
                    description: "User ID for authentication",
                },
                Authorization: {
                    type: "apiKey",
                    in: "header",
                    name: "authorization",
                    description: "Authorization token for authentication",
                },
            },
        },
        security: [
            {
                ApiKeyAuth: [],
                UserId: [],
                Authorization: [],
            },
        ],
    },
    apis: ['./Router/**/*.js'],
};

const socketPort = process.env.SOCKET_PORT || 5011;

const specs = swaggerJsDoc(options);
app.use("/4172-api-docs/socialradar", swaggerUI.serve, swaggerUI.setup(specs));

if (process.env.NODE_ENV === 'production') {
    app.use(helmet());
    app.use(compression());
}

app.use('/api/socialBuzz', express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

const io = new Server(socketPort, {
    cors: {
        origin: JSON.parse(process.env.SOCKET_CORS_ORIGIN),
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// socket implementation
io.on('connection', async (socket) => {
    try {
        console.log('user connected to socket(socialBuzz)');

        socket.on('disconnect', () => {
            console.log('user disconnected to socket(socialBuzz)');
        });
    } catch (error) {
        console.error('Error in connection handler:', error);
    }
});
app.set('io', io);

//connecting to Database
var db_String = ""
if (process.env.LOCATION === "server") {
    db_String = process.env.DATABASE_URL
} else if (process.env.LOCATION === "local") {
    db_String = process.env.DATABASE_URL
}

mongoose.connect(db_String, {
    poolSize: 10,
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => {
        console.log('Connected to MongoDB')
    })
    .catch((err) => console.log('Error connecting to MongoDB:', err));


// cron jobs implementation
scheduleJobs()

//using Default Middleware
defaultMiddleware(app);

//connecting Router
connectRoute(app);

app.get("/api/", (req, res) => {
    res.send("hey don't worry marketradar is working");
});

// error handling
process.on('uncaughtException', function (err) {
    console.log('Caught exception: ', err);
});

app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(error.status || 500).json({
        success: false,
        error: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : error.message
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on url http://localhost:${PORT}`);
    console.log(`Socket is running on url http://localhost:${socketPort}`);
});

module.exports = app;
