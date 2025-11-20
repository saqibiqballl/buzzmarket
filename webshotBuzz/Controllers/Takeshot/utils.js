const dateFns = require('date-fns');
const _ = require('lodash');
const Minio = require('minio');
const WebshotbuzzScreenshots = require('../../Models/Takeshot');
const { v4: uuidv4 } = require('uuid');

const {
  BUCKET_ENDPOINT,
  BUCKET_ACCESS_KEY,
  BUCKET_SECRET_KEY,
  DOMAIN_NAME,
  BUCKET_NAME,
  BUCKET_PUBLIC_URL
} = process.env;

const minioClient = new Minio.Client({
  endPoint: BUCKET_ENDPOINT,
  port: 9001,
  useSSL: true,
  accessKey: BUCKET_ACCESS_KEY,
  secretKey: BUCKET_SECRET_KEY,
});

async function generateFilename(options, url) {
  const now = new Date();
  const uniqueID = uuidv4();
  const resolution = `${options.width}x${options.height}`;
  const urlDomain = new URL(url).hostname;

  const filenameTemplate = _.template(`webshotbuzz/sources/${urlDomain}/<%= year %>/<%= month %>/<%= day %>/<%= uniqueID %>-<%= urlDomain %>-<%= resolution %>.<%= format %>`);

  const filename = filenameTemplate({
    uniqueID,
    urlDomain,
    year: dateFns.format(now, 'yyyy'),
    month: dateFns.format(now, 'MM'),
    day: dateFns.format(now, 'dd'),
    resolution,
    format: options.format
  });

  return { uniqueID, urlDomain, filename, url };
}

const CustomImageBufferBuilder = async () => {
  const parts = [];

  return {
    append(part) {
      parts.push(Buffer.from(part));
      return this;
    },
    getBuffer() {
      return Buffer.concat(parts);
    }
  };
};

const CustomPdfBufferBuilder = async () => {
  const parts = [];

  return {
    append(part) {
      parts.push(Buffer.from(part));
      return this;
    },
    getBuffer() {
      return Buffer.concat(parts);
    }
  };
};

async function saveFile(source_id, options, uniqueID, urlDomain, url, script, style, filename, buffer, mimeType) {
  const objectName = filename;
  let publicUrl;

  try {
    await minioClient.putObject(BUCKET_NAME, objectName, buffer.pdfBuffer ? buffer.pdfBuffer : buffer.screenshotBuffer, {
      'Content-Type': mimeType,
    });

    publicUrl = `${BUCKET_PUBLIC_URL}/${objectName}`;

    if (!urlDomain) {
      throw new Error('domain_name is required');
    }

    // Generate thumbnail
    const thumbnailUrl = await generateThumbnail(buffer.screenshotBuffer, options.format);

    const screenshotRef = new WebshotbuzzScreenshots({
      source_id,
      uniqueID,
      domain_name: urlDomain,
      screenshot_url: publicUrl,
      original_url: url,
      thumbnail_url: thumbnailUrl,
      screenshot_details: {
        width: options.width,
        height: options.height,
        full_size: options.fullPage,
        darkmode: options.darkMode,
        scale: options.scaleFactor,
        format: options.format,
        script,
        css: style
      },
      path_reference: objectName,
      success: true
    });

    await screenshotRef.save();

    return {
      filename,
      mimeType,
      publicUrl,
      success: true,
      screenshotRef
    };

  } catch (error) {
    console.error(`Error occurred while saving file: ${error.message}`);

    if (publicUrl) {
      try {
        await minioClient.removeObject(BUCKET_NAME, objectName);
      } catch (removeErr) {
        console.error(`Error removing file from Minio: ${removeErr.message}`);
      }
    }

    return {
      success: false,
      error: error.message,
    };
  }
}

const generateThumbnail = async (buffer, format) => {
  try {
    const sharp = require('sharp');
    const thumbnailSize = 200; 
    
    const metadata = await sharp(buffer).metadata();
    
    let thumbnailBuffer;

    if (metadata.height > metadata.width) {
      thumbnailBuffer = await sharp(buffer)
        .resize(thumbnailSize, null, { fit: 'inside' })
        .extract({
          left: 0,
          top: 0,
          width: thumbnailSize,
          height: thumbnailSize
        })
        .toFormat('jpeg', { quality: 80 })
        .toBuffer();
    } else {
      thumbnailBuffer = await sharp(buffer)
        .resize(thumbnailSize, thumbnailSize, { 
          fit: 'cover',
          position: 'top'
        })
        .toFormat('jpeg', { quality: 80 })
        .toBuffer();
    }

    if (!thumbnailBuffer) {
      throw new Error('Failed to generate thumbnail buffer');
    }

    const base64 = thumbnailBuffer.toString('base64');
    const mimeType = 'image/jpeg';
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    console.error('Thumbnail generation failed:', error);
    return null;
  }
};

/**
 * Cleans all objects from a MinIO bucket
 * @param {string} bucketName - The name of the bucket to clean
 */
async function cleanMinIOBucket(bucketName = BUCKET_NAME) {
  try {
    console.log(`Starting to clean bucket: ${bucketName}`);
    let objectsRemoved = 0;

    // Create a stream of objects to list
    const objectsStream = minioClient.listObjects(bucketName, '', true);

    // Collect objects to be deleted
    const objectsToDelete = [];

    // Return a promise that resolves when the bucket is cleaned
    return new Promise((resolve, reject) => {
      objectsStream.on('data', (obj) => {
        objectsToDelete.push(obj.name);

        // If we have a batch of 1000 objects, remove them
        if (objectsToDelete.length >= 1000) {
          const batch = [...objectsToDelete];
          objectsToDelete.length = 0; // Clear the array

          minioClient.removeObjects(bucketName, batch)
            .then(() => {
              objectsRemoved += batch.length;
              console.log(`Removed batch of ${batch.length} objects. Total: ${objectsRemoved}`);
            })
            .catch(err => {
              console.error(`Error removing batch: ${err}`);
              reject(err);
            });
        }
      });

      objectsStream.on('error', (err) => {
        console.error(`Error listing objects: ${err}`);
        reject(err);
      });

      objectsStream.on('end', () => {
        // Remove any remaining objects
        if (objectsToDelete.length > 0) {
          minioClient.removeObjects(bucketName, objectsToDelete)
            .then(() => {
              objectsRemoved += objectsToDelete.length;
              console.log(`Removed final batch of ${objectsToDelete.length} objects. Total: ${objectsRemoved}`);
              resolve({
                success: true,
                message: `Successfully cleaned bucket: ${bucketName}`,
                count: objectsRemoved
              });
            })
            .catch(err => {
              console.error(`Error removing final batch: ${err}`);
              reject(err);
            });
        } else {
          resolve({
            success: true,
            message: `Successfully cleaned bucket: ${bucketName}`,
            count: objectsRemoved
          });
        }
      });
    });

  } catch (error) {
    console.error(`Error cleaning bucket ${bucketName}: ${error.message}`);
    return {
      success: false,
      message: error.message,
      count: 0
    };
  }
}

module.exports = {
  generateFilename,
  CustomImageBufferBuilder,
  CustomPdfBufferBuilder,
  saveFile,
  cleanMinIOBucket,
};
