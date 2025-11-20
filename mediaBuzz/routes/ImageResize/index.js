const ImageResizeRouter = require("express").Router();
const axios = require("axios");
const sharp = require("sharp");

ImageResizeRouter.get('/resize1', async (req, res) => {
    try {
        const { url, width, height, quality = 100 } = req.query;
        
        if (!url) {
            return res.status(400).json({ error: 'URL parameter is required' });
        }
        
        if (!width || !height) {
            return res.status(400).json({ error: 'Width and height parameters are required' });
        }

        const response = await axios.get(url, { 
            responseType: 'arraybuffer',
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
  
        const resizedImage = await sharp(response.data)
            .resize(parseInt(width), parseInt(height), {
                fit: 'cover',
                position: 'center',
                kernel: sharp.kernel.lanczos3,
                withoutEnlargement: false 
            })
            .sharpen({ 
                sigma: 1,
                flat: 1,
                jagged: 2
            })
            .jpeg({ 
                quality: parseInt(quality),
                progressive: true, 
                mozjpeg: true 
            })
            .toBuffer();
        
        const base64Image = resizedImage.toString('base64');
        const dataUrl = `data:image/jpeg;base64,${base64Image}`;
        
        res.json({ 
            success: true,
            dataUrl: dataUrl,
            size: resizedImage.length,
            quality: parseInt(quality)
        });
        
    } catch (error) {
        console.error('Error processing image:', error.message);
        
        if (error.code === 'ENOTFOUND') {
            return res.status(404).json({ error: 'Image URL not found' });
        }
        
        if (error.code === 'ECONNABORTED') {
            return res.status(408).json({ error: 'Request timeout' });
        }
        
        if (error.response) {
            return res.status(error.response.status).json({ 
                error: 'Failed to download image',
                status: error.response.status 
            });
        }
        
        res.status(500).json({ 
            error: 'Error processing image',
            message: error.message 
        });
    }
});

ImageResizeRouter.get('/resize', async (req, res) => {
    try {
        const { url, width, height, quality = 100 } = req.query;
        
        if (!url) {
            return res.status(400).json({ error: 'URL parameter is required' });
        }
        
        if (!width || !height) {
            return res.status(400).json({ error: 'Width and height parameters are required' });
        }

        const response = await axios.get(url, { 
            responseType: 'arraybuffer',
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
  
        const resizedImage = await sharp(response.data)
            .resize(parseInt(width), parseInt(height), {
                fit: 'cover',
                position: 'center',
                kernel: sharp.kernel.lanczos3,
                withoutEnlargement: false
            })
            .sharpen({
                sigma: 1.2,
                flat: 1.5,
                jagged: 2.5
            })
            .webp({ 
                quality: parseInt(quality),
                effort: 6, 
                nearLossless: true
            })
            .toBuffer();
        
        const base64Image = resizedImage.toString('base64');
        const dataUrl = `data:image/webp;base64,${base64Image}`;
        
        res.json({ 
            success: true,
            dataUrl: dataUrl,
            size: resizedImage.length,
            quality: parseInt(quality),
            format: 'webp'
        });
        
    } catch (error) {
        console.error('Error processing WebP image:', error.message);
        
        if (error.code === 'ENOTFOUND') {
            return res.status(404).json({ error: 'Image URL not found' });
        }
        
        if (error.code === 'ECONNABORTED') {
            return res.status(408).json({ error: 'Request timeout' });
        }
        
        if (error.response) {
            return res.status(error.response.status).json({ 
                error: 'Failed to download image',
                status: error.response.status 
            });
        }
        
        res.status(500).json({ 
            error: 'Error processing image',
            message: error.message 
        });
    }
});

module.exports = ImageResizeRouter;