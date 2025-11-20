/**
 * Puppeteer Enhanced Plugins Configuration
 * This file contains default configurations for all the enhanced plugins
 */

const PLUGIN_CONFIGS = {
  // Stealth Plugin - Always enabled for better bot detection avoidance
  stealth: {
    enabled: true
  },

  // reCAPTCHA Plugin Configuration
  recaptcha: {
    enabled: true,
    provider: {
      id: '2captcha', // or 'anticaptcha', 'deathbycaptcha'
      token: process.env.RECAPTCHA_SOLVER_TOKEN || 'XXXXXXX' // Add your token in .env
    },
    visualFeedback: true, // colorize reCAPTCHAs (violet = detected, green = solved)
    throwOnError: false, // Don't throw errors if solving fails
    solveInViewportOnly: false, // Solve reCAPTCHAs outside viewport as well
    solveScoreBased: true, // Solve score-based reCAPTCHAs
    solveInactiveChallenges: true // Solve inactive challenges
  },

  // Ad Blocker Plugin Configuration
  adblocker: {
    enabled: true,
    blockTrackers: true, // Block tracking scripts
    blockAds: true, // Block advertisements
    useCache: true, // Cache filter lists for better performance
    disableDefaultLists: false, // Use default filter lists
    additionalBlockLists: [
      // Add custom block lists URLs here if needed
      // 'https://easylist.to/easylist/easylist.txt',
      // 'https://easylist.to/easylist/easyprivacy.txt'
    ]
  },

  // Timezone Plugin Configuration
  timezone: {
    enabled: true,
    defaultTimezone: 'America/New_York', // Default timezone
    availableTimezones: [
      'America/New_York',
      'America/Los_Angeles',
      'Europe/London',
      'Europe/Paris',
      'Asia/Tokyo',
      'Asia/Shanghai',
      'Australia/Sydney',
      'UTC'
    ]
  },

  // Block Resources Plugin Configuration
  blockResources: {
    enabled: true,
    defaultBlockedTypes: [
      'font',
      'media',
      'texttrack',
      'eventsource',
      'websocket',
      'manifest',
      'other'
    ],
    // Additional blocking options
    blockImages: false, // Set to true to block images for faster loading
    blockCSS: false, // Set to true to block CSS (may break layout)
    blockJavaScript: false, // Set to true to block JS (may break functionality)
    customBlocks: {
      // Block specific domains or resources
      domains: [
        // 'google-analytics.com',
        // 'facebook.com',
        // 'doubleclick.net'
      ],
      patterns: [
        // Block URLs matching these patterns
        // '*analytics*',
        // '*tracking*',
        // '*ads*'
      ]
    }
  }
};

/**
 * Browser configuration options
 */
const BROWSER_CONFIGS = {
  // Default browser launch options
  default: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-web-security',
      '--disable-features=TranslateUI',
      '--disable-ipc-flooding-protection'
    ]
  },

  // Performance optimized config
  performance: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-web-security',
      '--disable-features=TranslateUI',
      '--disable-ipc-flooding-protection',
      '--disable-extensions',
      '--disable-plugins',
      '--disable-images',
      '--disable-javascript'
    ]
  },

  // Debug mode config
  debug: {
    headless: false,
    devtools: true,
    slowMo: 50,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  }
};

/**
 * Common user agents for different scenarios
 */
const USER_AGENTS = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0',
  safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
  mobile: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  bot: 'Googlebot/2.1 (+http://www.google.com/bot.html)'
};

/**
 * Common viewport configurations
 */
const VIEWPORTS = {
  desktop: { width: 1920, height: 1080 },
  laptop: { width: 1366, height: 768 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 667 },
  mobile_landscape: { width: 667, height: 375 }
};

/**
 * Get configuration for a specific plugin
 */
const getPluginConfig = (pluginName, overrides = {}) => {
  const baseConfig = PLUGIN_CONFIGS[pluginName] || {};
  return { ...baseConfig, ...overrides };
};

/**
 * Get browser configuration
 */
const getBrowserConfig = (configName = 'default', overrides = {}) => {
  const baseConfig = BROWSER_CONFIGS[configName] || BROWSER_CONFIGS.default;
  return { 
    ...baseConfig, 
    ...overrides,
    args: [...(baseConfig.args || []), ...(overrides.args || [])]
  };
};

module.exports = {
  PLUGIN_CONFIGS,
  BROWSER_CONFIGS,
  USER_AGENTS,
  VIEWPORTS,
  getPluginConfig,
  getBrowserConfig
};
