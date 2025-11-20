require('dotenv').config();
const Sentry = require("@sentry/node");
var createError = require('http-errors');
const swaggerUI = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors')
var indexRouter = require('./routes/index');
var mongoose = require('mongoose');
const { Server } = require("socket.io");
const apiKeyValidator = require('./Middleware/apiKeyValidator')
const compression = require('compression');
const helmet = require('helmet');
const { fetchSingleArticleByDomain } = require("./Controllers/Articles");

var app = express();

Sentry.init({ dsn: process.env.GLITCH_TIP_URL });

const { scheduleJobs } = require('./cron/cronJobs');
const { mergeSourcesWithSameId } = require('./cron/mergeOldmdbData');
const { initCategoriesAndSubCategories } = require('./utils/resources');
// const { setupNetworkVisualizationIndex, deleteNetworkVisualizationIndex } = require('./Controllers/NetworkVis/setupIndex');

const {
  connectRoute
} = require("./routes/index");

const uri = process.env.DATABASE_URL || process.env.LOCAL_DATABASE_URL;

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "MediaCloud API",
      version: "1.0.0",
      description: "API documentation for MediaCloud application",
    },
    servers: [
      {
        url: process.env.LOCATION === "server" ? "https://marketbuzz.eventassay.com/api/mediacloud" : `http://localhost:5050/api/mediacloud`,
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
app.use("/4172-api-docs/mediacloud", swaggerUI.serve, swaggerUI.setup(specs));

mongoose.connect(uri)
  .then(() => {
    console.log('Connected to MongoDB')
  })
  .catch((err) => console.log('Error connecting to MongoDB:', err));

// initCategoriesAndSubCategories()
// Start scheduling jobs
scheduleJobs();
// mergeSourcesWithSameId()



const socketPort = process.env.SOCKET_PORT || 5012;
const io = new Server(socketPort, {
  cors: {
    origin: JSON.parse(process.env.SOCKET_CORS_ORIGIN),
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', async (socket) => {
  try {
    console.log('user connected to socket(mediabuzz)');

    socket.on('disconnect', () => {
      console.log('user disconnected to socket(mediabuzz)');
    });
  } catch (error) {
    console.error('Error in connection handler:', error);
  }
});


app.set('io', io);

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

// clearElasticsearchIndex()

if (process.env.NODE_ENV === 'production') {
  app.use(helmet());
  app.use(compression());
}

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

app.use(cors(corsOptions))
app.use(logger('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use('/api/mediacloud/', express.static(path.join(__dirname, 'public')));
app.use(apiKeyValidator)
connectRoute(app);


// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});


app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
  console.log(`Socket is running on url http://localhost:${socketPort}`);
});

module.exports = app;
