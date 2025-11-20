const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

/**
 * Winston-based logger utility for the campaignBuilder service
 * Professional logging with automatic file rotation, levels, and formatting
 */

// Define log directory
const logDir = path.join(__dirname, '..', 'logs');

// Create Winston logger with multiple transports
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { service: 'campaignBuilder' },
    transports: [
        // Console transport for development
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

// Store created file transports to avoid duplicates
const fileTransports = new Map();

/**
 * Get or create a file transport for a specific filename
 * @param {string} filename - Log filename (without .log extension)
 * @returns {DailyRotateFile} Winston transport
 */
function getFileTransport(filename) {
    if (!fileTransports.has(filename)) {
        const transport = new DailyRotateFile({
            filename: path.join(logDir, `${filename}-%DATE%.log`),
            datePattern: 'YYYY-MM-DD',
            maxSize: '20m',
            maxFiles: '14d',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            )
        });
        
        fileTransports.set(filename, transport);
    }
    
    return fileTransports.get(filename);
}

/**
 * Generic log function - just pass filename and data
 * @param {string} filename - Log filename (without .log extension)
 * @param {any} data - Data to log (can be object, string, etc.)
 * @param {string} level - Log level (default: 'info')
 */
function logToFile(filename, data, level = 'info') {
    const transport = getFileTransport(filename);
    
    // Create temporary logger with the specific file transport
    const fileLogger = winston.createLogger({
        level: 'debug',
        format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
        ),
        transports: [transport]
    });
    
    // Log the data
    fileLogger.log(level, typeof data === 'object' 
        ? JSON.stringify(data, null, 2) 
        : JSON.stringify({ message: data }, null, 2)
    );
}

/**
 * Log error with automatic error formatting
 * @param {string} filename - Log filename (without .log extension)
 * @param {Error|any} error - Error object or data to log
 */
function logError(filename, error) {
    const errorData = error instanceof Error ? {
        message: error.message,
        stack: error.stack,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        name: error.name
    } : { error };
    
    logToFile(filename, errorData, 'error');
}

/**
 * Log info level message
 * @param {string} filename - Log filename
 * @param {any} data - Data to log
 */
function logInfo(filename, data) {
    logToFile(filename, data, 'info');
}

/**
 * Log warning level message
 * @param {string} filename - Log filename
 * @param {any} data - Data to log
 */
function logWarn(filename, data) {
    logToFile(filename, data, 'warn');
}

/**
 * Log debug level message
 * @param {string} filename - Log filename
 * @param {any} data - Data to log
 */
function logDebug(filename, data) {
    logToFile(filename, data, 'debug');
}

// Export simple functions
module.exports = {
    logToFile,
    logError,
    logInfo,
    logWarn,
    logDebug,
    logger // Export the main logger instance for advanced usage
};
