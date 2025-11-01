# 🚀 Telegram Session Generator

A beautiful, secure web application to generate Telegram session strings directly in your browser using GramJS. No data is stored on any server - everything happens client-side for maximum privacy and security.

## ✨ Features

- 🔐 **100% Client-Side**: All processing happens in your browser
- 🎨 **Modern UI**: Beautiful, responsive design with smooth animations
- 📱 **Mobile Friendly**: Works perfectly on all devices
- 🔒 **Secure**: No data transmission to external servers
- 💾 **Smart Storage**: Remembers your API credentials locally
- 📋 **Easy Copy**: One-click session string copying

## 🚀 Quick Start

### Prerequisites

1. Get your Telegram API credentials from [my.telegram.org](https://my.telegram.org):
   - Sign in with your Telegram account
   - Go to "API Development Tools"
   - Create a new application to get your `API ID` and `API Hash`

### Running the Application

#### Option 1: Python (Recommended)

```bash
# Navigate to the public directory
cd public

# Start the development server
python3 -m http.server 8080

# Open in your browser
open http://localhost:8080
```

#### Option 2: Node.js

```bash
# Install dependencies (first time only)
pnpm install

# Start the development server
pnpm run dev:node

# Open in your browser
open http://localhost:8080
```

#### Option 3: Any HTTP Server

You can use any static file server. Just serve the `public` directory.

## 📖 How to Use

1. **Enter API Credentials**: Input your API ID and API Hash from my.telegram.org
2. **Phone Number**: Enter your phone number with country code (e.g., +1234567890)
3. **Verification Code**: Enter the 5-digit code sent to your Telegram app
4. **Two-Factor Password** (if enabled): Enter your 2FA password if prompted
5. **Copy Session**: Copy the generated session string for use in your applications

## 🔒 Security & Privacy

- **No Server Communication**: Everything runs in your browser
- **Local Storage Only**: API credentials stored locally (optional)
- **HTTPS Recommended**: Use HTTPS in production for additional security
- **Session Protection**: Handle session strings securely in your applications

## 🚀 Deployment

### Vercel

```bash
pnpm run deploy:vercel
```

### Cloudflare Pages

```bash
pnpm run deploy:cloudflare
```

### GitHub Pages

Just push the `public` folder contents to your GitHub Pages repository.

## 🛠 Development

The project structure:

```
public/
├── index.html      # Main HTML file with beautiful UI
├── app.js         # JavaScript handling authentication flow
└── telegram.js    # GramJS bundle for browser
```

## 📝 Notes

- Keep your session strings secure and never share them
- Session strings can be used to access your Telegram account
- The application works offline after initial load
- Compatible with all modern browsers

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - see package.json for details
