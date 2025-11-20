const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { PuppeteerBlocker } = require('@ghostery/adblocker-puppeteer');
const fetch = require('cross-fetch');
const fs = require('fs');
const path = require('path');
const { wait } = require('../../utils/utils');
const {
  preparePageForCapture,
  waitForAdvancedContentLoad,
  performEnhancedScrolling,
  preparePDFContent
} = require('./enhancedCapture');

// Add stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

const assert = (value, message) => {
  if (!value) {
    throw new Error(message);
  }
};

const isUrl = (string) => /^(https?|file):\/\/|^data:/.test(string);

const validateOptions = (options) => {
  assert(
    !(options.clip && options.element),
    "The `clip` and `element` option are mutually exclusive"
  );
  assert(
    !(options.clip && options.fullPage),
    "The `clip` and `fullPage` option are mutually exclusive"
  );
};

const cleanupResources = async (page, browser, options) => {
  try {
    if (page && !page.isClosed()) {
      try {
        const cookies = await page.cookies();
        if (cookies && cookies.length > 0) {
          await Promise.all(cookies.map(cookie =>
            page.deleteCookie({ name: cookie.name, domain: cookie.domain, path: cookie.path })
          ));
        }
      } catch (cookieError) {
        console.error('Error deleting cookies:', cookieError);
      }

      await page.close();
    }
  } catch (closePageError) {
    console.error('Error closing page:', closePageError);
  }

  try {
    if (browser && browser.isConnected() && !options._keepAlive) {
      await browser.close();
    }
  } catch (closeBrowserError) {
    console.error('Error closing browser:', closeBrowserError);
  }
};



