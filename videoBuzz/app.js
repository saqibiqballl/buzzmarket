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
const { Server } = require("socket.io");
const { connectRoute } = require('./routes');
const apiKeyValidator = require('./Middleware/apiKeyValidator');
const { projectCronJobs } = require('./crons')
const compression = require('compression');
const helmet = require('helmet');

const uri = process.env.DATABASE_URL || process.env.LOCAL_DATABASE_URL;
Sentry.init({ dsn: process.env.GLITCH_TIP_URL });
const app = express();
const PORT = process.env.PORT || 3090
const socketPort = process.env.SOCKET_PORT || 5014;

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
      title: "VideoBuzz API",
      version: "1.0.0",
      description: "API documentation for VideoBuzz application",
    },
    servers: [
      {
        url: process.env.LOCATION === "server" ? "https://marketbuzz.eventassay.com/api/videobuzz" : `http://localhost:5070/api/videobuzz`,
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
app.use("/4172-api-docs/videoBuzz", swaggerUI.serve, swaggerUI.setup(specs));

mongoose.connect(uri)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.log('Error connecting to MongoDB:', err));


projectCronJobs()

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
app.use('/api/videobuzz', express.static(path.join(__dirname, 'public')));


const io = new Server(socketPort, {
  cors: {
    origin: JSON.parse(process.env.SOCKET_CORS_ORIGIN),
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', async (socket) => {
  try {
    console.log('user connected to socket(VideoBuzz)');

    socket.on('disconnect', () => {
      console.log('user disconnected to socket(VideoBuzz)');
    });
  } catch (error) {
    console.error('Error in connection handler:', error);
  }
});
app.set('io', io);

app.use(apiKeyValidator)

connectRoute(app);

app.use((req, res, next) => {
  next(createError(404));
});

app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

const socketUrl = 'http://localhost:' + socketPort;

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
  console.log(`Socket is running on url ${socketUrl}`);
});


module.exports = app;
