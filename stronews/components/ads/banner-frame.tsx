"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./banner-frame.module.css";

export default function BannerFrame({
  width,
  height,
  adDocument,
  placement,
}: {
  width: number;
  height: number;
  adDocument: string;
  placement: "home-list" | "home-below-lead";
}) {
  const container = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / width));
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  return (
    <aside aria-label="Advertisement" data-ad-placement={placement} className={styles.slot}>
      <p aria-hidden="true" className={styles.label}>Advertisement</p>
      <div
        ref={container}
        className={styles.creative}
        style={{ maxWidth: width, aspectRatio: `${width} / ${height}` }}
      >
        <iframe
          title="Advertisement"
          srcDoc={adDocument}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="strict-origin-when-cross-origin"
          loading={placement === "home-below-lead" ? "eager" : "lazy"}
          width={width}
          height={height}
          style={{ transform: `scale(${scale})` }}
          className={styles.frame}
        />
      </div>
    </aside>
  );
}