const internalCaptureWebsite = async (input, pageOptions) => {
  validateOptions(pageOptions);
  options = {
    defaultBackground: false,
    timeout: 300, // Increased to 5 minutes
    debug: false,
    _keepAlive: false,
    isJavaScriptEnabled: true,
    disableAnimations: true,
    inset: 0,
    pause: 8000, // Increased pause time for better content loading
    waitForImages: true,
    waitForFonts: true,
    // quality: 1,
    ...pageOptions,
  };

  const timeoutInMilliseconds = options.timeout * 1000;

  const viewportOptions = {
    width: options.width,
    height: options.height,
    deviceScaleFactor: options.scaleFactor,
  };

  const screenshotOptions = {
    ...(options.type && { type: options.type }),
    ...(options.quality && { quality: options.quality * 100 }),
    ...(options.fullPage && { fullPage: options.fullPage }),
    ...(options.defaultBackground && { omitBackground: options.defaultBackground }),
  };

  let browser;
  let page;
  try {
    browser = await puppeteer.launch({
      ...options.launchOptions,
      protocolTimeout: options.launchOptions?.protocolTimeout,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--hide-scrollbars',
        '--disable-web-security',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-background-timer-throttling',
        '--force-color-profile=srgb',
        '--disable-background-media-suspend',
        '--disable-renderer-backgrounding',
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
      ]
    });

    page = await browser.newPage();

    // const pageContent = await page.content();

    // const filePath = path.resolve(__dirname, 'pageContent.html');

    // fs.writeFileSync(filePath, pageContent, 'utf-8');

    // Enhanced page configuration
    await page.setBypassCSP(true);
    options.isJavaScriptEnabled = input.startsWith('https://mediadir.eventassay.com/')
      ? false
      : true;
    await page.setJavaScriptEnabled(options.isJavaScriptEnabled);
    await page.setViewport(viewportOptions);

    // Set comprehensive timeouts
    await page.setDefaultNavigationTimeout(timeoutInMilliseconds);
    await page.setDefaultTimeout(timeoutInMilliseconds);

    // Enhanced user agent and headers
    if (options.userAgent) {
      await page.setUserAgent(options.userAgent);
    }

    // Set additional headers to mimic real browser
    await page.setExtraHTTPHeaders({
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1',
    });

    if (options.blockAds) {
      const blocker = await PuppeteerBlocker.fromPrebuiltAdsAndTracking(fetch, {
        path: "engine.bin",
        read: fs.readFile,
        write: fs.writeFile,
      });
      await blocker.enableBlockingInPage(page);
    }

    // Enhanced dark mode support
    if (options.darkMode) {
      await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: 'dark' },
        { name: 'prefers-reduced-motion', value: 'reduce' }
      ]);
      await page.addStyleTag({
        content: `
          html, body {
            background-color: #121212 !important;
            color: #e0e0e0 !important;
          }
          
          * {
            color-scheme: dark !important;
          }
      
          img, video {
            filter: brightness(0.8);
          }
      
          a {
            color: #8ab4f8 !important;
          }
          
          input, textarea, select {
            background-color: #2d2d2d !important;
            color: #e0e0e0 !important;
            border-color: #555 !important;
          }
        `
      });
    } else {
      await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: 'light' },
        { name: 'prefers-reduced-motion', value: 'reduce' }
      ]);
    }

    // Navigate with enhanced waiting strategy that works for all sites
    console.log(`Navigating to: ${input}`);
    
    // Use a more reliable waiting strategy that works for modern websites
    // Many sites have continuous background activity (analytics, tracking, etc.)
    // so networkidle0 often never resolves. Use domcontentloaded + load instead.
    const waitUntil = ["domcontentloaded", "load"];
    
    await page.goto(input, {
      timeout: timeoutInMilliseconds,
      waitUntil: waitUntil,
    });

    // Wait for initial content load
    await wait(options.pause);

    await page.evaluate(() => {
      const loader = document.querySelector('.loader-wrap');
      if (loader) {
        loader.remove();
      }
    });

    await page.emulateMediaType('screen');

    // Enhanced content loading wait
    await waitForAdvancedContentLoad(page, options);

    // Prepare page for better capture
    // await preparePageForCapture(page, options);

    // Remove cookie banners and overlays before proceeding
    await removeCookieBannersAndOverlays(page);

    // Handle custom scripts and styles
    if (typeof handleScriptsAndStyles === 'function') {
      await handleScriptsAndStyles(page, options);
      await wait(2000); // Wait after script/style injection
    }

    // Handle animations
    if (typeof handleAnimations === 'function') {
      await handleAnimations(page, options);
    }

    // Enhanced full page scrolling for better content capture
    if (screenshotOptions.fullPage) {
      await performEnhancedScrolling(page, viewportOptions, options);
    }

    // PDF-specific preparation
    if (options.pdf) {
      await preparePDFContent(page, options);
    }

    // Final wait before screenshot
    await wait(3000);

    // Handle inset option
    if (typeof handleInsetOption === 'function') {
      handleInsetOption(options, screenshotOptions);
    }

    // Enhanced PDF generation with proper header/footer handling
    if (options.pdf) {
      const pdfOptions = {
        ...options.pdf,
        preferCSSPageSize: true,
        printBackground: true,
        displayHeaderFooter: false, // We handle headers/footers in CSS
        margin: options.pdf.margin || { top: 0, bottom: 0, left: 0, right: 0 },
      };

      // Add CSS for proper header/footer positioning in PDF
      await page.addStyleTag({
        content: `
          @media print {
            @page {
              margin: 0;
              size: ${options.width}px ${options.height}px;
            }
            
            html, body {
              width: ${options.width}px !important;
              height: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
            }
            
            header, .header {
              position: relative !important;
              page-break-inside: avoid !important;
              page-break-after: avoid !important;
            }
            
            footer, .footer {
              position: relative !important;
              page-break-inside: avoid !important;
              page-break-before: avoid !important;
            }
            
            .sticky, .fixed, .navbar {
              position: relative !important;
            }
          }
        `
      });

      return {
        type: options.format,
        pdfBuffer: await page.pdf(pdfOptions),
        screenshotBuffer: await page.screenshot(screenshotOptions),
      };
    }

    // const pageContent1 = await page.content();

    // const filePath1 = path.resolve(__dirname, 'pageContent1.html');

    // fs.writeFileSync(filePath1, pageContent1, 'utf-8');

    return {
      type: options.format,
      pdfBuffer: null,
      screenshotBuffer: await page.screenshot(screenshotOptions),
    };

  } catch (error) {
    console.error('Error in internalCaptureWebsite:', error);
    throw error;
  } finally {
    if (typeof cleanupResources === 'function') {
      await cleanupResources(page, browser, options);
    } else {
      if (!options._keepAlive) {
        if (page) await page.close();
        if (browser) await browser.close();
      }
    }
  }
};

