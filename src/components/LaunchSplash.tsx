"use client";

import { useEffect, useState } from "react";

const SPLASH_DURATION = 5_200;

export default function LaunchSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 400
      : SPLASH_DURATION;
    const timeout = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="launch-splash"
      role="status"
      aria-label="TimeWhere is loading"
    >
      <div className="splash-grid" aria-hidden="true" />
      <div className="splash-orbit" aria-hidden="true">
        <span />
      </div>
      <div className="splash-title">
        <svg
          viewBox="0 0 640 180"
          role="img"
          aria-label="TimeWhere"
          focusable="false"
        >
          <text x="50%" y="90" textAnchor="middle">
            TimeWhere
          </text>
          <circle cx="527" cy="48" r="5" className="splash-dot" />
        </svg>
        <p>One moment. Many places.</p>
      </div>
      <div className="splash-progress" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
