"use client";

import { useEffect, useRef } from "react";
import {
  nativeBannerTurnMs,
  nextNativeBannerProvider,
  type NativeBannerProvider,
} from "@/lib/news/native-ad-rotation";

const shownKey = "stronews:native-banner:last-shown";
const requestedKey = "stronews:native-banner:last-requested";
const fillTimeoutMs = 20_000;

const tags = {
  adsterra: {
    url: "https://bauval.org/21/f4e1dca6d33c6e48aa218caa426eb9c6",
    attribute: "id",
    value: "container-f4e1dca6d33c6e48aa218caa426eb9c6",
  },
  mondiad: {
    url: "https://ss.hokmnd.com/native.js",
    attribute: "data-mndazid",
    value: "17656e02-a533-4aa8-bbb0-0e81388a483b",
  },
  adstork: {
    url: "https://direct.us.adstork.com/v1/serve.js?fid=e5b2f807-99ab-4615-9117-8e4806b48656",
    attribute: "data-atk-fid",
    value: "e5b2f807-99ab-4615-9117-8e4806b48656",
  },
} satisfies Record<NativeBannerProvider, { url: string; attribute: string; value: string }>;

// Client-side navigation keeps the current provider. A browser reload advances
// from the last requested provider, even if its creative was still loading.
let documentProvider: NativeBannerProvider | undefined;

function readProvider(storage: "sessionStorage" | "localStorage", key: string) {
  try { return window[storage].getItem(key); }
  catch { return null; }
}

function previousProvider() {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === "reload") {
    const requested = readProvider("sessionStorage", requestedKey) ?? readProvider("localStorage", requestedKey);
    if (requested) return requested;
  }
  return readProvider("localStorage", shownKey);
}

function saveRequested(provider: NativeBannerProvider) {
  try { window.sessionStorage.setItem(requestedKey, provider); }
  catch {
    try { window.localStorage.setItem(requestedKey, provider); }
    catch { /* Rotation still works while the page stays open. */ }
  }
}

function saveShown(provider: NativeBannerProvider) {
  try { window.localStorage.setItem(shownKey, provider); }
  catch { /* Rotation still works if browser storage is unavailable. */ }
}

function mountProvider(
  slot: HTMLDivElement,
  provider: NativeBannerProvider,
  onCreative: (visible: boolean) => void,
  onNoFill: () => void,
) {
  const tag = tags[provider];
  const mount = document.createElement("div");
  mount.setAttribute(tag.attribute, tag.value);
  mount.dataset.nativeBannerProvider = provider;
  const script = document.createElement("script");
  script.src = tag.url;
  script.async = true;
  script.setAttribute("data-cfasync", "false");
  if (provider === "adsterra") script.setAttribute("fetchpriority", "high");

  const loadedFrames = new WeakMap<HTMLIFrameElement, string>();

  function frameSource(frame: HTMLIFrameElement) {
    return frame.getAttribute("srcdoc") ?? frame.getAttribute("src");
  }

  function watchCreative() {
    onCreative(Array.from(mount.querySelectorAll("iframe, img, a[href]")).some((element) => {
      const { width, height } = element.getBoundingClientRect();
      const { visibility, display } = window.getComputedStyle(element);
      if (width < 40 || height < 16 || display === "none" || visibility !== "visible") return false;
      if (element instanceof HTMLIFrameElement) {
        const source = frameSource(element);
        return Boolean(source && source !== "about:blank" && loadedFrames.get(element) === source);
      }
      if (element instanceof HTMLImageElement) return element.complete && element.naturalWidth > 1;
      // A linked native card can carry its text as well as a separately loaded image.
      return Boolean(element.textContent?.trim());
    }));
  }

  function onMediaLoad(event: Event) {
    if (event.target instanceof HTMLIFrameElement) {
      const source = frameSource(event.target);
      if (source) loadedFrames.set(event.target, source);
    }
    watchCreative();
  }

  const observer = new MutationObserver(watchCreative);
  observer.observe(mount, { childList: true, subtree: true, attributes: true, characterData: true });
  const resize = new ResizeObserver(watchCreative);
  resize.observe(mount);
  mount.addEventListener("load", onMediaLoad, true);
  script.addEventListener("error", onNoFill);
  slot.appendChild(mount);
  // Adstork resolves the slot using the loader's parent. The other two tags scan
  // for the supplied ID or data attribute.
  (provider === "adstork" ? mount : slot).appendChild(script);

  return () => {
    observer.disconnect();
    resize.disconnect();
    mount.removeEventListener("load", onMediaLoad, true);
    script.removeEventListener("error", onNoFill);
    script.remove();
    mount.remove();
  };
}

export default function NativeBannerRotation({ providers }: { providers: readonly NativeBannerProvider[] }) {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !providers.length) return;
    let provider = documentProvider && providers.includes(documentProvider)
      ? documentProvider : nextNativeBannerProvider(providers, previousProvider());
    let inView = false;
    let filled = false;
    let noFill = false;
    let saved = false;
    let elapsed = 0;
    let startedAt: number | undefined;
    let turnTimer: number | undefined;
    let fillTimer: number | undefined;
    let unmountProvider: (() => void) | undefined;
    let stopped = false;
    const emptyProviders = new Set<NativeBannerProvider>();

    function pause() {
      window.clearTimeout(turnTimer);
      if (startedAt !== undefined) {
        elapsed += performance.now() - startedAt;
        startedAt = undefined;
      }
    }

    function isVisible() {
      return inView && document.visibilityState === "visible";
    }

    function sync() {
      if (stopped || !isVisible()) {
        pause();
        return;
      }
      if (!unmountProvider) {
        start();
        return;
      }
      if (filled && !saved) {
        saveShown(provider);
        saved = true;
      }
      if (providers.length < 2 || startedAt !== undefined || (!filled && !noFill)) return;

      startedAt = performance.now();
      turnTimer = window.setTimeout(advance, Math.max(0, nativeBannerTurnMs - elapsed));
    }

    function advance() {
      if (!isVisible()) {
        pause();
        return;
      }
      pause();
      if (elapsed < nativeBannerTurnMs) {
        sync();
        return;
      }
      if (noFill) emptyProviders.add(provider);
      window.clearTimeout(fillTimer);
      unmountProvider?.();
      unmountProvider = undefined;
      if (emptyProviders.size === providers.length) {
        stopped = true;
        return;
      }
      provider = nextNativeBannerProvider(providers, provider);
      start();
    }

    function start() {
      if (stopped) return;
      elapsed = 0;
      filled = noFill = saved = false;
      documentProvider = provider;
      saveRequested(provider);

      const markNoFill = () => {
        if (filled || noFill) return;
        noFill = true;
        sync();
      };
      unmountProvider = mountProvider(slot!, provider, (rendered) => {
        if (rendered === filled) return;
        pause();
        filled = rendered;
        if (rendered) {
          window.clearTimeout(fillTimer);
          if (noFill) elapsed = 0;
          noFill = false;
          emptyProviders.clear();
        } else {
          fillTimer = window.setTimeout(markNoFill, fillTimeoutMs);
        }
        sync();
      }, markNoFill);
      fillTimer = window.setTimeout(markNoFill, fillTimeoutMs);
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      sync();
    }, { threshold: 0.5 });

    observer.observe(slot);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stopped = true;
      pause();
      window.clearTimeout(fillTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      unmountProvider?.();
    };
  }, [providers]);

  if (!providers.length) return null;
  return (
    <aside aria-label="Native advertisement" className="my-4 min-w-0">
      <div ref={slotRef} className="min-h-px" />
    </aside>
  );
}
