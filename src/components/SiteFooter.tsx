"use client";

import { useEffect, useRef, useState } from "react";

type PolicyName = "eula" | "privacy" | "cookies" | "accessibility";

const policies: Record<
  PolicyName,
  {
    label: string;
    eyebrow: string;
    sections: Array<{ title: string; body: string }>;
  }
> = {
  eula: {
    label: "EULA",
    eyebrow: "Terms of use",
    sections: [
      {
        title: "Using TimeWhere",
        body: "TimeWhere is provided for personal and professional planning. You may browse, search, compare, share links, and export moment cards from the app. Please do not present generated screenshots or simulated field notes as independently verified information.",
      },
      {
        title: "Time information",
        body: "Times are calculated with the timezone rules available in your browser. Device clocks, operating-system updates, and browser data can affect the result, so verify critical travel, legal, or safety decisions with an authoritative source.",
      },
      {
        title: "Availability",
        body: "The app is supplied as-is without a guarantee of uninterrupted availability or fitness for a particular purpose. Features may evolve as the open-source project grows.",
      },
    ],
  },
  privacy: {
    label: "Privacy",
    eyebrow: "Privacy policy",
    sections: [
      {
        title: "No account or tracking profile",
        body: "TimeWhere does not create an account, run analytics, sell personal data, or include third-party trackers. Clock calculations happen in your browser.",
      },
      {
        title: "Information stored on your device",
        body: "Your selected timezone, time/temperature formats, clock board, dismissed cookie notice, and optional prototype field notes stay in browser local storage under timewhere:* keys.",
      },
      {
        title: "Weather requests",
        body: "When weather is available, TimeWhere requests conditions and forecasts for the selected city from Open-Meteo. Those requests contain place coordinates or the place name, not an account, email, or app-provided tracking identifier. Open-Meteo receives standard network information required to deliver the response.",
      },
      {
        title: "Shared links and exports",
        body: "A shared TimeWhere link contains only the selected IANA timezone. Exported Moment Cards are generated locally and downloaded directly to your device.",
      },
    ],
  },
  cookies: {
    label: "Cookies",
    eyebrow: "Cookie & storage policy",
    sections: [
      {
        title: "No tracking cookies",
        body: "TimeWhere does not set advertising, analytics, or cross-site tracking cookies.",
      },
      {
        title: "Necessary browser storage",
        body: "Local storage remembers your display preferences, world-clock board, and dismissal of this notice. This data remains on your device and is not sent to the app.",
      },
      {
        title: "Your control",
        body: "You can clear TimeWhere data at any time through your browser's site-data controls. Clearing it resets the app to its defaults.",
      },
    ],
  },
  accessibility: {
    label: "Accessibility",
    eyebrow: "Accessibility statement",
    sections: [
      {
        title: "Keyboard and assistive technology",
        body: "Interactive controls use semantic buttons, descriptive labels, visible focus states, live status messages, and a focus-contained search dialog.",
      },
      {
        title: "Motion and visual preferences",
        body: "Core information does not rely on animation. The experience respects the prefers-reduced-motion setting and provides high-contrast night styling.",
      },
      {
        title: "Feedback",
        body: "If something blocks access, use the field-note form in the app or open an issue on the AJ4200/TimeWhere GitHub repository.",
      },
    ],
  },
};

function GithubIcon() {
  return (
    <svg
      className="footer-github-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.9-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.05 0-1.12.39-2.03 1.02-2.74-.1-.26-.44-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.96a9.3 9.3 0 0 1 2.5.34c1.9-1.33 2.74-1.05 2.74-1.05.55 1.41.2 2.45.1 2.71.64.71 1.02 1.62 1.02 2.74 0 3.92-2.34 4.79-4.57 5.04.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.8 0 .27.18.6.69.49A10.23 10.23 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      className="love-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 20.4 3.55 12.2A5.45 5.45 0 0 1 11.3 4.5l.7.72.7-.72a5.45 5.45 0 0 1 7.75 7.7L12 20.4Z" />
    </svg>
  );
}

export default function SiteFooter() {
  const [policy, setPolicy] = useState<PolicyName | null>(null);
  const [showCookieNotice, setShowCookieNotice] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setShowCookieNotice(
        window.localStorage.getItem("timewhere:cookie-notice") !== "dismissed",
      );
    } catch (error) {
      console.warn("TimeWhere could not read cookie preferences.", error);
      setShowCookieNotice(true);
    }
  }, []);

  useEffect(() => {
    if (!policy) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() =>
      dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus(),
    );

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPolicy(null);
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [policy]);

  const dismissCookieNotice = () => {
    try {
      window.localStorage.setItem("timewhere:cookie-notice", "dismissed");
    } catch (error) {
      console.warn("TimeWhere could not save cookie preferences.", error);
    }
    setShowCookieNotice(false);
  };

  return (
    <>
      <footer className="site-footer">
        <a className="wordmark" href="#top">
          Time<span>Where</span>
          <i />
        </a>
        <p>
          Made with <HeartIcon /> by{" "}
          <a
            className="github-credit"
            href="https://github.com/AJ4200"
            target="_blank"
            rel="noreferrer"
          >
            <GithubIcon />
            AJ4200
          </a>
        </p>
        <div className="footer-policies" aria-label="Legal and policy documents">
          {(Object.keys(policies) as PolicyName[]).map((name) => (
            <button type="button" key={name} onClick={() => setPolicy(name)}>
              {policies[name].label}
            </button>
          ))}
        </div>
      </footer>

      {showCookieNotice && (
        <aside className="cookie-notice" aria-label="Cookie notice">
          <div>
            <span>Only what is useful</span>
            <strong>No tracking cookies here.</strong>
            <p>
              TimeWhere uses local browser storage to remember your clocks and
              preferences. That data stays on your device.
            </p>
          </div>
          <div className="cookie-actions">
            <button type="button" onClick={() => setPolicy("cookies")}>
              Read policy
            </button>
            <button type="button" onClick={dismissCookieNotice}>
              Got it
            </button>
          </div>
        </aside>
      )}

      {policy && (
        <div
          className="policy-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPolicy(null);
          }}
        >
          <div
            className="policy-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-title"
            tabIndex={-1}
            ref={dialogRef}
          >
            <button
              className="policy-close"
              type="button"
              onClick={() => setPolicy(null)}
              aria-label="Close policy"
            >
              ×
            </button>
            <p className="section-kicker">{policies[policy].eyebrow}</p>
            <h2 id="policy-title">{policies[policy].label}</h2>
            <div className="policy-sections">
              {policies[policy].sections.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>
            <div className="policy-footer">
              <span>Last reviewed: December 2026</span>
              <button type="button" onClick={() => setPolicy(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
