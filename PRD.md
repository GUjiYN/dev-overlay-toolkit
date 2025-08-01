# MSW HAR File Manager Overlay Tool

A framework-agnostic development overlay tool for managing MSW HAR files and displaying environment variables.

**Experience Qualities**:
1. **Developer-focused** - Designed specifically for developers working with MSW and API mocking
2. **Unobtrusive** - Minimally invasive overlay that doesn't interfere with the main application
3. **Efficient** - Quick access to essential development tools without context switching

**Complexity Level**: Light Application (multiple features with basic state)
- Provides HAR file management and environment variable display with persistent settings

## Essential Features

### Collapsible Overlay
- **Functionality**: Toggle between collapsed and expanded states
- **Purpose**: Maintain clean UI while providing quick access to tools
- **Trigger**: Click on floating toggle button
- **Progression**: Collapsed state → Click toggle → Expanded overlay → Access tools → Click toggle → Collapsed state
- **Success criteria**: Smooth transitions, state persistence between page reloads

### HAR File Picker (Expanded State)
- **Functionality**: Upload, select, and manage HAR files for MSW mocking
- **Purpose**: Streamline API mocking workflow during development
- **Trigger**: File upload or selection from existing files
- **Progression**: Upload HAR → Validate format → Store file → Select active HAR → Apply to MSW
- **Success criteria**: Files persist across sessions, active selection highlighted

### Environment Variables Display (Collapsed State)
- **Functionality**: Show current environment variables like VITE_MODE
- **Purpose**: Quick visibility into current development environment
- **Trigger**: Automatic display when collapsed
- **Progression**: Auto-detect environment → Filter relevant variables → Display in compact format
- **Success criteria**: Shows current mode, updates on environment changes

## Edge Case Handling
- **Invalid HAR files**: Validation with helpful error messages
- **Storage limits**: Automatic cleanup of old files when approaching limits
- **Missing environment variables**: Graceful handling with default values
- **Script loading errors**: Fallback initialization without breaking host application

## Design Direction
The design should feel professional and developer-oriented with clean, technical aesthetics. Minimal interface that prioritizes functionality over decoration, using a compact floating design that doesn't compete with the host application.

## Color Selection
Complementary (opposite colors) - Using a dark tech theme with bright accent colors for high contrast and developer tool familiarity.

- **Primary Color**: Deep slate blue (oklch(0.2 0.05 240)) - Professional, non-intrusive background
- **Secondary Colors**: Charcoal gray (oklch(0.15 0.02 240)) for secondary surfaces
- **Accent Color**: Bright cyan (oklch(0.7 0.15 200)) for active states and CTAs
- **Foreground/Background Pairings**: 
  - Primary (Deep slate): White text (oklch(0.95 0 0)) - Ratio 5.2:1 ✓
  - Secondary (Charcoal): Light gray text (oklch(0.85 0.02 240)) - Ratio 4.8:1 ✓
  - Accent (Bright cyan): Dark text (oklch(0.2 0.05 240)) - Ratio 4.9:1 ✓

## Font Selection
Monospace typography to reinforce the developer tool nature and ensure proper alignment of technical data.

- **Typographic Hierarchy**: 
  - Tool Title: Monaco/14px/medium weight
  - Environment Variables: Monaco/12px/normal weight
  - File Names: Monaco/11px/normal weight
  - Status Text: Monaco/10px/normal weight

## Animations
Subtle, functional animations that provide feedback without distraction, focusing on smooth state transitions.

- **Purposeful Meaning**: Quick slide transitions for expand/collapse, subtle highlighting for file selection
- **Hierarchy of Movement**: Overlay transitions are primary, file list interactions are secondary

## Component Selection
- **Components**: Custom lightweight components built with vanilla JavaScript to avoid framework dependencies
- **Customizations**: Floating overlay container, file upload dropzone, environment variable cards
- **States**: Hover effects on interactive elements, loading states for file operations, active selection highlighting
- **Icon Selection**: Simple geometric shapes and developer-familiar icons (folder, settings, close)
- **Spacing**: Consistent 8px/16px spacing system for compact but readable layout
- **Mobile**: Responsive overlay that adapts to smaller screens, touch-friendly controls for mobile development