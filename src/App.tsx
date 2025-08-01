import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Code, FileText, Settings, Zap, Upload, Eye, Layers, Tabs } from '@phosphor-icons/react'

function App() {
  const [activeHar, setActiveHar] = useState(null)
  const [harFiles, setHarFiles] = useState([])
  const [overlayLoaded, setOverlayLoaded] = useState(false)
  const [envVars, setEnvVars] = useState({})

  useEffect(() => {
    // Check if DevJoy overlay is loaded
    const checkOverlay = () => {
      if (window.DevJoy) {
        console.log('DevJoy Overlay loaded successfully')
        setOverlayLoaded(true)
        setActiveHar(window.DevJoy.getActiveHar())
        setHarFiles(window.DevJoy.getAllHarFiles())
        setEnvVars(window.DevJoy.getEnvVars())
      } else {
        console.log('DevJoy Overlay not yet available')
      }
    }

    // Listen for HAR file activation events from the overlay
    const handleHarActivation = (event) => {
      console.log('HAR file activated:', event.detail)
      setActiveHar(event.detail)
      // Refresh the files list
      if (window.DevJoy) {
        setHarFiles(window.DevJoy.getAllHarFiles())
      }
    }

    window.addEventListener('msw-har-activated', handleHarActivation)
    
    // Check immediately and after delays to allow for script loading
    checkOverlay()
    const timer1 = setTimeout(checkOverlay, 100)
    const timer2 = setTimeout(checkOverlay, 500)
    const timer3 = setTimeout(checkOverlay, 1000)

    return () => {
      window.removeEventListener('msw-har-activated', handleHarActivation)
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [])

  const toggleOverlay = () => {
    if (window.DevJoy) {
      window.DevJoy.toggle()
    }
  }

  const registerExampleTab = () => {
    if (window.DevJoy) {
      window.DevJoy.registerTab('example', {
        label: 'Example',
        icon: '🧪',
        render: () => `
          <div>
            <h4 style="color: #ffffff; font-size: 13px; font-weight: 600; margin-bottom: 12px;">Custom Tab Example</h4>
            <div style="padding: 16px; background: #333333; border-radius: 8px; margin-bottom: 12px;">
              <p style="color: #ffffff; font-size: 12px; margin-bottom: 8px;">This is a dynamically registered tab!</p>
              <p style="color: #888; font-size: 11px;">You can add custom tools and utilities here.</p>
            </div>
            <button style="
              background: #3b82f6;
              color: white;
              border: none;
              border-radius: 6px;
              padding: 8px 16px;
              font-size: 12px;
              cursor: pointer;
            " onclick="alert('Custom action executed!')">
              Run Custom Action
            </button>
          </div>
        `,
        badge: () => '!'
      })
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">DevJoy</h1>
          <p className="text-lg text-muted-foreground">
            Framework-agnostic development overlay with extensible tabs and Next.js-style interface
          </p>
          <div className="flex gap-3 justify-center">
            {overlayLoaded && (
              <>
                <Button onClick={toggleOverlay} className="gap-2">
                  <Eye className="h-4 w-4" />
                  Toggle DevJoy Overlay
                </Button>
                <Button onClick={registerExampleTab} variant="outline" className="gap-2">
                  <Layers className="h-4 w-4" />
                  Add Example Tab
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                DevJoy Features
              </CardTitle>
              <CardDescription>
                Extensible development overlay with Next.js-style interface
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Tabs className="h-4 w-4 text-accent" />
                  <span className="font-medium">Tabbed Interface</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  Environment, HAR files, and network tools in organized tabs
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-accent" />
                  <span className="font-medium">Extensible Plugin System</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  Register custom tabs and tools via simple API
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-accent" />
                  <span className="font-medium">HAR File Management</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  Upload, select, and manage HAR files for MSW mocking
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4 text-accent" />
                  <span className="font-medium">Environment Monitor</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  View framework and environment variables at a glance
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Status</CardTitle>
              <CardDescription>
                Real-time integration with DevJoy overlay
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Overlay Status:</label>
                <div className="mt-1">
                  {overlayLoaded ? (
                    <Badge variant="default" className="bg-green-500">
                      <Zap className="h-3 w-3 mr-1" />
                      Loaded
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      Not Loaded
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Framework:</label>
                <div className="mt-1">
                  <Badge variant="secondary">
                    {envVars.FRAMEWORK || 'Unknown'}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Active HAR File:</label>
                <div className="mt-1">
                  {activeHar ? (
                    <Badge variant="default">{activeHar.name}</Badge>
                  ) : (
                    <Badge variant="secondary">None selected</Badge>
                  )}
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Total HAR Files:</label>
                <div className="mt-1">
                  <Badge variant="outline">{harFiles.length} files</Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Environment Mode:</label>
                <div className="mt-1">
                  <Badge variant="secondary">
                    {envVars.VITE_MODE || 'development'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {harFiles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-primary" />
                Managed HAR Files
              </CardTitle>
              <CardDescription>
                Files currently managed by DevJoy overlay
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {harFiles.map((file) => (
                  <div
                    key={file.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      activeHar && activeHar.id === file.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {file.entries} requests • {(file.size / 1024).toFixed(1)}KB • Uploaded {new Date(file.uploadDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Path: {file.filePath || file.name}
                        </p>
                      </div>
                      {activeHar && activeHar.id === file.id && (
                        <Badge variant="default">Active</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>DevJoy Plugin API</CardTitle>
            <CardDescription>
              Extend DevJoy with custom development tools
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">1. Register a Custom Tab</h4>
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                {`window.DevJoy.registerTab('my-tool', {
  label: 'My Tool',
  icon: '🔧',
  render: () => \`<div>Custom content</div>\`,
  badge: () => '2' // Optional
});`}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">2. Listen for Events</h4>
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                {`window.addEventListener('msw-har-activated', (event) => {
  const { harData, fileName } = event.detail;
  // Handle HAR file activation
});`}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">3. Access Environment Data</h4>
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                {`// Get environment variables
const envVars = window.DevJoy.getEnvVars();

// Get active HAR file
const activeHar = window.DevJoy.getActiveHar();

// Toggle overlay programmatically
window.DevJoy.toggle();`}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">4. MSW Integration (External Scripts)</h4>
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                {`// Get active HAR file path for MSW
const harId = window.DevJoy.getActiveHarId();
const harPath = window.DevJoy.getActiveHarPath();
const harData = window.DevJoy.getHarData(harId);

// Use in MSW setup
if (harData) {
  // Process HAR entries for MSW handlers
  const entries = harData.log.entries;
  // Create MSW handlers from HAR entries
}`}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {overlayLoaded 
              ? "✅ DevJoy overlay loaded! Click the indicator in the top-right corner to toggle." 
              : "⏳ DevJoy overlay loading..."}
          </p>
          <p className="text-xs text-muted-foreground">
            Framework-agnostic • Extensible • Developer-focused • Built with Vite
          </p>
          <div className="text-xs text-muted-foreground space-y-1">
            <div><strong>Latest Updates:</strong></div>
            <div>✅ HAR files stored as paths (no localStorage quota)</div>
            <div>✅ Beautiful custom scrollbars with thin styling</div>
            <div>✅ Condensed layout - smaller padding and fonts</div>
            <div>✅ Fixed tab badge alignment - properly centered</div>
            <div>✅ External script access via comprehensive API</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App