"use client";

import { useEffect, useState } from "react";

export default function PwaLaunchScreen() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"mark" | "reveal">("mark");

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("venro-pwa-launch")) return;

    setVisible(true);
    let dismissed = false;
    let finishTimer: number | undefined;
    const revealTimer = window.setTimeout(() => setPhase("reveal"), 500);
    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      root.classList.remove("venro-pwa-launch");
      setVisible(false);
    };
    const scheduleFinish = () => {
      window.clearTimeout(finishTimer);
      finishTimer = window.setTimeout(finish, 2050);
    };

    if (document.readyState === "complete") {
      scheduleFinish();
    } else {
      window.addEventListener("load", scheduleFinish, { once: true });
      finishTimer = window.setTimeout(finish, 3200);
    }

    return () => {
      dismissed = true;
      window.clearTimeout(finishTimer);
      window.clearTimeout(revealTimer);
      window.removeEventListener("load", scheduleFinish);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="venro-launch-screen" role="status" aria-label="Opening VÉNRO">
      <div className="venro-launch-grain" aria-hidden="true" />
      <div className={`venro-launch-content ${phase === "mark" ? "is-mark" : "is-reveal"}`}>
        {phase === "mark" ? (
          <div className="venro-launch-mark" aria-label="VÉNRO">
            <svg viewBox="0 0 180 180" role="img" aria-hidden="true">
              <path d="M22 35 90 151 158 35" />
            </svg>
          </div>
        ) : (
          <>
            <span className="venro-launch-overline">A NEW UNIFORM FOR MOVEMENT</span>
            <div className="venro-launch-lightfield" aria-hidden="true">
              <span className="venro-launch-light-ribbon" />
              <span className="venro-launch-light-core" />
            </div>
            <div className="venro-launch-wordmark" aria-label="VÉNRO">VÉNRO</div>
            <span className="venro-launch-rule" aria-hidden="true"><i /></span>
            <div className="venro-launch-bottom">
              <span>BEYOND THE ORDINARY</span>
              <span>VÉNRO®</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
