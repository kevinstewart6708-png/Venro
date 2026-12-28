"use client";

import { useEffect, useState } from "react";

export default function PwaLaunchScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("venro-pwa-launch")) return;

    setVisible(true);
    let dismissed = false;
    let finishTimer: number | undefined;
    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      root.classList.remove("venro-pwa-launch");
      setVisible(false);
    };
    const scheduleFinish = () => {
      window.clearTimeout(finishTimer);
      finishTimer = window.setTimeout(finish, 720);
    };

    if (document.readyState === "complete") {
      scheduleFinish();
    } else {
      window.addEventListener("load", scheduleFinish, { once: true });
      finishTimer = window.setTimeout(finish, 1900);
    }

    return () => {
      dismissed = true;
      window.clearTimeout(finishTimer);
      window.removeEventListener("load", scheduleFinish);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="venro-launch-screen" role="status" aria-label="Opening VÉNRO">
      <div className="venro-launch-grain" aria-hidden="true" />
      <div className="venro-launch-content">
        <span className="venro-launch-overline">A NEW UNIFORM FOR MOVEMENT</span>
        <div className="venro-launch-emblem" aria-hidden="true">
          <svg viewBox="0 0 120 132" role="presentation">
            <path className="venro-launch-v-shadow" d="M15 13 L54 112 Q60 126 66 112 L105 13" />
            <path className="venro-launch-v-main" d="M15 13 L54 112 Q60 126 66 112 L105 13" />
            <path className="venro-launch-v-cut" d="M60 104 L60 119" />
          </svg>
          <span className="venro-launch-emblem-glint" />
        </div>
        <div className="venro-launch-wordmark" aria-label="VÉNRO">VÉNRO</div>
        <span className="venro-launch-rule" aria-hidden="true"><i /></span>
        <div className="venro-launch-bottom">
          <span>BEYOND THE ORDINARY</span>
          <span>VÉNRO®</span>
        </div>
      </div>
    </div>
  );
}
