"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && window.isSecureContext && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => registration.update())
        .catch(() => undefined);
    }

    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    if (standalone) return;

    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    const dismissed = window.sessionStorage.getItem("venro-install-dismissed") === "1";
    if (isIos && !dismissed) {
      setShowIosHelp(true);
      setShowInstall(true);
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      if (!window.sessionStorage.getItem("venro-install-dismissed")) setShowInstall(true);
    };
    const onInstalled = () => {
      setShowInstall(false);
      setInstallPrompt(null);
      setShowIosHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setShowInstall(false);
  }

  function dismiss() {
    window.sessionStorage.setItem("venro-install-dismissed", "1");
    setShowInstall(false);
  }

  if (!showInstall) return null;

  return (
    <aside className="venro-install" aria-label="Install VÉNRO">
      <div className="venro-install-copy">
        <span className="venro-install-kicker">THE VÉNRO APP</span>
        <strong>Take VÉNRO with you.</strong>
        <span>{showIosHelp ? "Tap Share, then “Add to Home Screen”." : "Add the store to your home screen for a full-screen experience."}</span>
      </div>
      <div className="venro-install-actions">
        {installPrompt ? <button type="button" onClick={install}>INSTALL</button> : null}
        <button type="button" className="venro-install-close" onClick={dismiss} aria-label="Dismiss install prompt">×</button>
      </div>
    </aside>
  );
}
