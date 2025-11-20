const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const apiKeyValidator = require('../middleware/apiKeyValidator');
const resourceSpaceController = require('../controllers/resourceSpace');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../public/uploads/temp'));
    },
    filename: (req, file, cb) => {
        const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        cb(null, Date.now() + '-' + sanitizedName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff',
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv', 'video/m4v',
        'audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg', 'audio/wma', 'audio/m4a', 'audio/mpeg',
        'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain', 'text/csv'
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type ${file.mimetype} not supported. Allowed types: ${allowedMimeTypes.join(', ')}`), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 500 * 1024 * 1024, // 500MB
        files: 1,
        fieldSize: 10 * 1024 * 1024, // Increased to 10MB for large metadata
        fieldNameSize: 100, 
        fields: 10 
    },
    fileFilter: fileFilter
});

router.use(apiKeyValidator);

/**
 * @swagger
 * /resources:
 *   get:
 *     summary: Get all resources from ResourceSpace
 *     parameters:
 *       - in: query
 *         name: fileType
 *         schema:
 *           type: string
 *         description: Filter by file type (1=Image, 2=Document, 3=Video, 4=Audio)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for resources
 *     responses:
 *       200:
 *         description: Resources retrieved successfully
 *       500:
 *         description: Server error
 */
router.get('/', resourceSpaceController.getAllResources);

/**
 * @swagger
 * /resources/upload:
 *   post:
 *     summary: Upload file to ResourceSpace
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: file
 *         type: file
 *         required: true
 *         description: File to upload (max 500MB)
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *       400:
 *         description: Bad request or file validation error
 *       500:
 *         description: Server error
 */
// Timeout middleware for large file uploads
const uploadTimeout = (req, res, next) => {
    // Set timeout to 10 minutes for upload routes
    req.setTimeout(600000, () => {
        const err = new Error('Request timeout - file upload took too long');
        err.status = 408;
        next(err);
    });
    
    res.setTimeout(600000, () => {
        const err = new Error('Response timeout - file upload took too long');
        err.status = 408;
        next(err);
    });
    
    next();
};

router.post('/upload', uploadTimeout, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    error: 'File too large',
                    message: 'File size exceeds 500MB limit',
                    maxSize: '500MB'
                });
            }
            if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                return res.status(400).json({
                    error: 'Unexpected file field',
                    message: 'Use "file" as the field name'
                });
            }
            return res.status(400).json({
                error: 'File upload error',
                message: err.message,
                code: err.code
            });
        } else if (err) {
            return res.status(400).json({
                error: 'File validation error',
                message: err.message
            });
        }
        next();
    });
}, resourceSpaceController.uploadFileToResource);

module.exports = router;