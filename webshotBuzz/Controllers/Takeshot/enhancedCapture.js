const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const RecaptchaPlugin = require('puppeteer-extra-plugin-recaptcha');
const AdblockerPlugin = require('puppeteer-extra-plugin-adblocker');
// const TimezonePlugin = require('puppeteer-extra-plugin-timezone');
const BlockResourcesPlugin = require('puppeteer-extra-plugin-block-resources');
const { wait } = require('../../utils/utils');
const { getPluginConfig } = require('./pluginConfig');

// Initialize plugins with configurations
const initializePlugins = () => {
  try {
    // Stealth Plugin - Always enabled
    const stealthConfig = getPluginConfig('stealth');
    if (stealthConfig.enabled) {
      puppeteer.use(StealthPlugin());
      console.log('✓ Stealth plugin initialized');
    }

    // reCAPTCHA Plugin
    const recaptchaConfig = getPluginConfig('recaptcha');
    if (recaptchaConfig.enabled) {
      puppeteer.use(RecaptchaPlugin({
        provider: recaptchaConfig.provider,
        visualFeedback: recaptchaConfig.visualFeedback,
        throwOnError: recaptchaConfig.throwOnError,
        solveInViewportOnly: recaptchaConfig.solveInViewportOnly,
        solveScoreBased: recaptchaConfig.solveScoreBased,
        solveInactiveChallenges: recaptchaConfig.solveInactiveChallenges
      }));
      console.log('✓ reCAPTCHA plugin initialized');
    }

    // Adblocker Plugin
    const adblockerConfig = getPluginConfig('adblocker');
    if (adblockerConfig.enabled) {
      puppeteer.use(AdblockerPlugin({
        blockTrackers: adblockerConfig.blockTrackers,
        useCache: adblockerConfig.useCache,
        disableDefaultLists: adblockerConfig.disableDefaultLists
      }));
      console.log('✓ Adblocker plugin initialized');
    }

    // Timezone Plugin
    // const timezoneConfig = getPluginConfig('timezone');
    // if (timezoneConfig.enabled) {
    //   puppeteer.use(TimezonePlugin({ timezone: timezoneConfig.defaultTimezone }));
    //   console.log(`✓ Timezone plugin initialized (${timezoneConfig.defaultTimezone})`);
    // }

    // Block Resources Plugin
    const blockResourcesConfig = getPluginConfig('blockResources');
    if (blockResourcesConfig.enabled) {
      puppeteer.use(BlockResourcesPlugin());
      console.log('✓ Block Resources plugin initialized');
    }

    console.log('All plugins initialized successfully');
  } catch (error) {
    console.error('Plugin initialization error:', error.message);
  }
};

// Initialize plugins when module loads
initializePlugins();

/**
 * Enhanced page preparation for better screenshot capture
 */
