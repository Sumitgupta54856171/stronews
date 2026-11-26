"use client";

import { useEffect, useRef } from "react";

interface AdsterraArticleBannerProps {
  className?: string;
}

export default function AdsterraArticleBanner({
  className = "",
}: AdsterraArticleBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.width = "320";
    iframe.height = "50";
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
              'key' : '01133b7f0f23c45ca123095852cf229c',
              'format' : 'iframe',
              'height' : 50,
              'width' : 320,
              'params' : {}
            };
          </script>
          <script type="text/javascript" data-cfasync="false" src="https://bauval.org/22/01133b7f0f23c45ca123095852cf229c"></script>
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
      className={`my-4 flex w-full flex-col items-center justify-center overflow-hidden rounded-md border border-[#e8e5dc] bg-[#faf9f6] py-2 px-1 shadow-2xs ${className}`}
      aria-label="Sponsored advertisement"
    >
      <span className="mb-1 text-[9px] uppercase tracking-wider text-stone-400">
        Advertisement
      </span>
      <div
        ref={containerRef}
        className="flex min-h-[50px] w-full max-w-[320px] items-center justify-center overflow-hidden"
      />
    </div>
  );
}
