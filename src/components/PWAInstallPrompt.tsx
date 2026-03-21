import { useState, useEffect } from 'react';
import { Download, X, Share, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWAInstall } from '@/hooks/usePWAInstall';

const isIOS = () => /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
const isSafari = () => /safari/.test(navigator.userAgent.toLowerCase()) && !/chrome/.test(navigator.userAgent.toLowerCase());

export const PWAInstallPrompt = () => {
  const { isInstallable, isInstalled, promptInstall } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed, 10);
      if (Date.now() - dismissedTime < 3 * 24 * 60 * 60 * 1000) {
        setIsDismissed(true);
        return;
      }
    }

    if (isInstalled) return;

    // Show after 15 seconds so it doesn't block content
    const timer = setTimeout(() => {
      if (isInstallable || (isIOS() && !isInstalled)) {
        setShowPrompt(true);
      }
    }, 15000);

    return () => clearTimeout(timer);
  }, [isInstallable, isInstalled]);

  const handleInstall = async () => {
    if (isIOS()) {
      setShowIOSGuide(true);
      return;
    }
    const installed = await promptInstall();
    if (installed) setShowPrompt(false);
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
    setIsDismissed(true);
    setShowPrompt(false);
    setShowIOSGuide(false);
  };

  if (!showPrompt || isDismissed || isInstalled) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm"
        onClick={handleDismiss}
      />

      <div className="fixed bottom-0 left-0 right-0 z-[61] animate-in slide-in-from-bottom duration-300">
        <div className="bg-card rounded-t-3xl shadow-2xl border-t border-border/50 p-6 pb-8 max-w-lg mx-auto">
          {/* Handle bar */}
          <div className="w-10 h-1 bg-muted-foreground/20 rounded-full mx-auto mb-5" />

          {showIOSGuide ? (
            /* iOS Safari instructions */
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <img 
                    src="/lovable-uploads/16291a2c-15c2-43bf-98ab-4ea5a7a47b68.png" 
                    alt="ZANIA" 
                    className="w-10 h-10 rounded-xl"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">Install ZANIA</h3>
                  <p className="text-sm text-muted-foreground">Add to your home screen</p>
                </div>
              </div>

              <div className="bg-muted/50 rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">1</div>
                  <p className="text-sm text-foreground">
                    Tap the <Share className="inline h-4 w-4 text-primary" /> <strong>Share</strong> button in Safari
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">2</div>
                  <p className="text-sm text-foreground">
                    Scroll down and tap <strong>"Add to Home Screen"</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">3</div>
                  <p className="text-sm text-foreground">
                    Tap <strong>"Add"</strong> to install
                  </p>
                </div>
              </div>

              <Button onClick={handleDismiss} className="w-full rounded-2xl h-12 font-bold text-base">
                Got it!
              </Button>
            </div>
          ) : (
            /* Standard install prompt */
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <img 
                    src="/lovable-uploads/16291a2c-15c2-43bf-98ab-4ea5a7a47b68.png" 
                    alt="ZANIA" 
                    className="w-10 h-10 rounded-xl"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-foreground">Get the ZANIA App</h3>
                  <p className="text-sm text-muted-foreground">Fast, free & works offline</p>
                </div>
                <button onClick={handleDismiss} className="text-muted-foreground hover:text-foreground p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Benefits */}
              <div className="flex gap-3">
                {[
                  { icon: '⚡', label: 'Faster' },
                  { icon: '🔔', label: 'Alerts' },
                  { icon: '📱', label: 'Offline' },
                ].map((item) => (
                  <div key={item.label} className="flex-1 bg-muted/50 rounded-xl p-3 text-center">
                    <span className="text-xl">{item.icon}</span>
                    <p className="text-xs font-medium text-muted-foreground mt-1">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleDismiss} 
                  className="flex-1 rounded-2xl h-12 font-semibold"
                >
                  Not now
                </Button>
                <Button 
                  onClick={handleInstall} 
                  className="flex-1 rounded-2xl h-12 font-bold text-base gap-2"
                >
                  <Smartphone className="h-5 w-5" />
                  Install App
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
