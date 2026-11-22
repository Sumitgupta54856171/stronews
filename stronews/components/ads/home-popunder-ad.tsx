"use client";

import Script from "next/script";

// HilltopAds popunder + anti-AdBlock loader (zone 7648149).
// The bundle is self-contained: it accepts the baked-in `options`
// (scriptSrc / window.url / freq / misc) and internally loads the
// executable popunder script from attentiveshock.com.
const POPUNDER_LOADER_SRC = "/static/boot.js";

export default function HomePopunderAd() {
  return (
    <Script
      id="home-popunder-loader"
      src={POPUNDER_LOADER_SRC}
      strategy="afterInteractive"
      data-cfasync="false"
      onLoad={() => {
        console.log("[HilltopAds] Popunder anti-AdBlock loader ready");
      }}
      onError={() => {
        console.error(
          "[HilltopAds] Popunder loader failed to load:",
          POPUNDER_LOADER_SRC,
        );
      }}
    />
  );
}
