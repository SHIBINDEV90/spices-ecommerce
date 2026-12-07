"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

declare global {
  interface Window {
    deferredInstallPrompt?: BeforeInstallPromptEvent;
  }
}

const DISMISS_KEY = "spicewizz_pwa_dismissed_at";
const DISMISS_DAYS = 7;

export default function InstallPrompt() {
  const pathname = usePathname();
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    setIsInstalled(standalone);

    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const ts = Number(raw);
        if (!isNaN(ts) && Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000) {
          setDismissed(true);
        }
      }
    } catch {
      // Ignore storage errors
    }

    const ua = navigator.userAgent;
    setIsIOS(
      /iPhone|iPad|iPod/i.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );

    const handleInstall = (event: Event) => {
      event.preventDefault();
      const promptEvt = event as BeforeInstallPromptEvent;
      window.deferredInstallPrompt = promptEvt;
      setInstallEvent(promptEvt);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallEvent(null);
      setShowInstructions(false);
      window.deferredInstallPrompt = undefined;
    };

    const handleOpenFromHeader = () => {
      setDismissed(false);
      if (!window.deferredInstallPrompt) {
        setShowInstructions(true);
      }
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayChange = () => {
      if (mediaQuery.matches) {
        setIsInstalled(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleInstall);
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("spicewizz:open-install-prompt", handleOpenFromHeader);
    mediaQuery.addEventListener("change", handleDisplayChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("spicewizz:open-install-prompt", handleOpenFromHeader);
      mediaQuery.removeEventListener("change", handleDisplayChange);
    };
  }, []);

  function handleDismiss() {
    setDismissed(true);
    setShowInstructions(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }

  async function installApp() {
    const promptEvent = installEvent || window.deferredInstallPrompt;

    if (!promptEvent) {
      setShowInstructions((prev) => !prev);
      return;
    }

    try {
      await promptEvent.prompt();
      const result = await promptEvent.userChoice;
      if (result.outcome === "accepted") {
        setIsInstalled(true);
      } else {
        handleDismiss();
      }
    } catch (error) {
      console.error("Installation failed:", error);
    } finally {
      setInstallEvent(null);
      window.deferredInstallPrompt = undefined;
    }
  }

  if (
    isInstalled ||
    dismissed ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/vendor") ||
    pathname?.startsWith("/checkout")
  ) {
    return null;
  }

  // Only show proactively on mobile or when browser signals installability (or triggered from header)
  const shouldShow =
    isIOS || Boolean(installEvent) || showInstructions;

  if (!shouldShow) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl">
      <div className="flex items-start gap-3">
        <img
          src="/icons/icon-192x192.png"
          alt="SpiceWizz"
          className="h-14 w-14 rounded-xl object-cover shrink-0 shadow-sm"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-gray-900 text-base leading-tight">
              Install SpiceWizz
            </h3>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close install prompt"
              className="text-gray-400 hover:text-gray-700 p-0.5 rounded transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-0.5">
            Shop premium spices directly from your phone.
          </p>
        </div>
      </div>

      {isIOS ? (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="w-full rounded-lg bg-[#24452f] hover:bg-[#1d3826] px-4 py-2.5 font-semibold text-white text-sm transition cursor-pointer"
          >
            {showInstructions ? "Hide Instructions" : "How to Install"}
          </button>

          {showInstructions && (
            <div className="mt-3 rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm text-gray-700 space-y-1.5">
              <p>1. Open SpiceWizz in Safari.</p>
              <p>2. Tap the Share icon (square with an upward arrow).</p>
              <p>3. Select &ldquo;Add to Home Screen&rdquo;.</p>
              <p>4. Tap &ldquo;Add&rdquo; to finish installation.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <button
            type="button"
            onClick={installApp}
            className="w-full rounded-lg bg-[#24452f] hover:bg-[#1d3826] px-4 py-2.5 font-semibold text-white text-sm transition cursor-pointer"
          >
            Install SpiceWizz App
          </button>

          {showInstructions && !installEvent && (
            <div className="mt-3 rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs text-gray-700 space-y-1">
              <p className="font-semibold text-gray-900">Install from your browser menu:</p>
              <p>Tap the browser menu (⋮) and choose <strong>&ldquo;Add to Home screen&rdquo;</strong> or <strong>&ldquo;Install app&rdquo;</strong>.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

