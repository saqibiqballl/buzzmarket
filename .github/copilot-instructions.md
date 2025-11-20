# GitHub Copilot Instructions for Market Radar Backend

## Project Overview
The Market Radar Backend is a Node.js-based microservice architecture project that consists of multiple services providing RESTful APIs for market radar and social media monitoring functionalities.

### Architecture
- **Database**: MongoDB with Mongoose ODM
- **Tech Stack**: Node.js, Express.js, MongoDB, Elasticsearch
- **Deployment**: Each service runs independently as separate microservices

### Services
1. **socialBuzz**: Handles social media monitoring, user authentication, and tweet analysis
2. **mediaBuzz**: Manages media cloud data ingestion, content analysis, and network visualization
3. **videoBuzz**: Focuses on video content analysis and project management
4. **webshotBuzz**: Provides web screenshot and capture functionalities using Puppeteer
5. **campaignBuilder**: Unified campaign management with Mautic integration and SAML SSO

## Service Details

### socialBuzz
**Description**: Handles social media monitoring, user authentication, and tweet analysis.

**Key Controllers**:
- **authController**: User authentication and token validation
- **postController**: Social media post management and processing  
- **radarUserController**: User management with roles and permissions
- **resourceController**: Resource and data management
- **DashboardAnalytics**: Analytics data for dashboards
- **fetchHistoryController**: Fetch history management
- **tweetCountsController & tweetCountsKeywordsController**: Tweet analysis and keyword tracking
- **CollectionController**: Collection management
- **SourceController**: Source management

**Key Features**:
- MVC structure with Controller/, Router/, Models/, Middleware/ folders
- Uses Mongoose for MongoDB operations with custom validation
- JWT-based authentication with bcrypt password hashing
- API key validation middleware
- Elasticsearch integration for search functionality
- Sentry error tracking
- Swagger documentation

**Directory Structure**:
```
socialBuzz/
├── Controller/          # Business logic controllers
├── Router/             # API route definitions  
├── Models/             # Mongoose schemas
├── Middleware/         # Authentication & validation middleware
├── Services/           # Business service layer
├── Util/              # Utility functions
├── Validator/         # Request validation schemas
└── logs/              # Application logs
```

### mediaBuzz  
**Description**: Manages media cloud data ingestion, content analysis, and network visualization.

**Key Controllers**:
- **Sources**: Media source management
- **Collection**: Collection and data handling
- **Content**: Media content processing
- **Analysis**: Content analysis and processing
- **DashboardAnalytics**: Analytics and reporting
- **NetworkVis**: Network visualization generation
- **TreeDrawProject**: Tree diagram project management
- **ElasticSearch**: Search functionality
- **Articles**: Article management

**Key Features**:
- MVC structure with Controllers/, routes/, Models/, Middleware/ folders
- Cron jobs for scheduled data processing (importEsToMongo, mergeOldmdbData)
- Elasticsearch integration for content search
- Network visualization capabilities
- Image processing and resizing
- Compression and performance optimization
- Sentry error tracking

**Directory Structure**:
```
mediaBuzz/
├── Controllers/        # Business logic controllers
├── routes/            # API route definitions
├── Models/            # Mongoose schemas
├── Middleware/        # API validation middleware  
├── cron/              # Scheduled job implementations
├── utils/             # Helper functions and utilities
└── public/uploads/    # File upload storage
```

### videoBuzz
**Description**: Focuses on video content analysis, project management, and post processing.

**Key Controllers**:
- **projects**: Video project lifecycle management
- **projectFetchHistory**: Project fetch history tracking
- **fetchProjectPosts**: Video post fetching and processing
- **dashboard**: Analytics and dashboard data

**Key Features**:
- MVC structure with controllers/, routes/, models/, middleware/ folders
- Mongoose for MongoDB operations
- Multi-language support with locales/ directory
- Cron job scheduling for automated tasks
- Project-based video content organization

**Directory Structure**:
```
videoBuzz/
├── controllers/       # Business logic controllers
├── routes/           # API route definitions
├── models/           # Mongoose schemas
├── middleware/       # Request processing middleware
├── crons/            # Scheduled task implementations
├── locales/          # Internationalization files
└── utils/            # Utility functions
```

### campaignBuilder
**Description**: Unified campaign management with Mautic integration, SAML SSO, and marketing automation.

**Key Controllers**:
- **mauticSSOToken**: Mautic SSO token management and refresh
- **mauticContacts**: Contact synchronization with Mautic CRM
- **mauticTemplates**: Email/SMS template management
- **resourceSpace**: Resource management and file handling
- **samlController**: SAML-based authentication and identity provider setup

**Key Features**:
- SAML IdP/SP configuration with certificate management
- Automated Mautic token refresh and session management
- Contact synchronization and template management
- Express session handling with secure cookies
- API key validation and CORS configuration
- Swagger documentation with security schemes

**Directory Structure**:
```
campaignBuilder/
├── controllers/       # Business logic controllers
├── routes/           # API route definitions
├── models/           # Mongoose schemas
├── middleware/       # Authentication & validation middleware
├── services/         # External service integrations
├── utils/            # Helper functions and token management
├── certs/            # SAML certificates (IdP/SP)
├── config/           # Configuration files
└── views/            # Template files
```

### webshotBuzz
**Description**: Provides web screenshot capture, source management, and visual analysis using Puppeteer automation.

