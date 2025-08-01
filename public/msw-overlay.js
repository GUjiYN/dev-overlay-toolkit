/**
 * DevJoy - Framework-Agnostic Development Overlay Tool
 * Extensible development utilities with Next.js-style interface
 * Must be loaded before application code to set up environment
 */

console.log('DevJoy: Script loading...');

(function() {
  'use strict';

  console.log('DevJoy: Initializing...');

  // Global state
  let overlayState = {
    isExpanded: false,
    activeTab: 'environment',
    envVars: {},
    harFiles: JSON.parse(localStorage.getItem('devjoy-har-files') || '[]'),
    activeHarId: localStorage.getItem('devjoy-active-har') || null,
    registeredTabs: new Map(),
    position: JSON.parse(localStorage.getItem('devjoy-position') || '{"top": 20, "right": 20}')
  };

  // Plugin system for extensible tabs
  const TabRegistry = {
    register(id, config) {
      overlayState.registeredTabs.set(id, {
        id,
        label: config.label,
        icon: config.icon || '⚙️',
        render: config.render,
        badge: config.badge || null
      });
      updateOverlay();
    },

    unregister(id) {
      overlayState.registeredTabs.delete(id);
      if (overlayState.activeTab === id) {
        overlayState.activeTab = 'environment';
      }
      updateOverlay();
    },

    get(id) {
      return overlayState.registeredTabs.get(id);
    },

    getAll() {
      return Array.from(overlayState.registeredTabs.values());
    }
  };

  // Default built-in tabs
  const builtInTabs = {
    environment: {
      id: 'environment',
      label: 'Environment',
      icon: '🌍',
      render: renderEnvironmentTab,
      badge: () => Object.keys(overlayState.envVars).filter(k => k.startsWith('VITE_') || k.startsWith('NEXT_')).length
    },
    harfiles: {
      id: 'harfiles', 
      label: 'HAR Files',
      icon: '📁',
      render: renderHarFilesTab,
      badge: () => overlayState.harFiles.length > 0 ? overlayState.harFiles.length : null
    },
    network: {
      id: 'network',
      label: 'Network',
      icon: '🌐', 
      render: renderNetworkTab,
      badge: () => overlayState.activeHarId ? '●' : null
    }
  };

  // Register built-in tabs
  Object.values(builtInTabs).forEach(tab => {
    TabRegistry.register(tab.id, tab);
  });

  // Collect environment variables
  function collectEnvVars() {
    const envVars = {};
    
    // Try to get Vite environment variables
    if (typeof window !== 'undefined' && window.location) {
      // Extract from URL params
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('mode')) {
        envVars.VITE_MODE = urlParams.get('mode');
      }
    }
    
    // Try to detect framework and mode
    if (!envVars.VITE_MODE) {
      // Check for Vite dev server
      if (window.location.port && (window.location.port === '5173' || window.location.port === '3000')) {
        envVars.VITE_MODE = 'development';
      } else {
        envVars.VITE_MODE = 'production';
      }
    }
    
    // Add framework detection
    envVars.FRAMEWORK = detectFramework();
    envVars.NODE_ENV = envVars.VITE_MODE === 'development' ? 'development' : 'production';
    envVars.DEV_TOOLS = 'enabled';
    envVars.DEVJOY_VERSION = '1.0.0';
    
    return envVars;
  }

  // Detect current framework
  function detectFramework() {
    if (typeof window !== 'undefined') {
      if (window.React || document.querySelector('[data-reactroot]')) return 'React';
      if (window.Vue) return 'Vue';
      if (window.angular) return 'Angular';
      if (window.next) return 'Next.js';
      if (document.querySelector('script[src*="vite"]')) return 'Vite';
    }
    return 'Unknown';
  }

  // Create overlay UI with Next.js devtools styling
  function createOverlay() {
    console.log('DevJoy: Creating overlay element...')
    const overlay = document.createElement('div');
    overlay.id = 'devjoy-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: ${overlayState.position.top}px;
      right: ${overlayState.position.right}px;
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      font-size: 14px;
      line-height: 1.4;
      color: #ffffff;
      user-select: none;
    `;

    updateOverlayContent(overlay);
    document.body.appendChild(overlay);
    console.log('DevJoy: Overlay element created and added to DOM')
    return overlay;
  }

  // Update overlay content
  function updateOverlayContent(overlay) {
    overlayState.envVars = collectEnvVars();
    
    if (overlayState.isExpanded) {
      overlay.innerHTML = createExpandedView();
    } else {
      overlay.innerHTML = createCollapsedView();
    }
    
    attachEventListeners(overlay);
  }

  function updateOverlay() {
    const overlay = document.getElementById('devjoy-overlay');
    if (overlay) {
      updateOverlayContent(overlay);
    }
  }

  // Create collapsed view (Next.js style indicator)
  function createCollapsedView() {
    const framework = overlayState.envVars.FRAMEWORK || 'Unknown';
    const mode = overlayState.envVars.VITE_MODE || 'development';
    const activeIndicator = overlayState.activeHarId ? '●' : '○';
    
    return `
      <div style="
        background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        border: 1px solid #404040;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        padding: 8px 12px;
        min-width: 120px;
        cursor: pointer;
        transition: all 0.2s ease;
        backdrop-filter: blur(10px);
      " onmouseover="this.style.transform='scale(1.02)'; this.style.boxShadow='0 6px 20px rgba(0, 0, 0, 0.4)'" 
         onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 16px rgba(0, 0, 0, 0.3)'">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <div style="width: 8px; height: 8px; background: ${mode === 'development' ? '#10b981' : '#f59e0b'}; border-radius: 50%; box-shadow: 0 0 8px ${mode === 'development' ? '#10b981' : '#f59e0b'}40;"></div>
            <span style="font-weight: 600; font-size: 11px; color: #ffffff;">DevJoy</span>
          </div>
          <span style="color: #888; font-size: 10px;">△</span>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <div style="font-size: 10px; color: #888;">${framework}</div>
            <div style="font-size: 10px; color: #888;">${mode}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="color: ${overlayState.activeHarId ? '#3b82f6' : '#666'}; font-size: 12px;">${activeIndicator}</span>
            <span style="font-size: 10px; color: #888;">${overlayState.harFiles.length}</span>
          </div>
        </div>
      </div>
    `;
  }

  // Create expanded view with Next.js devtools styling and tabs
  function createExpandedView() {
    const tabs = TabRegistry.getAll();
    const activeTabConfig = TabRegistry.get(overlayState.activeTab) || tabs[0];
    
    const tabsHtml = tabs.map(tab => {
      const isActive = tab.id === overlayState.activeTab;
      const badge = typeof tab.badge === 'function' ? tab.badge() : tab.badge;
      
      return `
        <button style="
          background: ${isActive ? '#3b82f6' : 'transparent'};
          color: ${isActive ? '#ffffff' : '#888888'};
          border: none;
          border-radius: 6px;
          padding: 8px 12px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
          position: relative;
        " onclick="window.DevJoy.setActiveTab('${tab.id}')"
           onmouseover="if('${tab.id}' !== '${overlayState.activeTab}') this.style.background='#333333'"
           onmouseout="if('${tab.id}' !== '${overlayState.activeTab}') this.style.background='transparent'">
          <span style="font-size: 10px;">${tab.icon}</span>
          ${tab.label}
          ${badge ? `<span style="
            background: ${isActive ? '#ffffff' : '#3b82f6'};
            color: ${isActive ? '#3b82f6' : '#ffffff'};
            border-radius: 10px;
            padding: 2px 6px;
            font-size: 9px;
            font-weight: 600;
            min-width: 16px;
            text-align: center;
          ">${badge}</span>` : ''}
        </button>
      `;
    }).join('');

    const contentHtml = activeTabConfig ? activeTabConfig.render() : '<div style="color: #888; text-align: center; padding: 20px;">No content available</div>';

    return `
      <div style="
        background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        border: 1px solid #404040;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        width: 400px;
        max-height: 600px;
        overflow: hidden;
        backdrop-filter: blur(10px);
      ">
        <!-- Header -->
        <div style="
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          padding: 16px 20px 12px 20px;
          border-bottom: 1px solid #404040;
        ">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 8px; height: 8px; background: #10b981; border-radius: 50%; box-shadow: 0 0 8px #10b98140;"></div>
            <h3 style="font-weight: 600; font-size: 14px; margin: 0; color: #ffffff;">DevJoy</h3>
          </div>
          <button style="
            background: none;
            border: none;
            color: #888;
            cursor: pointer;
            font-size: 18px;
            padding: 4px;
            line-height: 1;
            border-radius: 4px;
            transition: all 0.2s ease;
          " onclick="window.DevJoy.toggle()"
             onmouseover="this.style.background='#333333'; this.style.color='#ffffff'"
             onmouseout="this.style.background='none'; this.style.color='#888888'">×</button>
        </div>

        <!-- Tabs -->
        <div style="
          display: flex;
          padding: 12px 20px;
          gap: 4px;
          border-bottom: 1px solid #404040;
          overflow-x: auto;
        ">
          ${tabsHtml}
        </div>

        <!-- Content -->
        <div style="
          padding: 20px;
          max-height: 450px;
          overflow-y: auto;
        ">
          ${contentHtml}
        </div>
      </div>
    `;
  }

  // Tab rendering functions
  function renderEnvironmentTab() {
    const envVarsList = Object.entries(overlayState.envVars)
      .map(([key, value]) => `
        <div style="
          display: flex; 
          justify-content: space-between; 
          align-items: center;
          padding: 8px 12px;
          background: #333333;
          border-radius: 6px;
          margin-bottom: 6px;
        ">
          <span style="color: #888; font-size: 11px; font-family: 'SF Mono', Monaco, monospace;">${key}</span>
          <code style="color: #10b981; font-size: 11px; font-family: 'SF Mono', Monaco, monospace; background: #1a1a1a; padding: 2px 6px; border-radius: 4px;">${value}</code>
        </div>
      `).join('');

    return `
      <div>
        <h4 style="color: #ffffff; font-size: 13px; font-weight: 600; margin-bottom: 12px;">Environment Variables</h4>
        <div style="max-height: 350px; overflow-y: auto;">
          ${envVarsList}
        </div>
      </div>
    `;
  }

  function renderHarFilesTab() {
    const harFilesList = overlayState.harFiles.length > 0 
      ? overlayState.harFiles.map(file => `
          <div style="
            display: flex; 
            align-items: center; 
            justify-content: space-between; 
            padding: 12px; 
            margin-bottom: 8px;
            background: ${file.id === overlayState.activeHarId ? '#1e3a8a' : '#333333'};
            border: 1px solid ${file.id === overlayState.activeHarId ? '#3b82f6' : '#404040'};
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
          " onclick="window.DevJoy.activateHar('${file.id}')"
             onmouseover="if('${file.id}' !== '${overlayState.activeHarId}') this.style.background='#404040'"
             onmouseout="if('${file.id}' !== '${overlayState.activeHarId}') this.style.background='#333333'">
            <div>
              <div style="font-weight: 500; font-size: 12px; color: #ffffff; margin-bottom: 2px;">${file.name}</div>
              <div style="color: #888; font-size: 10px;">${file.entries} requests • ${new Date(file.uploadDate).toLocaleDateString()}</div>
            </div>
            <div style="width: 8px; height: 8px; background: ${file.id === overlayState.activeHarId ? '#10b981' : '#666'}; border-radius: 50%;"></div>
          </div>
        `).join('')
      : '<div style="color: #888; font-size: 12px; text-align: center; padding: 40px 20px;">No HAR files uploaded</div>';

    return `
      <div>
        <div style="margin-bottom: 16px;">
          <div style="position: relative;">
            <input 
              type="file" 
              accept=".har" 
              id="har-file-input"
              style="
                position: absolute;
                opacity: 0;
                width: 100%;
                height: 100%;
                cursor: pointer;
              "
              onchange="window.DevJoy.handleFileUpload(event)"
            />
            <div style="
              border: 2px dashed #404040;
              border-radius: 8px;
              padding: 20px;
              text-align: center;
              background: #333333;
              cursor: pointer;
              transition: all 0.2s ease;
            " onmouseover="this.style.borderColor='#3b82f6'; this.style.background='#1e3a8a'" 
               onmouseout="this.style.borderColor='#404040'; this.style.background='#333333'">
              <div style="color: #888; font-size: 12px; margin-bottom: 4px;">📁</div>
              <div style="color: #ffffff; font-size: 12px; font-weight: 500;">Drop HAR file or click to upload</div>
              <div style="color: #888; font-size: 10px; margin-top: 4px;">Supports .har files from browser dev tools</div>
            </div>
          </div>
        </div>

        <div>
          <h4 style="color: #ffffff; font-size: 13px; font-weight: 600; margin-bottom: 12px;">
            Uploaded Files (${overlayState.harFiles.length})
          </h4>
          <div style="max-height: 250px; overflow-y: auto;">
            ${harFilesList}
          </div>
        </div>

        ${overlayState.harFiles.length > 0 ? `
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #404040;">
            <button style="
              width: 100%;
              background: #dc2626;
              color: white;
              border: none;
              border-radius: 6px;
              padding: 10px;
              font-size: 12px;
              font-weight: 500;
              cursor: pointer;
              transition: background 0.2s ease;
            " onmouseover="this.style.background='#b91c1c'" 
               onmouseout="this.style.background='#dc2626'" 
               onclick="window.DevJoy.clearAllHars()">
              Clear All HAR Files
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderNetworkTab() {
    const activeHar = overlayState.harFiles.find(f => f.id === overlayState.activeHarId);
    
    if (!activeHar) {
      return `
        <div style="text-align: center; padding: 40px 20px;">
          <div style="color: #888; font-size: 48px; margin-bottom: 16px;">🌐</div>
          <div style="color: #ffffff; font-size: 14px; font-weight: 500; margin-bottom: 8px;">No Active HAR File</div>
          <div style="color: #888; font-size: 12px;">Upload and activate a HAR file to see network details</div>
        </div>
      `;
    }

    return `
      <div>
        <div style="margin-bottom: 16px;">
          <h4 style="color: #ffffff; font-size: 13px; font-weight: 600; margin-bottom: 8px;">Active HAR File</h4>
          <div style="
            padding: 12px;
            background: #1e3a8a;
            border: 1px solid #3b82f6;
            border-radius: 8px;
          ">
            <div style="color: #ffffff; font-weight: 500; font-size: 12px; margin-bottom: 4px;">${activeHar.name}</div>
            <div style="color: #888; font-size: 10px;">
              ${activeHar.entries} requests • ${(activeHar.size / 1024).toFixed(1)}KB • 
              ${new Date(activeHar.uploadDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div>
          <h4 style="color: #ffffff; font-size: 13px; font-weight: 600; margin-bottom: 8px;">Quick Stats</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="padding: 8px; background: #333333; border-radius: 6px; text-align: center;">
              <div style="color: #10b981; font-size: 16px; font-weight: 600;">${activeHar.entries}</div>
              <div style="color: #888; font-size: 10px;">Requests</div>
            </div>
            <div style="padding: 8px; background: #333333; border-radius: 6px; text-align: center;">
              <div style="color: #3b82f6; font-size: 16px; font-weight: 600;">${(activeHar.size / 1024).toFixed(1)}</div>
              <div style="color: #888; font-size: 10px;">KB</div>
            </div>
          </div>
        </div>

        <div style="margin-top: 16px;">
          <button style="
            width: 100%;
            background: #10b981;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 10px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.2s ease;
          " onmouseover="this.style.background='#059669'" 
             onmouseout="this.style.background='#10b981'" 
             onclick="window.DevJoy.activateHar('${activeHar.id}')">
            ⚡ Reload HAR Data
          </button>
        </div>
      </div>
    `;
  }

  // Attach event listeners
  function attachEventListeners(overlay) {
    // Toggle on collapsed view click
    if (!overlayState.isExpanded) {
      overlay.addEventListener('click', function(e) {
        if (!e.target.matches('button')) {
          window.DevJoy.toggle();
        }
      });
    }
  }
  // HAR file parsing
  function parseHarFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const harData = JSON.parse(e.target.result);
          const entries = harData.log?.entries || [];
          
          const harFile = {
            id: Date.now().toString(),
            name: file.name,
            size: file.size,
            uploadDate: new Date().toISOString(),
            entries: entries.length,
            harData: harData
          };
          
          resolve(harFile);
        } catch (error) {
          reject(new Error('Invalid HAR file format'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  // Save state to localStorage
  function saveState() {
    localStorage.setItem('devjoy-har-files', JSON.stringify(overlayState.harFiles));
    localStorage.setItem('devjoy-active-har', overlayState.activeHarId || '');
    localStorage.setItem('devjoy-position', JSON.stringify(overlayState.position));
  }

  // Dispatch custom event for HAR activation
  function dispatchHarEvent(harFile) {
    const event = new CustomEvent('msw-har-activated', {
      detail: {
        id: harFile.id,
        name: harFile.name,
        harData: harFile.harData,
        fileName: harFile.name
      }
    });
    window.dispatchEvent(event);
  }

  // Global DevJoy API
  window.DevJoy = {
    toggle: function() {
      overlayState.isExpanded = !overlayState.isExpanded;
      updateOverlay();
    },

    setActiveTab: function(tabId) {
      overlayState.activeTab = tabId;
      updateOverlay();
    },

    registerTab: function(id, config) {
      TabRegistry.register(id, config);
    },

    unregisterTab: function(id) {
      TabRegistry.unregister(id);
    },

    handleFileUpload: async function(event) {
      const file = event.target.files[0];
      if (!file) return;

      try {
        const harFile = await parseHarFile(file);
        overlayState.harFiles.push(harFile);
        saveState();
        updateOverlay();

        // Auto-activate the first uploaded HAR file
        if (overlayState.harFiles.length === 1) {
          this.activateHar(harFile.id);
        }
      } catch (error) {
        alert('Error uploading HAR file: ' + error.message);
      }

      // Clear the input
      event.target.value = '';
    },

    activateHar: function(harId) {
      const harFile = overlayState.harFiles.find(f => f.id === harId);
      if (harFile) {
        overlayState.activeHarId = harId;
        saveState();
        updateOverlay();
        dispatchHarEvent(harFile);
      }
    },

    clearAllHars: function() {
      if (confirm('Are you sure you want to clear all HAR files?')) {
        overlayState.harFiles = [];
        overlayState.activeHarId = null;
        saveState();
        updateOverlay();
      }
    },

    getActiveHar: function() {
      return overlayState.harFiles.find(f => f.id === overlayState.activeHarId) || null;
    },

    getAllHarFiles: function() {
      return overlayState.harFiles;
    },

    getEnvVars: function() {
      return overlayState.envVars;
    },

    // Plugin API
    registerTool: function(id, config) {
      this.registerTab(id, config);
    },

    unregisterTool: function(id) {
      this.unregisterTab(id);
    }
  };

  // Backward compatibility
  window.MSWOverlay = window.DevJoy;

  // Initialize overlay when DOM is ready
  function init() {
    console.log('DevJoy: Initializing overlay...')
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', createOverlay);
    } else {
      createOverlay();
    }
    console.log('DevJoy: Initialized successfully')
  }

  init();
  console.log('DevJoy: Script loaded and API available')
})();