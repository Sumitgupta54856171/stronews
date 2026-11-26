"use client";

import { useEffect } from "react";

const HILLTOP_VIDEO_SRC =
  "https://embellishedcoffee.com/b.XMVCsYdyGeld0HY/WccF/De-mN9HuFZXUalskMPnTjcq2fMbTqgE1ZN/j_UstjNCzZYKxLOLDKUo2XO_Qa";

export default function HilltopDesktopVideoAd() {
  useEffect(() => {
    // Only load and execute video ad on desktop devices (width >= 768px)
    if (typeof window === "undefined" || window.innerWidth < 768) {
      return;
    }

    const script = document.createElement("script");
    Object.assign(script, { settings: {} });
    script.src = HILLTOP_VIDEO_SRC;
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";
    script.setAttribute("data-cfasync", "false");

    script.onerror = () => {
      console.warn("[HilltopAds] Desktop video ad failed to load");
    };

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return null;
}
