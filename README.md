# Email Onebox - Basic React Setup

A simple email management system built with basic React (no build tools required).

## Features

- 📧 Email account management
- 📨 Email viewing and organization
- 🔗 Multi-provider support (Gmail, Outlook, Yahoo)
- 📱 Responsive design
- ⚡ No build tools needed - runs directly in browser

## Quick Start

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Or use
npm run dev
```

The app will be available at `http://localhost:3000` (or another port if 3000 is busy).

## How It Works

This is a **basic React setup** that:
- Uses React and ReactDOM from CDN (no build step required)
- Uses Babel standalone for JSX transformation
- Runs with a simple static file server (`serve`)
- No TypeScript, no Vite, no complex tooling

## Project Structure

```
frontend/
├── index.html          # Main HTML file with embedded React app
├── package.json        # Simple package configuration
└── public/            # Static assets
```

## Usage

1. **Add Email Accounts**: Click "Add Account" to connect your email providers
2. **Sync Emails**: Click "Sync Emails" to load your emails
3. **View Emails**: Click on any email to view details
4. **Quick Actions**: Use the quick action buttons for common tasks

## Demo Data

The app comes with demo emails for testing:
- Hello there (from john@example.com)
- Meeting tomorrow (from jane@example.com)  
- Weekly Update (from newsletter@company.com)

## Customization

The entire app is contained in `index.html` - you can easily modify:
- Styling (CSS is embedded)
- Functionality (React components are embedded)
- Add new features by editing the JavaScript code

No build process required - just edit and refresh!