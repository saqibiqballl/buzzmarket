# Market Radar Backend - Unified Service Manager

This root package provides unified management for all Market Radar microservices with proper logging, process management, and developer tools.

## 🚀 Quick Start

```bash
# Install root dependencies
npm install

# Install all service dependencies
npm run install:all

# Start all services in development mode
npm run dev

# Check service status
npm run status
```

## 📋 Available Services (Startup Priority Order)

| Priority | Service | HTTP Port | Socket Port | Description |
|----------|---------|-----------|-------------|-------------|
| 🥇 **1st** | **SocialBuzz** | 5000 | 5011 | Social media monitoring & authentication |
| 🥈 **2nd** | **CampaignBuilder** | 4000 | 4001 | Mautic integration & SAML SSO |
| 🥉 **3rd** | **MediaBuzz** | 3000 | 5012 | Media content analysis |
| **4th** | **VideoBuzz** | 3090 | 5014 | Video content tracking |
| **5th** | **WebshotBuzz** | 3060 | 3061 | Web screenshot automation |

> **Note**: Services start in priority order with SocialBuzz first (handles authentication) followed by CampaignBuilder (SSO), then the others.

## 🛠️ Commands

### Development Commands
```bash
npm run dev              # Start all services in development mode
npm run dev:social       # Start only SocialBuzz
npm run dev:media        # Start only MediaBuzz  
npm run dev:video        # Start only VideoBuzz
npm run dev:webshot      # Start only WebshotBuzz
npm run dev:campaign     # Start only CampaignBuilder
```

### Production Commands
```bash
npm run start            # Start all services in production mode
npm run start:social     # Start only SocialBuzz (production)
npm run start:media      # Start only MediaBuzz (production)
npm run start:video      # Start only VideoBuzz (production)  
npm run start:webshot    # Start only WebshotBuzz (production)
npm run start:campaign   # Start only CampaignBuilder (production)
```

### Management Commands
```bash
npm run install:all      # Install dependencies for all services
npm run status          # Check status of all services
npm run logs            # View latest logs from all services
npm run logs --watch    # Watch logs in real-time
npm run stop            # Stop all running services
npm run clean           # Clean node_modules and package-lock files
```

## 📊 Features

### 🎨 Colored Logging
Each service has its own color-coded logs for easy identification:
- **SocialBuzz**: Blue
- **MediaBuzz**: Green  
- **VideoBuzz**: Yellow
- **WebshotBuzz**: Magenta
- **CampaignBuilder**: Cyan

### 🔄 Auto-Restart & Hot Reload
- **Development Mode**: Uses nodemon for automatic restarts on file changes
- **Crash Recovery**: Services automatically restart on crashes with a 3-second delay
- **Priority Startup**: SocialBuzz starts first (3-second delay), others follow with 2-second intervals

### 🛡️ Graceful Shutdown
- Handles Ctrl+C gracefully
- Gives services 5 seconds to shutdown cleanly
- Force kills if necessary

### 📦 Dependency Management
- Automatically installs missing dependencies
- Workspace configuration for npm workspaces
- Centralized dependency management

### 🔍 Process Monitoring
- Port conflict detection
- Process status monitoring
- Automatic cleanup on exit

## 📁 Directory Structure

```
market-radar-backend/
├── package.json              # Root package with unified scripts
├── scripts/                  # Management scripts
│   ├── dev-all.js           # Main development script
│   ├── start-all.js         # Production startup
│   ├── dev-service.js       # Individual service dev
│   ├── start-service.js     # Individual service prod
│   ├── install-all.js       # Install all dependencies
│   ├── status.js            # Service status checker
│   ├── logs.js              # Log viewer
│   ├── stop.js              # Stop all services
│   └── clean.js             # Clean dependencies
├── socialBuzz/              # Service directories
├── mediaBuzz/
├── videoBuzz/
├── webshotBuzz/
└── campaignBuilder/
```

## 🔧 Environment Setup

Each service requires its own `.env` file. Copy `.env.example` to `.env` in each service directory:

```bash
# Copy environment files for all services
cp socialBuzz/.env.example socialBuzz/.env
cp mediaBuzz/.env.example mediaBuzz/.env
cp videoBuzz/.env.example videoBuzz/.env
cp webshotBuzz/.env.example webshotBuzz/.env
cp campaignBuilder/.env.example campaignBuilder/.env
```

## 📝 Logs

### Log Locations
Each service stores logs in its own `logs/` directory:
- `socialBuzz/logs/`
- `mediaBuzz/logs/`
- `videoBuzz/logs/`
- `webshotBuzz/logs/`
- `campaignBuilder/logs/`

### Viewing Logs
```bash
npm run logs            # View latest 10 lines from each service
npm run logs --watch    # Real-time log monitoring
```

## 🚨 Troubleshooting

### Port Conflicts
If you get port conflict errors:
```bash
npm run stop    # Stop all services
npm run status  # Check what's still running
```

### Dependency Issues
```bash
npm run clean       # Clean all dependencies
npm run install:all # Reinstall everything
```

### Service Won't Start
1. Check logs: `npm run logs`
2. Check status: `npm run status`  
3. Try individual service: `npm run dev:servicename`
4. Check `.env` file exists and is configured

### Memory Issues
For MediaBuzz import script:
```bash
cd mediaBuzz
npm run import-es-to-mongo --max-old-space-size=8192
```

## 🔒 Security Notes

- Each service uses API key validation (`apiKeyValidator` middleware)
- JWT tokens expire after 24 hours
- CORS is configured per service via environment variables
- Session management with secure cookies in production

## 🤝 Contributing

1. Make changes to individual services in their respective directories
2. Use the unified scripts for testing
3. Ensure all services start cleanly with `npm run dev`
4. Check logs for any errors with `npm run logs`

## 📖 Service-Specific Documentation

Each service has its own documentation:
- [SocialBuzz README](./socialBuzz/README.md)
- [MediaBuzz README](./mediaBuzz/README.md)  
- [VideoBuzz README](./videoBuzz/README.md)
- [WebshotBuzz README](./webshotBuzz/README.md)
- [CampaignBuilder README](./campaignBuilder/README.md)



