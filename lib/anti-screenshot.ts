// Anti-screenshot and screen recording protection
// Note: Browser-based protection is limited, but we can detect common attempts

let warningShown = false;
let lastWarningTime = 0;

export function setupAntiScreenshot() {
  if (typeof window === 'undefined') return;

  // Check if user is interacting with an input field
  const isInputField = (target: EventTarget | null): boolean => {
    if (!target) return false;
    const element = target as HTMLElement;
    const tagName = element.tagName?.toLowerCase();
    const isEditable = element.isContentEditable;
    const isInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
    const hasInputClass = element.className?.includes('input') || element.closest('input, textarea');
    return isInput || isEditable || !!hasInputClass;
  };

  // Detect common screenshot shortcuts (only specific combinations)
  const handleKeyDown = (e: KeyboardEvent) => {
    // Skip if user is typing in an input field
    if (isInputField(e.target)) {
      return;
    }

    // Only detect specific screenshot shortcuts
    // Windows: Print Screen
    // Mac: Command + Shift + 3/4 (screenshot shortcuts)
    const isPrintScreen = e.key === 'PrintScreen';
    const isMacScreenshot = e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4');
    
    // Only trigger on actual screenshot shortcuts, not Ctrl+Shift+S (which might be used for other things)
    if (isPrintScreen || isMacScreenshot) {
      e.preventDefault();
      showWarning();
    }
  };

  // Detect if we're on mobile device
  const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isSmallScreen = window.innerWidth < 768 || window.innerHeight < 768;
  
  // Detect DevTools opening (disabled on mobile to prevent false positives from keyboard)
  let devToolsOpen = false;
  let consecutiveDetections = 0;
  let lastWindowSize = { width: window.innerWidth, height: window.innerHeight };
  let keyboardVisible = false;
  
  // Store handlers for cleanup
  let localFocusInHandler: ((e: FocusEvent) => void) | null = null;
  let localFocusOutHandler: (() => void) | null = null;
  let localDevToolsCheckInterval: NodeJS.Timeout | null = null;
  
  const detectDevTools = () => {
    // Skip DevTools detection on mobile devices (keyboard causes too many false positives)
    if (isMobileDevice || isSmallScreen) {
      return;
    }
    
    // Get current window dimensions
    const currentWidth = window.innerWidth;
    const currentHeight = window.innerHeight;
    const outerWidth = window.outerWidth;
    const outerHeight = window.outerHeight;
    
    // Calculate differences
    const widthDiff = outerWidth - currentWidth;
    const heightDiff = outerHeight - currentHeight;
    
    // Check if window size changed significantly (user resizing, not DevTools)
    const widthChanged = Math.abs(currentWidth - lastWindowSize.width) > 100;
    const heightChanged = Math.abs(currentHeight - lastWindowSize.height) > 100;
    
    // If size changed significantly, it's likely a window resize, not DevTools
    if (widthChanged || heightChanged) {
      lastWindowSize = { width: currentWidth, height: currentHeight };
      consecutiveDetections = 0;
      devToolsOpen = false;
      return;
    }
    
    // Update last known size (for next check)
    lastWindowSize = { width: currentWidth, height: currentHeight };
    
    // DevTools detection thresholds (very high to reduce false positives)
    // DevTools typically adds 300-600px to width or height when opened
    const widthThreshold = widthDiff > 300; // Very high threshold
    const heightThreshold = heightDiff > 300; // Very high threshold
    
    // Only check if there's a significant difference that suggests DevTools
    if (widthThreshold || heightThreshold) {
      consecutiveDetections++;
      // Require 5 consecutive detections (15 seconds) to reduce false positives
      if (consecutiveDetections >= 5 && !devToolsOpen) {
        devToolsOpen = true;
        // Only show warning if user is NOT typing in an input field
        const activeElement = document.activeElement;
        if (!activeElement || !isInputField(activeElement)) {
          showWarning();
        }
      }
    } else {
      // Reset if no DevTools detected (gradual reset)
      if (consecutiveDetections > 0) {
        consecutiveDetections = Math.max(0, consecutiveDetections - 2);
      }
      if (consecutiveDetections === 0) {
        devToolsOpen = false;
      }
    }
  };

  // Show warning overlay (with cooldown to prevent spam)
  const showWarning = () => {
    const now = Date.now();
    // Prevent showing warning more than once every 5 seconds
    if (warningShown && (now - lastWarningTime) < 5000) {
      return;
    }

    // Don't show if user is actively typing
    if (document.activeElement && isInputField(document.activeElement)) {
      return;
    }

    // Remove any existing warning
    const existing = document.getElementById('nua-screenshot-warning');
    if (existing) {
      existing.remove();
    }

    warningShown = true;
    lastWarningTime = now;

    const overlay = document.createElement('div');
    overlay.id = 'nua-screenshot-warning';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      z-index: 99999;
      font-family: system-ui, sans-serif;
      animation: fadeIn 0.2s ease-in;
    `;
    overlay.innerHTML = `
      <h2 style="font-size: 24px; margin-bottom: 16px;">⚠️ Screenshot Detected</h2>
      <p style="font-size: 16px; opacity: 0.8;">This content is private and protected.</p>
      <p style="font-size: 14px; opacity: 0.6; margin-top: 8px;">Please respect privacy.</p>
    `;
    
    // Add fade-in animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(overlay);
    
    // Auto-remove after 2 seconds (reduced from 3)
    setTimeout(() => {
      overlay.style.animation = 'fadeOut 0.2s ease-out';
      setTimeout(() => {
        overlay.remove();
        warningShown = false;
      }, 200);
    }, 2000);
  };

  // Add event listeners with passive option for better performance
  window.addEventListener('keydown', handleKeyDown, { passive: false });
  
  // Track keyboard visibility on mobile to prevent false positives
  if (isMobileDevice) {
    // On mobile, track when input fields are focused (keyboard likely visible)
    localFocusInHandler = (e: FocusEvent) => {
      if (isInputField(e.target)) {
        keyboardVisible = true;
      }
    };
    
    localFocusOutHandler = () => {
      // Delay to allow keyboard to close
      setTimeout(() => {
        keyboardVisible = false;
      }, 300);
    };
    
    document.addEventListener('focusin', localFocusInHandler);
    document.addEventListener('focusout', localFocusOutHandler);
  }
  
  // Check for DevTools less frequently (every 4 seconds) and only on desktop
  // Skip entirely on mobile to prevent keyboard-related false positives
  if (!isMobileDevice && !isSmallScreen) {
    localDevToolsCheckInterval = setInterval(() => {
      // Only check if page is visible (not hidden/minimized)
      if (document.hidden) {
        return;
      }
      // Don't check if keyboard is visible (mobile)
      if (keyboardVisible) {
        return;
      }
      detectDevTools();
    }, 4000); // Increased to 4 seconds
  }
  
  // Cleanup function
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    if (localDevToolsCheckInterval) {
      clearInterval(localDevToolsCheckInterval);
    }
    if (localFocusInHandler) {
      document.removeEventListener('focusin', localFocusInHandler);
    }
    if (localFocusOutHandler) {
      document.removeEventListener('focusout', localFocusOutHandler);
    }
    const existing = document.getElementById('nua-screenshot-warning');
    if (existing) {
      existing.remove();
    }
  };
}

// CSS-based protection (blur content when screenshot is attempted)
export function addScreenshotProtectionCSS() {
  if (typeof document === 'undefined') return;

  const style = document.createElement('style');
  style.id = 'nua-screenshot-protection';
  style.textContent = `
    /* Prevent text selection (makes screenshots less useful) */
    img, video {
      user-select: none;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      pointer-events: auto;
    }
    
    /* Add watermark overlay */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 99998;
      background-image: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 100px,
        rgba(139, 92, 246, 0.03) 100px,
        rgba(139, 92, 246, 0.03) 200px
      );
    }
  `;
  document.head.appendChild(style);
}