const preparePageForCapture = async (page, options) => {
  try {
    console.log('Preparing page for enhanced capture...');

    // Inject CSS to ensure proper content visibility
    await page.addStyleTag({
      content: `
        /* Ensure all content is visible for capture */
        * {
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        /* Fix for elements that might be hidden */
        [style*="display: none"], [hidden] {
          display: block !important;
          visibility: visible !important;
        }
        
        /* Ensure proper positioning for capture */
        .fixed, .sticky {
          position: relative !important;
        }
        
        /* Remove ALL modal and overlay elements that might interfere */
        .modal, .modal-backdrop, .overlay, .popup-overlay, .popup, .dialog, .lightbox,
        .fancybox, .colorbox, .shadowbox, .thickbox, .facebox, .reveal-modal, .remodal,
        [class*="modal"], [class*="popup"], [class*="overlay"], [class*="dialog"],
        [id*="modal"], [id*="popup"], [id*="overlay"], [id*="dialog"],
        [role="dialog"], [aria-modal="true"], .backdrop, .mask, .screen{
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          z-index: -9999 !important;
        }
        
        /* Ensure images are loaded and visible */
        img {
          opacity: 1 !important;
          visibility: visible !important;
        }
        
        /* Remove loading states */
        .loading, .spinner, .skeleton {
          display: none !important;
        }
        
        /* Ensure text is visible */
        * {
          opacity: 1 !important;
          visibility: visible !important;
        }
        
        /* Fix for lazy loaded content */
        [data-src], [data-lazy-src] {
          opacity: 1 !important;
        }
      `
    });

    // Inject JavaScript to handle dynamic content
    await page.evaluate(() => {
      // Force load all lazy images
      const lazyImages = document.querySelectorAll('img[data-src], img[data-lazy-src], img[loading="lazy"]');
      lazyImages.forEach(img => {
        if (img.dataset.src) img.src = img.dataset.src;
        if (img.dataset.lazySrc) img.src = img.dataset.lazySrc;
        img.loading = 'eager';
      });

      // Trigger any intersection observers
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          // Image is in viewport, ensure it's loaded
          if (!img.complete && img.src) {
            img.loading = 'eager';
          }
        }
      });

      // Remove loading overlays, spinners, and modals
      const elementsToRemove = document.querySelectorAll(
        '.loading, .spinner, .loader, .skeleton, .placeholder, ' +
        '[class*="loading"], [class*="spinner"], [class*="loader"], ' +
        '[id*="loading"], [id*="spinner"], [id*="loader"], ' +
        '.modal, .modal-backdrop, .overlay, .popup-overlay, .popup, .dialog, .lightbox, ' +
        '.fancybox, .colorbox, .shadowbox, .thickbox, .facebox, .reveal-modal, .remodal, ' +
        '[class*="modal"], [class*="popup"], [class*="overlay"], [class*="dialog"], ' +
        '[id*="modal"], [id*="popup"], [id*="overlay"], [id*="dialog"], ' +
        '[role="dialog"], [aria-modal="true"], .backdrop, .mask, .screen, ' +
        '.cookie-banner, .cookie-notice, .gdpr-banner, .consent-banner, ' +
        '.notification, .toast, .alert-banner, .promo-banner, .ad-banner'
      );
      elementsToRemove.forEach(el => {
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.style.zIndex = '-9999';
        el.remove();
      });

      // Expand any collapsed content
      const expandables = document.querySelectorAll('[aria-expanded="false"], .collapsed');
      expandables.forEach(el => {
        if (el.click && typeof el.click === 'function') {
          try {
            el.click();
          } catch (e) {
            // Ignore click errors
          }
        }
      });

      return true;
    });

    // Remove all modals and overlays
    await removeAllModalsAndOverlays(page);

    await page.evaluate(() => {

      // Handle headers
      document.querySelectorAll('header, .header, [role="banner"]').forEach(header => {
        const style = window.getComputedStyle(header);
        if (style.position === 'fixed' || style.position === 'sticky') {
          header.style.position = 'relative';
          header.style.top = '0';
          header.style.left = '0';
          header.style.right = '0';
          header.style.zIndex = '1';
          header.style.transform = 'none';
          // Move to top if not already
          if (header.parentNode === document.body && document.body.firstChild !== header) {
            document.body.insertBefore(header, document.body.firstChild);
          }
        }
      });
      // Handle footers
      document.querySelectorAll('footer, .footer, [role="contentinfo"]').forEach(footer => {
        const style = window.getComputedStyle(footer);
        if (style.position === 'fixed' || style.position === 'sticky') {
          footer.style.position = 'relative';
          footer.style.bottom = '0';
          footer.style.left = '0';
          footer.style.right = '0';
          footer.style.zIndex = '1';
          footer.style.transform = 'none';
          // Move to bottom if not already
          if (footer.parentNode === document.body && document.body.lastChild !== footer) {
            document.body.appendChild(footer);
          }
        }
      });
    });

    console.log('Page preparation completed');
    return true;
  } catch (error) {
    console.warn('Page preparation failed:', error.message);
    return false;
  }
};

/**
 * Advanced content loading strategy
 */
