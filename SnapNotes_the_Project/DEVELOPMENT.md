# SnapNotes Development Guide

## Prerequisites

- .NET 9.0 SDK
- Node.js (v16 or higher)
- MongoDB (running locally on port 27017)

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Mode (Recommended)
This runs both Tailwind CSS watch mode and the .NET application:
```bash
npm run dev
```

This will:
- Start Tailwind CSS in watch mode (automatically rebuilds CSS when you make changes)
- Start the .NET application with hot reload
- Open the application at `https://localhost:5001` or `http://localhost:5000`

### 3. Production Build
```bash
npm run build
```

### 4. Run Production
```bash
npm start
```

## Manual Development Workflow

If you prefer to run processes separately:

### Terminal 1 - CSS Watch Mode
```bash
npm run build-css
```

### Terminal 2 - .NET Application
```bash
dotnet watch run
```

## File Structure

- `wwwroot/css/tailwind.css` - Source Tailwind CSS file with custom components
- `wwwroot/css/tailwind-output.css` - Generated CSS file (don't edit directly) - **Excluded from Git**
- `tailwind.config.js` - Tailwind configuration
- `package.json` - Node.js dependencies and scripts

## Version Control

The `tailwind-output.css` file is automatically generated and should not be committed to version control. It's already excluded in the `.gitignore` file. Always run `npm run build-css` or `npm run dev` before committing to ensure the CSS is generated for other developers.

## Troubleshooting

### CSS Not Updating
1. Make sure Tailwind watch mode is running: `npm run build-css`
2. Check that `tailwind-output.css` exists in `wwwroot/css/`
3. Verify the layout file references `tailwind-output.css`

### MongoDB Connection Issues
1. Ensure MongoDB is running: `mongod`
2. Check connection string in `appsettings.json`
3. Default connection: `mongodb://localhost:27017`

### Port Conflicts
- Default HTTPS: `https://localhost:5001`
- Default HTTP: `http://localhost:5000`
- Check `Properties/launchSettings.json` for custom ports
