# Winston Logger Utility Usage Guide

The Winston-based logger utility is located at `utils/logger.js` and provides professional logging with automatic file rotation, multiple log levels, and proper formatting.

## Why Winston?

✅ **Production-ready** - Battle-tested logging library  
✅ **Automatic file rotation** - Files rotate daily, max 20MB, keep 14 days  
✅ **Multiple log levels** - error, warn, info, debug  
✅ **JSON formatting** - Structured, searchable logs  
✅ **No circular reference issues** - Winston handles complex objects  
✅ **Performance optimized** - Designed for high-throughput applications  

## Basic Usage

### Import the logger
```javascript
const { logToFile, logError, logInfo, logWarn, logDebug } = require('../utils/logger');
```

## Simple Functions

### 1. logToFile(filename, data, level)
Log any data to any file with optional log level

```javascript
const { logToFile } = require('../utils/logger');

// Log API response (default: info level)
logToFile('api_responses', {
    url: 'https://api.example.com',
    status: 200,
    data: responseData
});

// Log with specific level
logToFile('api_responses', responseData, 'debug');
logToFile('user_activity', userData, 'info');
logToFile('critical_issues', issueData, 'error');
```

### 2. Log Level Functions
Convenient functions for different log levels

```javascript
const { logInfo, logWarn, logError, logDebug } = require('../utils/logger');

// Info level
logInfo('user_activity', { userId: 123, action: 'login' });

// Warning level  
logWarn('performance', { responseTime: 5000, threshold: 2000 });

// Error level (with automatic error formatting)
try {
    await someApiCall();
} catch (error) {
    logError('api_errors', error);
}

// Debug level
logDebug('debug_trace', { step: 'validation', result: 'passed' });
```

## Real-world Examples

### In Controllers
```javascript
const { logToFile, logError } = require('../utils/logger');

async function getUserData(req, res) {
    try {
        const response = await axios.get(`/api/users/${req.params.id}`);
        
        // Log the response
        logToFile('user_api', {
            operation: 'getUserData',
            userId: req.params.id,
            status: response.status,
            data: response.data
        });
        
        res.json(response.data);
    } catch (error) {
        // Log the error
        logError('user_api_errors', error);
        
        res.status(500).json({ error: 'Failed to get user data' });
    }
}
```

### In Services
```javascript
const { logToFile, logError } = require('../utils/logger');

class EmailService {
    async sendEmail(to, subject, body) {
        try {
            const result = await this.emailProvider.send(to, subject, body);
            
            // Log successful email
            logToFile('email_sent', {
                to,
                subject,
                messageId: result.messageId,
                status: 'sent'
            });
            
            return result;
        } catch (error) {
            // Log email error
            logError('email_errors', error);
            throw error;
        }
    }
}
```

### In Middleware
```javascript
const { logToFile } = require('../utils/logger');

function requestLogger(req, res, next) {
    // Log all incoming requests
    logToFile('requests', {
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date()
    });
    
    next();
}
```

## Log File Output Format

All logs are automatically formatted with timestamps:

```
[2025-09-22T10:30:45.123Z] {
  "operation": "getUserData",
  "userId": "123",
  "status": 200,
  "data": {...}
}

[2025-09-22T10:31:12.456Z] {
  "message": "User login successful",
  "userId": "456"
}
```

## That's It!

Two simple functions:
- `logToFile(filename, data)` - Log anything to any file
- `logError(filename, error)` - Log errors with auto-formatting

No complex parameters, no configuration needed. Just filename and data!
