const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const crypto = require('crypto');
const mimeTypes = require('mime-types');
const { logToFile, logError } = require('../utils/logger');

const API_URL = process.env.RESOURCE_SPACE_API_URL;
const API_KEY = process.env.RESOURCE_SPACE_API_KEY;
const API_USER = process.env.RESOURCE_SPACE_API_USER;


function getResourceType(file) {
    // 1 = Image, 2 = Document, 3 = Video, 4 = Audio
    const mimeType = file.mimetype || mimeTypes.lookup(file.originalname);

    if (!mimeType) return 2;

    if (mimeType.startsWith("image/")) return 1;

    if (mimeType.startsWith("video/")) {
        const supportedVideoTypes = [
            'video/mp4', 'video/avi', 'video/mov', 'video/wmv',
            'video/flv', 'video/webm', 'video/mkv', 'video/m4v'
        ];
        if (supportedVideoTypes.includes(mimeType.toLowerCase())) {
            return 3;
        }
        return 2;
    }

    if (mimeType.startsWith("audio/")) {
        const supportedAudioTypes = [
            'audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac',
            'audio/ogg', 'audio/wma', 'audio/m4a', 'audio/mpeg'
        ];
        if (supportedAudioTypes.includes(mimeType.toLowerCase())) {
            return 4;
        }
        return 2;
    }

    return 2;
}

async function getAllResources(req, res) {
    const { fileType, search } = req.query;

    try {
        let functionName = "search_get_previews";
        let params = {
            user: API_USER,
            function: functionName,
            previewext: "jpg"
        };

        if (search) {
            params.search = search;
            if (fileType) {
                params.restypes = fileType;
            }
        } else if (fileType) {
            params.restypes = fileType;
        }

        const queryParts = [];
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParts.push(`${key}=${encodeURIComponent(value)}`);
            }
        });

        const queryString = queryParts.join("&");
        const sign = crypto
            .createHash("sha256")
            .update(API_KEY + queryString)
            .digest("hex");

        const url = new URL(API_URL);
        queryParts.forEach(part => {
            const [key, value] = part.split("=");
            url.searchParams.append(key, decodeURIComponent(value));
        });
        url.searchParams.append("sign", sign);

        const response = await axios.get(url.toString());
        let resources = response.data;

        if (Array.isArray(resources)) {
            resources = resources.map(resource => {
                const publicKey = crypto.createHash('md5').update(`${Date.now()}-${resource.ref || resource.id || Math.random()}`).digest('hex').substring(0, 10);
                const publicUrl = `${process.env.RESOURCE_SPACE_BASE_URL}/?r=${resource.ref || resource.id}&k=${publicKey}`;
                
                return {
                    ...resource,
                    publicKey,
                    publicUrl
                };
            });
        }

        res.json(resources);
    } catch (error) {
        console.error("Error fetching resources:", error.response?.data || error.message);

        res.status(500).json({
            error: "Failed to fetch resources",
            details: error.response?.data || error.message,
            apiInfo: {
                urlConfigured: !!API_URL,
                userConfigured: !!API_USER,
                keyConfigured: !!API_KEY
            }
        });
    }
}


async function uploadFileToResource(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const resourceType = getResourceType(req.file);

        const createFunctionName = "create_resource";
        const createQueryString = `user=${API_USER}&function=${createFunctionName}&param1=${resourceType}&param2=0`;
        const createSign = crypto.createHash('sha256').update(API_KEY + createQueryString).digest('hex');

        const createUrl = new URL(API_URL);
        createUrl.searchParams.append('user', API_USER);
        createUrl.searchParams.append('function', createFunctionName);
        createUrl.searchParams.append('param1', resourceType);
        createUrl.searchParams.append('param2', '0');
        createUrl.searchParams.append('sign', createSign);

        const createRes = await axios.get(createUrl.toString());
        const resourceId = createRes.data;

        const uploadFunctionName = "upload_file";
        const uploadQueryString = `user=${API_USER}&function=${uploadFunctionName}&param1=${resourceId}`;
        const uploadSign = crypto.createHash("sha256")
            .update(API_KEY + uploadQueryString)
            .digest("hex");

        const uploadUrl = new URL(API_URL);
        uploadUrl.searchParams.append("user", API_USER);
        uploadUrl.searchParams.append("function", uploadFunctionName);
        uploadUrl.searchParams.append("param1", resourceId);
        uploadUrl.searchParams.append("sign", uploadSign);

        if (!fs.existsSync(req.file.path)) {
            throw new Error("Uploaded file not found on server: " + req.file.path);
        }

        const formData = new FormData();
        formData.append('userfile', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });

        await axios.post(uploadUrl.toString(), formData, {
            headers: {
                ...formData.getHeaders(),
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
            timeout: 300000
        });

        fs.unlink(req.file.path, (err) => {
            if (err) console.error("Error cleaning up file:", err);
        });

        const publicKey = crypto.createHash('md5').update(Date.now().toString()).digest('hex').substring(0, 10)
        const publicUrl = `${process.env.RESOURCE_SPACE_BASE_URL}/?r=${resourceId}&k=${publicKey}`;

        res.json({
            success: true,
            resourceId,
            publicUrl
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Error cleaning up file:", err);
            });
        }

        console.error("Error uploading file to resource:", error.response?.data || error.message);

        res.status(500).json({
            error: "Failed to upload file to resource",
            details: error.response?.data || error.message,
            apiInfo: {
                urlConfigured: !!API_URL,
                userConfigured: !!API_USER,
                keyConfigured: !!API_KEY
            }
        });
    }
}

module.exports = {
    getAllResources,
    uploadFileToResource
};
