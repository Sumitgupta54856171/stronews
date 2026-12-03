"use client";

import { useSyncExternalStore } from "react";
import BannerFrame from "./banner-frame";

const desktopQuery = "(min-width: 768px)";

function subscribeToViewport(onChange: () => void) {
  const viewport = window.matchMedia(desktopQuery);
  viewport.addEventListener("change", onChange);
  return () => viewport.removeEventListener("change", onChange);
}

function getViewport() {
  return window.matchMedia(desktopQuery).matches ? "desktop" : "mobile";
}

const banners = {
  desktop: { key: "73106c724580d235e33b59289bd9b28a", width: 728, height: 90 },
  mobile: { key: "72e1f160a7ed2ea1b83aa6c8c0d2c030", width: 320, height: 50 },
};

export default function BauvalLeaderboardAd() {
  const viewport = useSyncExternalStore(subscribeToViewport, getViewport, () => null);
  if (!viewport) return null;

  const { key, width, height } = banners[viewport];
  const adDocument = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Advertisement</title></head>
<body style="margin:0;overflow:hidden">
  <script data-cfasync="false">
    atOptions = { key: "${key}", format: "iframe", height: ${height}, width: ${width}, params: {} };
  </script>
  <script data-cfasync="false" src="https://bauval.org/22/${key}"></script>
</body>
</html>`;

  return (
    <BannerFrame
      key={viewport}
      width={width}
      height={height}
      adDocument={adDocument}
      placement="home-list"
    />
  );
}