const waitForAdvancedContentLoad = async (page, options) => {
  try {
    console.log('Starting advanced content loading...');

    // Wait for network activity to settle (skip for modern sites with continuous activity)
    console.log('Waiting for content to stabilize...');
    // Modern websites often have continuous background activity (analytics, tracking, etc.)
    // so networkidle0 rarely resolves. Use a fixed wait instead.
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Wait for fonts
    await Promise.race([
      page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        return true;
      }),
      new Promise(resolve => setTimeout(resolve, 8000))
    ]);

    // Advanced image loading strategy
    await Promise.race([
      page.evaluate(async () => {
        const loadImage = (img) => {
          return new Promise((resolve) => {
            if (img.complete) {
              resolve();
              return;
            }

            const timeout = setTimeout(() => resolve(), 8000); // 8s per image max

            img.onload = () => {
              clearTimeout(timeout);
              resolve();
            };

            img.onerror = () => {
              clearTimeout(timeout);
              resolve();
            };

            // Force reload if not loaded
            if (!img.src && (img.dataset.src || img.dataset.lazySrc)) {
              img.src = img.dataset.src || img.dataset.lazySrc;
            }
          });
        };

        const allImages = Array.from(document.querySelectorAll('img'));
        console.log(`Loading ${allImages.length} images...`);

        await Promise.all(allImages.map(loadImage));

        // Wait for any background images
        const elementsWithBgImages = Array.from(document.querySelectorAll('*')).filter(el => {
          const style = window.getComputedStyle(el);
          return style.backgroundImage && style.backgroundImage !== 'none';
        });

        // Give background images time to load
        await new Promise(resolve => setTimeout(resolve, 2000));

        return true;
      }),
      new Promise(resolve => setTimeout(resolve, 30000)) // 30s max for all images
    ]);

    // Wait for dynamic content to stabilize
    await page.evaluate(async () => {
      let lastHeight = 0;
      let stableCount = 0;
      const maxAttempts = 10;

      for (let i = 0; i < maxAttempts; i++) {
        const currentHeight = Math.max(
          document.body.scrollHeight,
          document.body.offsetHeight,
          document.documentElement.clientHeight,
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight
        );

        if (currentHeight === lastHeight) {
          stableCount++;
          if (stableCount >= 3) break; // Height stable for 3 checks
        } else {
          stableCount = 0;
        }

        lastHeight = currentHeight;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      return true;
    });

    // Remove any modals that might have appeared during loading
    await removeAllModalsAndOverlays(page);

    console.log('Advanced content loading completed');
    return true;
  } catch (error) {
    console.warn('Advanced content loading failed:', error.message);
    return false;
  }
};

/**
 * Enhanced scrolling strategy for full page capture
 */
const performEnhancedScrolling = async (page, viewportOptions, options) => {
  try {
    console.log('Starting enhanced scrolling...');

    await page.evaluate(async (viewport, pause) => {
      const getPageDimensions = () => {
        const body = document.body;
        const html = document.documentElement;

        return {
          height: Math.max(
            body.scrollHeight,
            body.offsetHeight,
            html.clientHeight,
            html.scrollHeight,
            html.offsetHeight
          ),
          width: Math.max(
            body.scrollWidth,
            body.offsetWidth,
            html.clientWidth,
            html.scrollWidth,
            html.offsetWidth
          )
        };
      };

      let dimensions = getPageDimensions();
      const scrollStep = Math.min(viewport.height / 3, 300); // Smaller steps for better loading
      const horizontalScrollStep = Math.min(viewport.width / 3, 300);

      console.log(`Page dimensions: ${dimensions.width}x${dimensions.height}`);

      // Vertical scrolling to load all content
      let currentY = 0;
      while (currentY < dimensions.height) {
        window.scrollTo(0, currentY);
        await new Promise(resolve => setTimeout(resolve, pause / 6));

        currentY += scrollStep;

        // Check if page height changed (new content loaded)
        const newDimensions = getPageDimensions();
        if (newDimensions.height > dimensions.height) {
          dimensions = newDimensions;
          console.log(`Page height increased to: ${dimensions.height}`);
        }
      }

      // Horizontal scrolling if needed (for wide content)
      if (dimensions.width > viewport.width) {
        let currentX = 0;
        while (currentX < dimensions.width) {
          window.scrollTo(currentX, 0);
          await new Promise(resolve => setTimeout(resolve, pause / 8));
          currentX += horizontalScrollStep;
        }
      }

      // Scroll to bottom and wait
      window.scrollTo(0, dimensions.height);
      await new Promise(resolve => setTimeout(resolve, pause));

      // Final scroll back to top
      window.scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, pause));

      return dimensions;
    }, viewportOptions, options.pause);

    console.log('Enhanced scrolling completed');
    return true;
  } catch (error) {
    console.warn('Enhanced scrolling failed:', error.message);
    return false;
  }
};

/**
 * PDF-specific preparation
 */
