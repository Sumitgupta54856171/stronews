"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

const vastTag = "https://vast.yomeno.xyz/vast?spot_id=1508889";

type AdsManager = {
  addEventListener(type: string, listener: () => void): void;
  init(width: number, height: number): void;
  resize(width: number, height: number): void;
  setVolume(volume: number): void;
  start(): void;
  destroy(): void;
};

type AdsRequest = {
  adTagUrl: string;
  linearAdSlotWidth: number;
  linearAdSlotHeight: number;
  setAdWillAutoPlay(value: boolean): void;
  setAdWillPlayMuted(value: boolean): void;
};

type AdDisplayContainer = { initialize(): void; destroy(): void };

type Ima = {
  AdDisplayContainer: new (container: HTMLElement, video: HTMLVideoElement) => AdDisplayContainer;
  AdsLoader: new (container: AdDisplayContainer) => {
    addEventListener(type: string, listener: (event: {
      getAdsManager(video: HTMLVideoElement): AdsManager;
    }) => void): void;
    requestAds(request: AdsRequest): void;
    destroy(): void;
  };
  AdsRequest: new () => AdsRequest;
  AdsManagerLoadedEvent: { Type: { ADS_MANAGER_LOADED: string } };
  AdErrorEvent: { Type: { AD_ERROR: string } };
  AdEvent: { Type: { STARTED: string; ALL_ADS_COMPLETED: string } };
  ImaSdkSettings: { VpaidMode: { DISABLED: number } };
  settings: { setVpaidMode(mode: number): void };
};

type Status = "waiting" | "ready" | "loading" | "playing" | "unavailable" | "closed";

function getIma() {
  return (window as Window & { google?: { ima?: Ima } }).google?.ima;
}

export default function HomeVideoAd() {
  const [status, setStatus] = useState<Status>("waiting");
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const autoplayAttempted = useRef(false);

  useEffect(() => () => stopRef.current?.(), []);

  const playAd = useCallback((autoplay: boolean) => {
    const ima = getIma();
    const video = videoRef.current;
    const container = containerRef.current;
    if (!ima || !video || !container || stopRef.current) return;

    const adError = ima.AdErrorEvent.Type.AD_ERROR;
    let display: AdDisplayContainer | undefined;
    let loader: InstanceType<Ima["AdsLoader"]> | undefined;
    let manager: AdsManager | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let started = false;

    function finish(nextStatus: Status) {
      if (stopRef.current !== stop) return;
      stop();
      setStatus(nextStatus);
    }

    function stop() {
      stopRef.current = null;
      window.clearTimeout(timeout);
      resizeObserver?.disconnect();
      manager?.destroy();
      loader?.destroy();
      display?.destroy();
    }

    const fail = () => finish(autoplay && !started ? "ready" : "unavailable");
    const timeout = window.setTimeout(fail, 15000);
    stopRef.current = stop;
    setStatus("loading");

    try {
      video.muted = autoplay;
      ima.settings.setVpaidMode(ima.ImaSdkSettings.VpaidMode.DISABLED);
      display = new ima.AdDisplayContainer(container, video);
      display.initialize();
      loader = new ima.AdsLoader(display);
      loader.addEventListener(adError, fail);
      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, (event) => {
        if (stopRef.current !== stop) return;
        try {
          const ads = event.getAdsManager(video);
          manager = ads;
          ads.addEventListener(adError, fail);
          ads.addEventListener(ima.AdEvent.Type.STARTED, () => {
            started = true;
            window.clearTimeout(timeout);
            if (stopRef.current === stop) setStatus("playing");
          });
          ads.addEventListener(ima.AdEvent.Type.ALL_ADS_COMPLETED, () => finish("closed"));
          ads.init(container.clientWidth, container.clientHeight);
          if (stopRef.current !== stop) return;
          resizeObserver = new ResizeObserver(() => {
            ads.resize(container.clientWidth, container.clientHeight);
          });
          resizeObserver.observe(container);
          ads.setVolume(autoplay ? 0 : 1);
          ads.start();
        } catch {
          fail();
        }
      });

      const request = new ima.AdsRequest();
      request.adTagUrl = vastTag;
      request.linearAdSlotWidth = container.clientWidth;
      request.linearAdSlotHeight = container.clientHeight;
      request.setAdWillAutoPlay(autoplay);
      request.setAdWillPlayMuted(autoplay);
      loader.requestAds(request);
    } catch {
      fail();
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (status !== "ready" || autoplayAttempted.current || !container) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.5 || autoplayAttempted.current) return;
      autoplayAttempted.current = true;
      observer.disconnect();
      playAd(true);
    }, { threshold: 0.5 });

    observer.observe(container);
    return () => observer.disconnect();
  }, [playAd, status]);

  if (status === "closed") return null;

  return (
    <aside aria-label="Video advertisement" className="rounded-lg border border-[#dedbd2] bg-white p-2">
      <Script
        src="https://imasdk.googleapis.com/js/sdkloader/ima3.js"
        onReady={() => setStatus(getIma() ? "ready" : "unavailable")}
        onError={() => setStatus("unavailable")}
      />
      <p className="mb-2 text-center text-xs text-stone-600">Video advertisement</p>
      <div className="relative aspect-video overflow-hidden rounded bg-stone-900">
        <video ref={videoRef} playsInline tabIndex={-1} className="absolute inset-0 h-full w-full" />
        <div ref={containerRef} className="absolute inset-0" />
        {status !== "playing" && (
          <div className="absolute inset-0 grid place-items-center text-sm text-white">
            {status === "ready" ? (
              <button
                type="button"
                className="rounded bg-white px-4 py-2 font-medium text-stone-900"
                onClick={() => {
                  autoplayAttempted.current = true;
                  playAd(false);
                }}
              >
                Play video ad
              </button>
            ) : (
              <p role="status">{status === "unavailable" ? "Video ad unavailable" : "Loading video ad…"}</p>
            )}
          </div>
        )}
        {(status === "loading" || status === "playing") && (
          <button
            type="button"
            className="absolute right-2 top-2 rounded bg-stone-900 px-2 py-1 text-xs text-white"
            onClick={() => {
              stopRef.current?.();
              setStatus("closed");
            }}
          >
            Close ad
          </button>
        )}
      </div>
    </aside>
  );
}
