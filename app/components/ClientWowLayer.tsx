"use client";

import { usePathname } from "next/navigation";
import ZaloChatWidget from "./ZaloChatWidget";
import { ScrollToTop, LoadingScreen } from "./WowEffects";

/**
 * ClientWowLayer — Wraps all persistent client-side WOW elements
 * Excludes admin pages for clean CMS experience
 */
export default function ClientWowLayer() {
  const pathname = usePathname();
  
  // Don't show on admin pages
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <LoadingScreen />
      <ScrollToTop />
      <ZaloChatWidget />
    </>
  );
}
