'use client';

import { useEffect } from 'react';
import { setupAntiScreenshot, addScreenshotProtectionCSS } from '@/lib/anti-screenshot';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Setup anti-screenshot protection
    const cleanup = setupAntiScreenshot();
    addScreenshotProtectionCSS();
    
    return cleanup;
  }, []);

  return <>{children}</>;
}




