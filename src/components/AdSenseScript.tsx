"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

// Pages that must never carry advertising code: legal and policy pages,
// plus account/checkout flows. AdSense is only loaded on content pages.
const NO_ADS_PREFIXES = [
  "/privacy",
  "/terms",
  "/editorial-policy",
  "/loophalt/privacy",
  "/loophalt/terms",
  "/admin",
  "/account",
  "/checkout",
  "/cart",
  "/thank-you",
  "/verify-email",
];

export default function AdSenseScript() {
  const pathname = usePathname() || "/";
  if (NO_ADS_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return null;
  }
  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9075805757065172"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
