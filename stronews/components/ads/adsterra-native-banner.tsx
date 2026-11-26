"use client";

import { useEffect, useRef } from "react";

const NATIVE_BANNER_SRC =
  "https://bauval.org/21/f371d71a591b4c696d10fc4460bd4ac2";
const CONTAINER_ID = "container-f371d71a591b4c696d10fc4460bd4ac2";

interface AdsterraNativeBannerProps {
  className?: string;
}

export default function AdsterraNativeBanner({
  className = "",
}: AdsterraNativeBannerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    wrapper.innerHTML = "";

    const container = document.createElement("div");
    container.id = CONTAINER_ID;
    container.className = "w-full text-center";
    wrapper.appendChild(container);

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    script.src = NATIVE_BANNER_SRC;

    wrapper.appendChild(script);

    return () => {
      wrapper.innerHTML = "";
    };
  }, []);

  return (
    <aside
      ref={wrapperRef}
      className={`my-8 flex w-full min-h-[140px] flex-col items-center justify-center overflow-hidden rounded-lg border border-[#e3e0d8] bg-white p-3 shadow-xs ${className}`}
      data-ad-placement="adsterra-native-banner"
      aria-label="Sponsored content"
    >
      <div id={CONTAINER_ID} className="w-full text-center" />
    </aside>
  );
}