**Key Controllers**:
- **Sources**: Web source management and configuration
- **Collection**: Screenshot collection organization  
- **Takeshot**: Web page screenshot capture functionality
- **ViewShot**: Screenshot viewing and analysis tools
- **DashboardAnalytics**: Analytics and reporting for screenshot data
- **CronJobs**: Automated screenshot scheduling

**Key Features**:
- MVC structure with Controllers/, routes/, Models/, Middleware/ folders
- Puppeteer integration for web automation and screenshot capture
- Automated screenshot scheduling via cron jobs
- Web page analysis and visual monitoring
- Collection-based screenshot organization

**Directory Structure**:
```
webshotBuzz/
├── Controllers/       # Business logic controllers
├── routes/           # API route definitions
├── Models/           # Mongoose schemas
├── Middleware/       # Request processing middleware
├── CronJobs/         # Automated screenshot jobs
├── utils/            # Utility functions
├── public/           # Static files and captured screenshots
└── views/            # Template files
```

### webshotBuzz
**Description**: Provides web screenshot capture, source management, and visual analysis using Puppeteer automation.

**Key Controllers**:
- **Sources**: Web source management and configuration
- **Collection**: Screenshot collection organization  
- **Takeshot**: Web page screenshot capture functionality
- **ViewShot**: Screenshot viewing and analysis tools
- **DashboardAnalytics**: Analytics and reporting for screenshot data
- **CronJobs**: Automated screenshot scheduling

**Key Features**:
- MVC structure with Controllers/, routes/, Models/, Middleware/ folders
- Puppeteer integration for web automation and screenshot capture
- Automated screenshot scheduling via cron jobs
- Web page analysis and visual monitoring
- Collection-based screenshot organization

**Directory Structure**:
```
webshotBuzz/
├── Controllers/       # Business logic controllers
├── routes/           # API route definitions
├── Models/           # Mongoose schemas
├── Middleware/       # Request processing middleware
├── CronJobs/         # Automated screenshot jobs
├── utils/            # Utility functions
├── public/           # Static files and captured screenshots
└── views/            # Template files
```

## Code Organization
The project follows an MVC-inspired structure with service-specific variations:

- **Controllers**: Business logic organized by feature (socialBuzz uses folder structure, others use file-based)
- **Routes**: API endpoints with Swagger documentation and security middleware
- **Models**: Database schemas using Mongoose with validation
- **Middleware**: Authentication, API key validation, and request processing
- **Services**: External integrations (Mautic, SAML, Elasticsearch)
- **Utilities**: Helper functions, token management, and data processing
- **Cron Jobs**: Scheduled tasks for data synchronization and cleanup

## Development Workflows
### Environment & Scripts
```bash
# Each service has consistent npm scripts
npm run dev          # Development with nodemon
npm run start        # Production mode
npm run import-es-to-mongo  # mediaBuzz data import (uses --max-old-space-size=8192)
```

### Key Environment Variables
- `NODE_ENV`: development/production mode
- `DATABASE_URL`/`LOCAL_DATABASE_URL`: MongoDB connection strings  
- `API_CORS_ORIGIN`: JSON array of allowed origins
- `ACCESS_TOKEN_SECRET`: JWT signing secret
- `GLITCH_TIP_URL`: Sentry error tracking DSN
- Service-specific ports: socialBuzz(5000), mediaBuzz(3000), campaignBuilder(4000)

### Authentication Flow
1. **API Key Validation**: All services use `apiKeyValidator` middleware
2. **JWT Tokens**: 24-hour expiration with user roles embedded
3. **User Login Codes**: Alternative authentication method for enhanced security
4. **SAML SSO**: campaignBuilder handles external identity provider integration

## Socket Integration
Each service creates Socket.io servers on separate ports for real-time updates:
- Different paths per service: `/social-socket.io`, `/webshot-socket.io`, etc.
- Automatic reconnection with 5 attempts and 1-second delays
- Frontend connects to specific service sockets based on module needs

## Instructions for GitHub Copilot
### General Guidelines
- Follow the MVC structure when adding new features.
- Use Swagger for API documentation.
- Ensure proper error handling and validation in controllers.

### Adding a New Route
1. Create a new file in the `routes` folder.
2. Define the route using `express.Router()`.
3. Connect the route to the corresponding controller.
4. Add Swagger documentation.

### Creating a New Controller
1. Create a new file in the `Controllers` folder.
2. Implement business logic.
3. Use Mongoose models for database operations.

### Writing Middleware
1. Create a new file in the `Middleware` folder.
2. Implement validation or authentication logic.
3. Export the middleware function.

### Adding a Cron Job
1. Create a new file in the `cron` or `CronJobs` folder.
2. Implement the scheduled task logic.
3. Use `node-cron` or similar libraries.

### Debugging and Testing
- Use `console.log` for debugging.
- Write unit tests for controllers and middleware.

## Example Tasks
### Task: Add a New API Endpoint
1. Create a new route file in the `routes` folder.
2. Define the endpoint and connect it to a controller.
3. Implement the controller logic.
4. Add Swagger documentation.

### Task: Update a Model
1. Modify the schema in the `Models` folder.
2. Ensure backward compatibility.
3. Update related controllers and routes.

### Task: Implement Authentication
1. Create middleware in the `Middleware` folder.
2. Validate tokens or API keys.
3. Apply middleware to routes.

## Notes
- Follow the naming conventions defined in `.windsurfrules`.
- Use `PascalCase` for models and `camelCase` for routes and middleware.
- Ensure all new features are documented in Swagger.

## References
- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Swagger Documentation](https://swagger.io/)
