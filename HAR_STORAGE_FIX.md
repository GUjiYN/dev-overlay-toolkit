# DevJoy HAR File Storage Fix

## Problem

The DevJoy overlay was experiencing localStorage quota exceeded errors when uploading HAR files. This was because the entire HAR file content was being stored in localStorage, which has a size limit (typically 5-10MB).

## Solution

Modified the HAR file storage system to store only file metadata and paths in localStorage, while keeping the actual HAR data in a memory-based registry accessible to external scripts.

## Changes Made

### 1. HAR File Storage Strategy

**Before:**
- Full HAR content stored in localStorage
- Caused quota exceeded errors with large files
- External scripts had no way to access HAR data

**After:**
- Only metadata stored in localStorage (file path, name, size, entry count, summary stats)
- Full HAR data stored in `window.DevJoyHarRegistry` (memory-based Map)
- External scripts can access HAR data via API

### 2. New Data Structure

```javascript
// Stored in localStorage (lightweight)
const harFile = {
  id: "unique-id",
  name: "filename.har",
  size: 12345,
  uploadDate: "2024-01-01T00:00:00.000Z",
  entries: 42,
  filePath: "filename.har", // For external scripts
  summary: {
    totalRequests: 42,
    domains: ["api.example.com", "cdn.example.com"],
    methods: ["GET", "POST", "PUT"]
  }
  // No harData stored here anymore
};

// Stored in memory registry (accessible to external scripts)
window.DevJoyHarRegistry.set(harId, {
  file: originalFileObject,
  harData: parsedHarContent,
  name: "filename.har"
});
```

### 3. New API Methods

Added new methods to `window.DevJoy` for external script access:

```javascript
// Get HAR data by ID - for external scripts
window.DevJoy.getHarData(harId) // Returns full HAR data

// Get active HAR file path - for external scripts  
window.DevJoy.getActiveHarPath() // Returns file path string

// Get active HAR ID - for external scripts
window.DevJoy.getActiveHarId() // Returns active HAR ID

// Enhanced getActiveHar() - now includes HAR data from registry
window.DevJoy.getActiveHar() // Returns complete HAR info including data
```

### 4. External MSW Script Integration

External MSW setup scripts can now easily access the selected HAR file:

```javascript
// Example external MSW script usage
const activeHarId = window.DevJoy.getActiveHarId();
const harData = window.DevJoy.getHarData(activeHarId);

if (harData) {
  const entries = harData.log.entries;
  
  // Create MSW handlers from HAR entries
  const handlers = entries.map(entry => {
    const { request, response } = entry;
    return rest[request.method.toLowerCase()](request.url, (req, res, ctx) => {
      return res(
        ctx.status(response.status),
        ctx.json(JSON.parse(response.content.text || '{}'))
      );
    });
  });
  
  // Setup MSW with handlers
  worker.use(...handlers);
}
```

### 5. Enhanced Event System

The `msw-har-activated` event now provides more information:

```javascript
window.addEventListener('msw-har-activated', (event) => {
  const { id, name, filePath, harData, getHarData } = event.detail;
  
  // Direct access to HAR data
  console.log('HAR activated:', name);
  console.log('File path:', filePath);
  console.log('Entries:', harData.log.entries.length);
  
  // Alternative way to get HAR data
  const data = getHarData();
});
```

### 6. Registry Cleanup

- HAR registry is automatically cleared when "Clear All HAR Files" is clicked
- Registry persists in memory during session but is cleared on page reload
- Registry provides better performance than localStorage for frequent access

## Benefits

1. **No localStorage Quota Issues**: Only lightweight metadata stored in localStorage
2. **External Script Access**: MSW scripts can easily access selected HAR files
3. **Better Performance**: HAR data accessed from memory instead of parsing from localStorage
4. **Cleaner Architecture**: Separation of persistent metadata and session-based data
5. **Extensible**: External scripts get full API access to HAR management

## Testing

Use the `/test-harfile-fix.html` file to:
1. Test HAR file upload without quota issues
2. Verify external script API access
3. Simulate MSW integration scenarios
4. Monitor registry and localStorage usage

## Usage in External MSW Scripts

```javascript
// Check if DevJoy is available
if (window.DevJoy) {
  // Get the currently selected HAR file
  const activeHarId = window.DevJoy.getActiveHarId();
  
  if (activeHarId) {
    // Get the full HAR data
    const harData = window.DevJoy.getHarData(activeHarId);
    
    // Use HAR data to configure MSW
    if (harData && harData.log && harData.log.entries) {
      // Process HAR entries for MSW handlers
      setupMSWFromHAR(harData);
    }
  }
}

// Listen for HAR file changes
window.addEventListener('msw-har-activated', (event) => {
  const { harData } = event.detail;
  if (harData) {
    setupMSWFromHAR(harData);
  }
});
```

This fix resolves the localStorage quota issue while providing a robust API for external MSW integration.