"use client";

import Script from "next/script";

const SOCIAL_BAR_SRC =
  "https://bauval.org/14/7c09c7198cd3cb48705e9c7af8a62a50";

export default function AdsterraSocialBar() {
  return (
    <Script
      id="adsterra-social-bar"
      src={SOCIAL_BAR_SRC}
      strategy="afterInteractive"
      data-cfasync="false"
      onLoad={() => {
        console.log("[Adsterra] Social Bar loaded successfully");
      }}
      onError={() => {
        console.error("[Adsterra] Social Bar failed to load:", SOCIAL_BAR_SRC);
      }}
    />
  );
}
