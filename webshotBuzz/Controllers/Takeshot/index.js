const { internalCaptureWebsite } = require("./capture");
const asyncLib = require("async");
const { CustomImageBufferBuilder, CustomPdfBufferBuilder, generateFilename, saveFile } = require("./utils");
const WebshotbuzzScreenshots = require('../../Models/Takeshot');

// Helpers
const createScreenshotRecordOnFailure = async (site, options, params, filename, success = false, error = null) => {
  const { uniqueID, urlDomain, url } = await generateFilename(options, site.url);

  const screenshotRef = new WebshotbuzzScreenshots({
    uniqueID,
    domain_name: urlDomain,
    source_id: site.source_id,
    screenshot_url: null,
    original_url: url,
    screenshot_details: {
      width: options.width,
      height: options.height,
      full_size: options.fullPage,
      darkmode: options.darkMode,
      scale: options.scaleFactor,
      format: options.format,
      script: Array.isArray(options.scripts) && options.scripts.length > 0 ? options.scripts.join(', ') : '',
      styles: Array.isArray(options.styles) && options.styles.length > 0 ? options.styles.join(', ') : ''
    },
    path_reference: filename,
    success,
    error
  });

  await screenshotRef.save();
  return screenshotRef;
};

const validateRequest = (params) => {
  if (process.env.PASSWORD_PROTECT === "true" && params.password !== process.env.PASSWORD) {
    return { error: "Unauthorized", status: 401 };
  }

  if (!Array.isArray(params.urls)) {
    return { error: "Invalid URLs format", status: 400 };
  }

  params.urls = params.urls
    .filter(urlObj => urlObj?.url?.trim())
    .map(urlObj => ({ ...urlObj, url: urlObj.url.trim() }));

  if (params.urls.length === 0) {
    return { error: "No valid URLs provided", status: 400 };
  }

  const type = params.type?.toLowerCase();
  if (!["multiple-imgs", "pdf"].includes(type)) {
    return { error: "Invalid capture type", status: 400 };
  }

  if (type === "single-img" && !params.urls[0]?.url) {
    return { error: "URL required for single image capture", status: 400 };
  }

  return null;
};

const getOptions = (params) => {
  const isPDF = params.type === "pdf";
  return {
    urls: params.urls,
    size: params.size,
    fullPage: !!params.fullPage,
    darkMode: !!params.darkMode,
    format: isPDF ? "pdf" : params.format,
    delay: Math.min(Math.max(params.delay, 1), 5),
    width: params.width,
    height: params.height,
    filename: `<%= url %>-<%= size %>`,
    scaleFactor: Math.min(Math.max(params.scale, 0.5), 5),
    save: !!params.save,
    scripts: Array.isArray(params.script) ? params.script : (params.script ? [params.script] : []),
    styles: Array.isArray(params.style) ? params.style : (params.style ? [params.style] : []),
    
    // Enhanced options for better content capture
    waitForImages: true,
    waitForFonts: true,
    pause: Math.max(params.delay * 2000, 8000), // Minimum 8 seconds pause
    timeout: 300, // 5 minutes timeout
    
    pdf: isPDF ? (params.pdf?.format === "resolution"
      ? {
        printBackground: true,
        width: `${params.width}px`,
        height: `${params.height}px`,
        margin: { top: 0, bottom: 0, left: 0, right: 0 },
        preferCSSPageSize: true,
        displayHeaderFooter: false, // Handle headers/footers in CSS instead
        pageRanges: '', // Capture all pages
      }
      : {
        format: params.pdf?.format || 'A4',
        landscape: !!params.pdf?.landscape,
        printBackground: true,
        margin: { top: 0, bottom: 0, left: 0, right: 0 },
        preferCSSPageSize: true,
        displayHeaderFooter: false,
        pageRanges: '',
      }
    ) : false,
    
    launchOptions: {
      headless: 'new', // Use new headless mode
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--hide-scrollbars',
        '--disable-web-security',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-background-timer-throttling',
        '--force-color-profile=srgb',
        '--disable-background-media-suspend',
        '--disable-field-trial-config',
        '--disable-back-forward-cache',
        '--enable-features=NetworkService,NetworkServiceInProcess',
        '--disable-hang-monitor',
        '--disable-prompt-on-repost',
        '--disable-sync',
        '--disable-translate',
        '--metrics-recording-only',
        '--no-default-browser-check',
        '--safebrowsing-disable-auto-update',
        '--disable-default-apps',
        '--disable-domain-reliability',
        '--disable-component-extensions-with-background-pages',
        '--disable-extensions',
        '--disable-client-side-phishing-detection',
        ...(params.darkMode ? ['--force-dark-mode'] : []),
      ],
      timeout: 90000, // Browser launch timeout
      protocolTimeout: 300000, // 5 minutes protocol timeout
    }
  };
};