const preparePDFContent = async (page, options) => {
  try {
    console.log('Preparing content for PDF capture...');

    await page.addStyleTag({
      content: `
        @media print {
          /* Ensure proper page breaks */
          @page {
            margin: 0;
            size: ${options.width}px auto;
          }
          
          /* Header styling for PDF */
          header, .header {
            position: relative !important;
            page-break-inside: avoid !important;
            page-break-after: avoid !important;
            display: block !important;
            visibility: visible !important;
          }
          
          /* Footer styling for PDF */
          footer, .footer {
            position: relative !important;
            page-break-inside: avoid !important;
            page-break-before: avoid !important;
            display: block !important;
            visibility: visible !important;
          }
          
          /* Ensure content flows properly */
          body {
            margin: 0 !important;
            padding: 0 !important;
          }
          
          /* Fix for fixed/sticky elements */
          .fixed, .sticky, .navbar {
            position: relative !important;
          }
          
          /* Ensure all content is visible in PDF */
          * {
            visibility: visible !important;
            opacity: 1 !important;
          }
          
          /* Hide unnecessary elements in PDF */
          .no-print, .screen-only {
            display: none !important;
          }
        }
      `
    });

    // Ensure headers and footers are properly positioned
    await page.evaluate(() => {
      // Handle headers
      document.querySelectorAll('header, .header, [role="banner"]').forEach(header => {
        const style = window.getComputedStyle(header);
        if (style.position === 'fixed' || style.position === 'sticky') {
          header.style.position = 'relative';
          header.style.top = '0';
          header.style.left = '0';
          header.style.right = '0';
          header.style.zIndex = '1';
          header.style.transform = 'none';
          // Move to top if not already
          if (header.parentNode === document.body && document.body.firstChild !== header) {
            document.body.insertBefore(header, document.body.firstChild);
          }
        }
      });
      // Handle footers
      document.querySelectorAll('footer, .footer, [role="contentinfo"]').forEach(footer => {
        const style = window.getComputedStyle(footer);
        if (style.position === 'fixed' || style.position === 'sticky') {
          footer.style.position = 'relative';
          footer.style.bottom = '0';
          footer.style.left = '0';
          footer.style.right = '0';
          footer.style.zIndex = '1';
          footer.style.transform = 'none';
          // Move to bottom if not already
          if (footer.parentNode === document.body && document.body.lastChild !== footer) {
            document.body.appendChild(footer);
          }
        }
      });
    });

    console.log('PDF content preparation completed');
    return true;
  } catch (error) {
    console.warn('PDF preparation failed:', error.message);
    return false;
  }
};

/**
 * Aggressively remove all modals, overlays, and popups
 */
const removeAllModalsAndOverlays = async (page) => {
  try {
    console.log('Removing all modals and overlays...');

    // Press Escape key to close modals
    await page.keyboard.press('Escape');
    await wait(200);
    await page.keyboard.press('Escape');
    await wait(500);

    // Remove all modal elements
    await page.evaluate(() => {

      const modalSelectors = [
        '.modal', '.modal-backdrop', '.overlay', '.popup', '.dialog', '.lightbox',
        '[class*="modal"]', '[class*="popup"]', '[class*="overlay"]', '[class*="dialog"]',
        '[role="dialog"]', '[aria-modal="true"]', '.backdrop', '.mask', '.screen',
        '.cookie-banner', '.gdpr-banner', '.consent-banner'
      ];

      const allModals = [];
      modalSelectors.forEach(selector => {
        try {
          document.querySelectorAll(selector).forEach(el => allModals.push(el));
        } catch (e) { }
      });

      // Also find high z-index elements
      document.querySelectorAll('*').forEach(el => {
        const zIndex = parseInt(window.getComputedStyle(el).zIndex);
        if (zIndex > 1000) {
          const rect = el.getBoundingClientRect();
          if (rect.width * rect.height > window.innerWidth * window.innerHeight * 0.1) {
            allModals.push(el);
          }
        }
      });

      // Remove all found elements
      allModals.forEach(el => {
        try {
          el.style.display = 'none';
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          el.remove();
        } catch (e) { }
      });

      document.body.style.overflow = 'visible';
      return allModals.length;
    });

    console.log('Modal removal completed');
    return true;
  } catch (error) {
    console.warn('Modal removal failed:', error.message);
    return false;
  }
};

module.exports = {
  preparePageForCapture,
  waitForAdvancedContentLoad,
  performEnhancedScrolling,
  preparePDFContent,
  removeAllModalsAndOverlays,
  initializePlugins
};