module.exports = {
  internalCaptureWebsite
};

// Helpers

// Remove cookie banners and overlays that might interfere with capture
const removeCookieBannersAndOverlays = async (page) => {
  try {
    await Promise.race([
      page.evaluate(() => {
        // Remove cookie banners and consent dialogs
        const selectors = [
          '[class*="cookie"]', '[id*="cookie"]',
          '[class*="consent"]', '[id*="consent"]',
          '[class*="gdpr"]', '[id*="gdpr"]',
          '[class*="privacy"]', '[id*="privacy"]',
          '[class*="banner"]', '[id*="banner"]',
          '[class*="popup"]', '[id*="popup"]',
          '[class*="modal"]', '[id*="modal"]',
          '[class*="overlay"]', '[id*="overlay"]',
          '.cookie-banner', '.consent-banner',
          '.privacy-notice', '.gdpr-notice',
          '[role="dialog"]', '[role="alertdialog"]'
        ];

        selectors.forEach(selector => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              // Check if element looks like a cookie banner/popup
              const text = el.textContent?.toLowerCase() || '';
              if (text.includes('cookie') || text.includes('consent') ||
                text.includes('privacy') || text.includes('accept') ||
                text.includes('agree') || text.includes('gdpr')) {
                el.remove();
              }
            });
          } catch (e) {
            // Ignore selector errors
          }
        });

        // Remove elements with high z-index that might be overlays
        const allElements = document.querySelectorAll('*');
        allElements.forEach(el => {
          const style = window.getComputedStyle(el);
          const zIndex = parseInt(style.zIndex);
          if (zIndex > 1000 && (style.position === 'fixed' || style.position === 'absolute')) {
            const rect = el.getBoundingClientRect();
            if (rect.width > window.innerWidth * 0.5 || rect.height > window.innerHeight * 0.5) {
              el.remove();
            }
          }
        });

        return true;
      }),
      new Promise(resolve => setTimeout(resolve, 5000)) // 5s max wait
    ]);
  } catch (error) {
    console.warn('Cookie banner removal failed:', error.message);
  }
};

// Enhanced animations handler
const handleAnimations = async (page, options) => {
  if (options.disableAnimations) {
    try {
      await Promise.race([
        page.evaluate(() => {
          const css = `
            *, *::before, *::after {
              animation-duration: 0.001ms !important;
              animation-delay: 0.001ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.001ms !important;
              transition-delay: 0.001ms !important;
              scroll-behavior: auto !important;
            }
            
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
            @keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(0); } }
          `;

          const style = document.createElement("style");
          style.textContent = css;
          document.head.appendChild(style);

          // Disable CSS animations via JS
          const elementsWithAnimation = document.querySelectorAll('*');
          elementsWithAnimation.forEach(el => {
            el.style.animationDuration = '0.001ms';
            el.style.transitionDuration = '0.001ms';
          });

          return true;
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Animation disable timeout')), 10000))
      ]);
    } catch (animationError) {
      console.warn('Animation disable failed:', animationError.message);
    }
  }
};

const getInjectKey = (ext, value) =>
  isUrl(value) ? "url" : value.endsWith(`.${ext}`) ? "path" : "content";



const handleScriptsAndStyles = async (page, options) => {
  if (options.scripts && options.scripts.length > 0) {
    await Promise.all(
      options.scripts.map((script) =>
        page.addScriptTag({
          [getInjectKey("js", script)]: script,
        })
      )
    );

    await wait(options.pause);
  }

  if (options.styles && options.styles.length > 0) {
    await Promise.all(
      options.styles.map((style) =>
        page.addStyleTag({
          [getInjectKey("css", style)]: style,
        })
      )
    );
  }
};

const handleInsetOption = (options, screenshotOptions) => {
  if (options.inset) {
    const inset = typeof options.inset === 'number' ? { top: options.inset, bottom: options.inset, left: options.inset, right: options.inset } : options.inset;
    const clip = screenshotOptions.clip || { x: 0, y: 0, width: options.width, height: options.height };

    screenshotOptions.clip = {
      x: clip.x + (inset.left || 0),
      y: clip.y + (inset.top || 0),
      width: clip.width - (inset.left || 0) - (inset.right || 0),
      height: clip.height - (inset.top || 0) - (inset.bottom || 0)
    };
  }
};

