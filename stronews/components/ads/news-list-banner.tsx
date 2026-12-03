"use client";

import { useEffect, useRef } from "react";

const placementId = "eb9c021c-99ae-495e-9892-19794a27772b";

export default function NewsListBanner() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://direct.us.adstork.com/v1/serve.js?fid=${placementId}`;

    const frame = window.requestAnimationFrame(() => slot.appendChild(script));
    return () => {
      window.cancelAnimationFrame(frame);
      script.remove();
    };
  }, []);

  return (
    <aside aria-label="Advertisement" className="w-full min-w-0">
      <div ref={slotRef} data-atk-fid={placementId} className="w-full" />
    </aside>
  );
}
