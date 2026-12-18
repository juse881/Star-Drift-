import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function PWAInstallButton({ compact = false, fullWidth = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const sizeClass = compact ? 'px-3.5 py-2 text-[10px]' : 'px-5 py-2.5 text-[11px]';
  const widthClass = fullWidth ? 'w-full justify-center' : '';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`pixel-btn-secondary inline-flex items-center gap-2 rounded-sm font-bold tracking-wider whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166] ${sizeClass} ${widthClass}`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>INSTALL APP</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`pixel-btn-secondary inline-flex items-center gap-2 rounded-sm font-bold tracking-wider whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166] ${sizeClass} ${widthClass}`}
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>ADD TO HOME</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060714]/80 p-5">
            <div className="pixel-panel w-full max-w-[300px] rounded-sm p-5 text-center">
              <h3 className="text-sm font-bold tracking-wider text-[#ffe49c]">INSTALL STAR DRIFT</h3>
              <p className="mt-3 font-mono text-xs leading-relaxed text-[#cfd8f8]">
                1. Tap the <strong>Share</strong> icon in Safari.
                <br />
                2. Choose <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="pixel-btn-primary mt-5 w-full rounded-sm px-5 py-2.5 text-xs font-bold tracking-wider cursor-pointer"
              >
                GOT IT
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
