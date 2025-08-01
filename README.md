# MSW HAR File Manager Overlay Tool

A framework-agnostic development overlay tool for managing MSW HAR files and displaying environment variables. This tool can be loaded via script tag before your application code to provide essential development utilities.

## Features

- **🔄 Collapsible Interface**: Toggle between expanded and collapsed states
- **📁 HAR File Management**: Upload, select, and manage HAR files for MSW mocking
- **🔍 Environment Display**: View current environment variables at a glance
- **💾 Persistent Storage**: Settings and files persist between sessions
- **📱 Mobile Responsive**: Works on all device sizes
- **🎯 Framework Agnostic**: Pure JavaScript, works with any web framework

## Quick Start

### 1. Include the Script

Add the overlay script to your HTML before other scripts:

```html
<!DOCTYPE html>
<html>
<head>
    <!-- Load MSW Overlay Tool BEFORE other scripts -->
    <script src="/msw-overlay.js"></script>
</head>
<body>
    <!-- Your app content -->
    <script src="/your-app.js"></script>
</body>
</html>
```

### 2. Use the Overlay

1. **Collapsed State**: Shows environment variables and active HAR file status
2. **Expanded State**: Click the toggle to access full HAR file management

### 3. Integration with MSW

Listen for HAR file activation events:

```javascript
window.addEventListener('msw-har-activated', (event) => {
  const { harData, fileName } = event.detail;
  
  // Configure MSW with the HAR data
  // Example with MSW v2:
  // worker.use(...harToHandlers(harData));
});
```

Access the global API:

```javascript
// Get currently active HAR file
const activeHar = window.MSWOverlay.getActiveHar();

// Get all uploaded HAR files
const allFiles = window.MSWOverlay.getAllHarFiles();
```

## HAR File Format

The tool accepts standard HAR (HTTP Archive) files. You can generate HAR files from:

- Browser DevTools (Network tab → Export HAR)
- Postman (Export collection as HAR)
- Insomnia (Export as HAR)
- Charles Proxy, Fiddler, etc.

### Sample HAR Structure

```json
{
  "log": {
    "version": "1.2",
    "creator": {
      "name": "Your Tool",
      "version": "1.0.0"
    },
    "entries": [
      {
        "request": {
          "method": "GET",
          "url": "https://api.example.com/users"
        },
        "response": {
          "status": 200,
          "content": {
            "text": "[{\"id\":1,\"name\":\"John\"}]"
          }
        }
      }
    ]
  }
}
```

## Environment Variables

The overlay automatically detects and displays common environment variables:

- `VITE_MODE` - Vite environment mode
- `NODE_ENV` - Node.js environment
- `MODE` - Generic mode variable

## Storage

The tool uses localStorage to persist:

- HAR files and their data
- Active HAR file selection
- Overlay expand/collapse state

Storage keys:
- `msw-overlay-har-files` - Array of uploaded HAR files
- `msw-overlay-active-har` - Currently active HAR file
- `msw-overlay-state` - Overlay expansion state

## API Reference

### Global Methods

```javascript
window.MSWOverlay = {
  // Get the currently active HAR file
  getActiveHar(): HarFile | null,
  
  // Get all uploaded HAR files
  getAllHarFiles(): HarFile[]
}
```

### Events

```javascript
// Fired when a HAR file is activated
window.addEventListener('msw-har-activated', (event) => {
  const { harData, fileName } = event.detail;
});
```

### Data Types

```typescript
interface HarFile {
  id: string;
  name: string;
  data: HarFormat;
  uploadedAt: string;
}

interface HarFormat {
  log: {
    version: string;
    creator: object;
    entries: HarEntry[];
  };
}
```

## Styling and Customization

The overlay uses a fixed position in the top-right corner and includes:

- Dark developer-friendly theme
- Monospace fonts for technical data
- Responsive design for mobile devices
- High z-index (999999) to stay on top

### CSS Variables

The overlay doesn't use CSS custom properties to avoid conflicts, but uses OKLCH color values for consistent appearance.

## Browser Support

- Modern browsers with ES6+ support
- localStorage support required
- FileReader API for HAR file uploads

## Development

The overlay is built as a self-contained IIFE (Immediately Invoked Function Expression) to avoid conflicts with your application's dependencies.

### Testing

1. Load the demo page
2. Upload the included `sample-api-calls.har` file
3. Test expand/collapse functionality
4. Verify persistence across page reloads

### Integration Examples

The demo application shows integration with React, but the overlay works with any framework or vanilla JavaScript.

## Troubleshooting

### Common Issues

1. **Overlay not appearing**: Ensure the script loads before DOM content
2. **HAR files not persisting**: Check localStorage availability and quotas
3. **Events not firing**: Verify event listener setup after DOM load
4. **Mobile display issues**: Check viewport meta tag configuration

### Debug Mode

Check browser console for error messages. The overlay logs important events and errors.

## License

This tool is provided as-is for development purposes. Feel free to modify and adapt for your needs.