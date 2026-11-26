"use client";

import { useEffect, useRef } from "react";

interface AdsterraBannerProps {
  className?: string;
}

export default function AdsterraBanner({
  className = "",
}: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Only inject on desktop screens (min-width: 768px / md)
    if (window.innerWidth < 768) {
      return;
    }

    container.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.width = "728";
    iframe.height = "90";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.style.maxWidth = "100%";
    iframe.scrolling = "no";

    container.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; background: transparent; overflow: hidden; }
          </style>
        </head>
        <body>
          <script type="text/javascript">
            atOptions = {
              'key' : '764ed81d48208974cadfc9ab453bd25a',
              'format' : 'iframe',
              'height' : 90,
              'width' : 728,
              'params' : {}
            };
          </script>
          <script type="text/javascript" data-cfasync="false" src="https://bauval.org/22/764ed81d48208974cadfc9ab453bd25a"></script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    return () => {
      container.innerHTML = "";
    };
  }, []);

  return (
    <div
      className={`hidden md:flex my-3 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-[#e3e0d8] bg-white p-2.5 shadow-xs ${className}`}
      aria-label="Sponsored advertisement"
    >
      <div className="mb-1.5 flex w-full max-w-[728px] items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500">
          <span
            className="size-1.5 rounded-full bg-emerald-600"
            aria-hidden="true"
          />
          Sponsored
        </span>
        <span className="text-[10px] text-stone-400">Advertisement</span>
      </div>
      <div
        ref={containerRef}
        className="flex min-h-[90px] w-full max-w-[728px] items-center justify-center overflow-hidden"
      />
    </div>
  );
}
