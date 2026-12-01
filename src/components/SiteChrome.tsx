"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ZanderioWidget from "@/components/ZanderioWidget";

/**
 * Site chrome switch: /loophalt and its sub-pages (/loophalt/terms,
 * /loophalt/privacy) are a standalone product site — they render WITHOUT
 * the WebStore Pro navbar, footer and WhatsApp float (the Loophalt layout
 * provides its own brand bar and footer). Every other route keeps the
 * normal WebStore Pro chrome. (/loophole permanently redirects to
 * /loophalt in next.config.mjs; it is kept in the check below only as a
 * belt-and-braces fallback.)
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const standalone =
    pathname === "/loophalt" ||
    (pathname?.startsWith("/loophalt/") ?? false) ||
    pathname === "/loophole" ||
    (pathname?.startsWith("/loophole/") ?? false);

  if (standalone) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <ZanderioWidget />
    </>
  );
}
