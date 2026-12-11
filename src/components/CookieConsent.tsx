"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "frinjo-cookie-consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function applyConsent(granted: boolean) {
  const state = granted ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  });
}

/**
 * Cookie consent banner. Choice is stored in localStorage so the banner
 * shows only once. Consent Mode defaults to "denied" (set inline in
 * layout.tsx before GA/AdSense load); Accept upgrades it to "granted",
 * Reject leaves it denied. Note: for EEA/UK ad serving, Google requires a
 * Google-certified CMP — AdSense Privacy & messaging can provide that from
 * the AdSense account; this banner covers consent UX + Consent Mode signals
 * in the meantime.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (granted: boolean) => {
    try {
      window.localStorage.setItem(KEY, granted ? "accepted" : "rejected");
    } catch {
      /* storage unavailable — banner just hides for this visit */
    }
    applyConsent(granted);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[90] rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl"
    >
      <p className="font-display text-lg font-bold text-stone-900">We value your privacy</p>
      <p className="mt-2 text-sm text-stone-600 leading-relaxed">
        We use cookies for analytics and to show ads that keep our free tools free. You can accept
        or reject non-essential cookies — the tools work either way. Read our{" "}
        <Link href="/privacy" className="font-semibold text-orange-700 hover:text-orange-800 underline">
          Privacy Policy
        </Link>{" "}
        for details.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-full bg-orange-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-700 transition"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-full border border-stone-300 bg-white px-6 py-2.5 text-sm font-bold text-stone-700 hover:border-stone-400 transition"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
