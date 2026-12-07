"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

interface PWAHeaderInstallProps {
  mobile?: boolean;
  onAction?: () => void;
}

export function PWAHeaderInstall({ mobile = false, onAction }: PWAHeaderInstallProps) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const update = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setAvailable(!standalone);
    };

    update();
    window.addEventListener("beforeinstallprompt", update);
    window.addEventListener("appinstalled", update);

    return () => {
      window.removeEventListener("beforeinstallprompt", update);
      window.removeEventListener("appinstalled", update);
    };
  }, []);

  if (!available) return null;

  const handleClick = async () => {
    if (onAction) onAction();

    if (window.deferredInstallPrompt) {
      try {
        await window.deferredInstallPrompt.prompt();
        const result = await window.deferredInstallPrompt.userChoice;
        if (result.outcome === "accepted") {
          setAvailable(false);
        }
        window.deferredInstallPrompt = undefined;
        return;
      } catch {
        // Fall through to open install instructions
      }
    }

    window.dispatchEvent(new Event("spicewizz:open-install-prompt"));
  };

  if (mobile) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#24452f] hover:bg-[#1d3826] px-4 py-3 text-sm font-bold text-white shadow-sm transition cursor-pointer"
      >
        <Download size={17} />
        <span>Download SpiceWizz App</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Install SpiceWizz App on your phone or computer"
      className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#24452f] hover:bg-[#1d3826] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Download size={13} className="shrink-0" />
      <span>Download App</span>
    </button>
  );
}