const processUrl = async (site, options, params, mimeType) => {
  const { uniqueID, urlDomain, filename, url } = await generateFilename(options, site.url);
  const newFilename = params.keepUrlStructure ? filename : filename.replaceAll("!", "/");

  console.log(`Starting capture for: ${url}`);
  console.log(`Generated filename: ${newFilename}`);

  try {
    const captureStartTime = Date.now();
    const buffer = await internalCaptureWebsite(url, options);
    const captureEndTime = Date.now();
    
    console.log(`Capture completed for ${url} in ${captureEndTime - captureStartTime}ms`);
    
    const imgBuilder = await CustomImageBufferBuilder();
    const pdfBuilder = await CustomPdfBufferBuilder();
    
    if (buffer.type === "pdf") {
      pdfBuilder.append(buffer.pdfBuffer);
      imgBuilder.append(buffer.screenshotBuffer);
      console.log(`PDF buffer size: ${buffer.pdfBuffer?.length || 0} bytes`);
      console.log(`Screenshot buffer size: ${buffer.screenshotBuffer?.length || 0} bytes`);
    } else {
      imgBuilder.append(buffer.screenshotBuffer);
      console.log(`Screenshot buffer size: ${buffer.screenshotBuffer?.length || 0} bytes`);
    }

    // Buffer management and validation
    const finalBuffer = buffer.type === "pdf" ? {
      pdfBuffer: pdfBuilder.getBuffer(),
      screenshotBuffer: imgBuilder.getBuffer()
    } : {
      screenshotBuffer: imgBuilder.getBuffer()
    };

    // Validate buffer sizes
    if (buffer.type === "pdf" && (!finalBuffer.pdfBuffer || finalBuffer.pdfBuffer.length === 0)) {
      throw new Error('PDF buffer is empty or invalid');
    }
    if (!finalBuffer.screenshotBuffer || finalBuffer.screenshotBuffer.length === 0) {
      throw new Error('Screenshot buffer is empty or invalid');
    }

    const saveStartTime = Date.now();
    const result = await saveFile(
      site.source_id,
      options,
      uniqueID,
      urlDomain,
      url,
      options.scripts,
      options.styles,
      newFilename,
      finalBuffer,
      mimeType
    );
    const saveEndTime = Date.now();
    
    console.log(`File save completed for ${url} in ${saveEndTime - saveStartTime}ms`);

    if (result.success) {
      console.log(`Successfully processed: ${url}`);
      return {
        url,
        filename: `${process.env.BUCKET_PUBLIC_URL}/${newFilename}`,
        publicUrl: result.publicUrl,
        success: true,
        timestamp: new Date().toISOString(),
        processing_time: {
          capture: captureEndTime - captureStartTime,
          save: saveEndTime - saveStartTime,
          total: saveEndTime - captureStartTime
        },
        buffer_sizes: {
          screenshot: finalBuffer.screenshotBuffer?.length || 0,
          pdf: finalBuffer.pdfBuffer?.length || 0
        }
      };
    }

    console.error(`Failed to save file for: ${url}`);
    await createScreenshotRecordOnFailure(site, options, params, filename, false, "Failed to save file");
    return { 
      url, 
      success: false, 
      error: "Failed to save file",
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error(`Processing failed for ${url}:`, {
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timeout: error.name === 'TimeoutError',
      navigation: error.message?.includes('navigation'),
      memory: error.message?.includes('memory') || error.message?.includes('Memory')
    });
    
    await createScreenshotRecordOnFailure(site, options, params, filename, false, error.message);
    return { 
      url, 
      success: false, 
      error: error.message,
      error_type: error.name || 'UnknownError',
      timestamp: new Date().toISOString()
    };
  }
};

const takeWebShot = async (req, res) => {
  const socketIO = req?.app?.get('io');
  const params = req.body;

  const validationError = validateRequest(params);
  if (validationError) return res.status(validationError.status).json({
    error: validationError.error,
    success: false
  });

  const options = {
    ...getOptions(params),
    userAgent: process.env.USER_AGENT || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36"
  };

  try {
    const results = await asyncLib.mapLimit(params.urls, 2, async (site) => {
    
      const startTime = Date.now();
      const result = await processUrl(site, options, params, params.mimeType);
      const endTime = Date.now();
      
      socketIO?.emit("screenShotsLogs", {
        ...result,
        processingTime: endTime - startTime
      });
      
      return result;
    });

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    
    console.log(`Screenshot capture completed: ${successful.length}/${results.length} successful`);
    
    res.status(200).json({
      success: true,
      processed: results.length,
      successful: successful.length,
      failed: failed.length,
      results,
      summary: {
        totalProcessed: results.length,
        successfulCaptures: successful.length,
        failedCaptures: failed.length,
        successRate: ((successful.length / results.length) * 100).toFixed(2) + '%'
      }
    });
  } catch (error) {
    console.error("Processing error:", error);
    res.status(500).json({
      error: "Processing failed",
      success: false,
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

const takeWebShotForCron = async (req, res) => {
  const params = req.body;

  const validationError = validateRequest(params);

  const options = {
    ...getOptions(params),
    userAgent: process.env.USER_AGENT || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
  };

  try {
    await asyncLib.mapLimit(params.urls, 3, async (site) => {
      const result = await processUrl(site, options, params, params.mimeType);
      return result;
    });

    console.log("screenshots processed");

  } catch (error) {
    console.error("Processing error:", error);
  }
};

module.exports = { takeWebShot, takeWebShotForCron };