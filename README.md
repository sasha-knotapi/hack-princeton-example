# Knot Web SDK Integration Example

> A production-ready reference implementation of the Knot Web SDK for seamless merchant account connectivity.

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Development](#development)
- [API Reference](#api-reference)
- [Troubleshooting](#troubleshooting)
- [Resources](#resources)

## 🎯 Overview

This application demonstrates best practices for integrating the [Knot Web SDK](https://docs.knotapi.com/sdk/web) into a modern web application. It provides a complete, production-ready implementation with:

- **Secure backend session management** using Express.js
- **Modern frontend** built with Vite and vanilla JavaScript
- **Real-time event tracking** for debugging and monitoring
- **Environment-aware configuration** for development and production
- **Security best practices** including XSS prevention and CORS configuration

### What is Knot?

Knot enables users to link their merchant accounts (Netflix, Amazon, Uber, etc.) to your application, allowing for:
- **CardSwitcher™**: Update payment methods across multiple merchants instantly
- **TransactionLink™**: Access transaction history from linked merchants

## ✨ Features

### Core Functionality
- 🔐 **Secure Session Management** - Server-side session creation with Basic Authentication
- 🎨 **Beautiful UI** - Modern, responsive interface with gradient design
- 📊 **Real-time Event Logging** - Track SDK lifecycle events as they happen
- 🛠️ **Configurable Parameters** - Adjust all SDK settings through the UI
- 🔄 **Multi-Product Support** - CardSwitcher and TransactionLink ready

### Developer Experience
- ⚡ **Fast Development** - Vite for instant HMR and optimized builds
- 🔒 **Security First** - XSS prevention, CORS configuration, request validation
- 🌍 **Environment Aware** - Separate configurations for dev/prod
- 📝 **Well Documented** - Comprehensive inline and external documentation
- 🧪 **Easy Testing** - Works with ngrok for webhook testing

### Production Ready
- ✅ **Error Handling** - Comprehensive error catching and user feedback
- ✅ **Input Validation** - Request validation and sanitization
- ✅ **CORS Security** - Configurable origin allowlist for production
- ✅ **Rate Limit Ready** - Structured for easy rate limiting addition
- ✅ **Logging Ready** - Prepared for production logging integration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │            Frontend (Vite + Vanilla JS)               │  │
│  │                                                        │  │
│  │  • UI Components                                      │  │
│  │  • Knot SDK Integration (knotapi-js)                 │  │
│  │  • Event Logging                                      │  │
│  │  • Configuration Management                           │  │
│  └─────────────────┬─────────────────────────────────────┘  │
└────────────────────┼────────────────────────────────────────┘
                     │
                     │ HTTPS/Proxy
                     │
┌────────────────────▼────────────────────────────────────────┐
│              Backend (Express.js)                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                API Server                              │  │
│  │                                                        │  │
│  │  • POST /api/session/create                          │  │
│  │  • Environment Management                             │  │
│  │  • Request Validation                                 │  │
│  │  • Error Handling                                     │  │
│  └─────────────────┬─────────────────────────────────────┘  │
└────────────────────┼────────────────────────────────────────┘
                     │
                     │ Basic Auth
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    Knot API                                  │
│                                                              │
│  • development.knotapi.com (Dev)                            │
│  • api.knotapi.com (Production)                             │
│                                                              │
│  • Session Management                                       │
│  • Merchant Account Linking                                 │
│  • Transaction Data                                         │
└──────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Knot API Credentials** ([Get Started](https://dashboard.knotapi.com))

### Installation

```bash
# Clone or download this repository
git clone <repository-url>
cd test-sdk

# Install dependencies
npm install

# Configure environment variables
cp env.example .env
# Edit .env with your Knot credentials
```

### Start Development Servers

```bash
# Terminal 1 - Start backend server
npm run server

# Terminal 2 - Start frontend dev server
npm run dev
```

The application will automatically open at `http://localhost:5173`

### Test the Integration

1. Open the application in your browser
2. Configure SDK settings (default: development, card_switcher)
3. Click "Open Knot SDK"
4. Use test credentials from [Knot's testing documentation](https://docs.knotapi.com/card-switcher/testing)
5. Monitor events in real-time in the Events Log

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Backend Authentication (Required)
KNOT_CLIENT_ID=your_client_id_here
KNOT_SECRET=your_secret_here

# Frontend SDK Configuration (Required)
VITE_KNOT_CLIENT_ID_DEV=your_development_client_id
VITE_KNOT_CLIENT_ID_PROD=your_production_client_id

# Environment Configuration
KNOT_ENVIRONMENT=development          # development | production
NODE_ENV=development                  # development | production

# CORS Configuration (Production)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Server Configuration
PORT=3000
```

### Where to Get Credentials

1. Sign up at [Knot Dashboard](https://dashboard.knotapi.com)
2. Navigate to **Settings** → **API Credentials**
3. Copy your credentials:
   - **Client ID** → `KNOT_CLIENT_ID` and `VITE_KNOT_CLIENT_ID_DEV`
   - **Secret** → `KNOT_SECRET`
4. Use the same Client ID for both backend and frontend in development

### SDK Configuration Options

The UI allows configuring all Knot SDK parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| `environment` | string | API environment: `development` or `production` |
| `product` | string | Product type: `card_switcher` or `transaction_link` |
| `merchantIds` | array | Specific merchant IDs to display (optional) |
| `entryPoint` | string | Identifier for analytics tracking |
| `useCategories` | boolean | Show merchant categories (default: true) |
| `useSearch` | boolean | Show search functionality (default: true) |

## 🛠️ Development

### Project Structure

```
test-sdk/
├── src/
│   └── main.js              # Frontend application logic
├── server/
│   └── index.js             # Backend Express server
├── index.html               # Main HTML with inline CSS
├── vite.config.js           # Vite configuration
├── package.json             # Dependencies and scripts
├── .env                     # Environment variables (gitignored)
├── env.example              # Environment template
├── .gitignore               # Git ignore rules
├── README.md                # This file
└── CODE_REVIEW.md           # Detailed code review
```

### Available Scripts

```bash
# Start frontend development server (Vite)
npm run dev

# Start backend API server (Express)
npm run server

# Build for production
npm run build

# Preview production build
npm run preview
```

### Using with ngrok

For testing webhooks or sharing your local development:

```bash
# Install ngrok
brew install ngrok/ngrok/ngrok

# Configure auth token
ngrok config add-authtoken YOUR_TOKEN

# Start ngrok tunnel
ngrok http 5173

# Add the ngrok domain to your Knot Dashboard allowlist
```

The Vite config already includes allowlist for `.ngrok-free.dev` domains.

## 📡 API Reference

### POST /api/session/create

Creates a new Knot session for SDK initialization.

**Request Body:**

```json
{
  "external_user_id": "user_12345",
  "type": "card_switcher",
  "card_id": "card_67890",
  "phone_number": "+11234567890",
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "session_id": "915efe72-5136-4652-z91q-d9d48003c102"
}
```

**Error Response:**

```json
{
  "error": "Missing required fields: external_user_id and type"
}
```

**Status Codes:**
- `200` - Success
- `400` - Bad Request (missing/invalid parameters)
- `401` - Unauthorized (invalid credentials)
- `500` - Server Error

#

## 🐛 Troubleshooting

### Common Issues

**❌ "INVALID_CLIENT_ID" error**
- Verify `VITE_KNOT_CLIENT_ID_DEV` matches your environment
- Check that you're using development credentials with `environment: development`
- Ensure credentials are from [Knot Dashboard](https://dashboard.knotapi.com)

**❌ "Failed to create session" error**
- Check that `KNOT_CLIENT_ID` and `KNOT_SECRET` are set in `.env`
- Verify backend server is running on port 3000
- Check console logs for detailed error messages
- Ensure credentials match the `KNOT_ENVIRONMENT` setting

**❌ ngrok "Blocked request" error**
- Restart Vite dev server after starting ngrok
- Check `vite.config.js` includes `.ngrok-free.dev` in `allowedHosts`
- Clear browser cache and reload

**❌ CORS errors**
- Verify frontend is proxying API calls through Vite (`/api` prefix)
- Check backend CORS configuration matches your domain
- In production, add domain to `ALLOWED_ORIGINS`

**❌ "card_id is required" error**
- This is expected for CardSwitcher product type
- Frontend automatically generates card_id
- For custom card_id, modify `createSession()` in `main.js`

### Debug Mode

Enable verbose logging:

```javascript
// In src/main.js, add before SDK initialization:
console.log('Config:', config);

// In server/index.js, already includes error logging
```

## 📚 Resources

### Knot Documentation
- [Web SDK Documentation](https://docs.knotapi.com/sdk/web)
- [API Reference](https://docs.knotapi.com/api-reference)
- [Session Creation](https://docs.knotapi.com/api-reference/sessions/create-session)
- [Testing Credentials](https://docs.knotapi.com/card-switcher/testing)

### Developer Tools
- [Knot Dashboard](https://dashboard.knotapi.com) - Manage credentials and view analytics
- [ngrok](https://ngrok.com) - Expose local development for testing
- [Vite Documentation](https://vitejs.dev) - Frontend build tool
- [Express.js Guide](https://expressjs.com) - Backend framework

### Support
- **Documentation**: [docs.knotapi.com](https://docs.knotapi.com)
- **Dashboard**: [dashboard.knotapi.com](https://dashboard.knotapi.com)
- **Status Page**: Check API status and uptime

## 📄 License

This example application is provided as-is for reference purposes.

## 🤝 Contributing

This is a reference implementation. For improvements:
1. Test your changes thoroughly
2. Ensure all security practices are maintained
3. Update documentation accordingly
4. Follow existing code style

---

**Built with ❤️ as a reference implementation for the Knot Web SDK**

For more information, visit [Knot Documentation](https://docs.knotapi.com)
