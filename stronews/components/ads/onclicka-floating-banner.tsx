"use client";

import { useEffect, useRef, useState } from "react";

const bannerWidth = 728;
const bannerHeight = 90;
const spotId = "6156406";

export default function OnclickaFloatingBanner() {
  const frameRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [filled, setFilled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const slot = slotRef.current;
    if (dismissed || !frame || !slot) return;

    const resize = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / bannerWidth));
    });
    resize.observe(frame);

    const creative = new MutationObserver(() => setFilled(Boolean(slot.querySelector("iframe"))));
    creative.observe(slot, { childList: true, subtree: true });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://js.onclckmn.com/static/onclicka.js";
    script.dataset.admpid = "475164";
    const load = window.requestAnimationFrame(() => slot.appendChild(script));

    return () => {
      window.cancelAnimationFrame(load);
      resize.disconnect();
      creative.disconnect();
      script.remove();
    };
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <aside
      aria-label="Floating advertisement"
      aria-hidden={!filled}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[35] px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div
        ref={frameRef}
        className="relative mx-auto"
        style={{ maxWidth: bannerWidth, height: bannerHeight * scale }}
      >
        <div
          ref={slotRef}
          data-clickadilla-banner={spotId}
          data-nat={spotId}
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: bannerWidth,
            height: bannerHeight,
            transform: `scale(${scale})`,
            pointerEvents: filled ? "auto" : "none",
          }}
        />
        {filled && (
          <button
            type="button"
            aria-label="Close floating advertisement"
            onClick={() => setDismissed(true)}
            className="pointer-events-auto absolute right-0 bottom-full rounded-t-md bg-stone-900 px-2.5 py-1 text-xs text-white"
          >
            Close ad
          </button>
        )}
      </div>
    </aside>
  );
}
