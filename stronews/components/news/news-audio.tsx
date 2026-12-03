"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type AudioTrack = { title: string; url: string; kind: "AI narration" | "Podcast" }
  | { title: string; text: string; kind: "Device narration" };
type Speech = { parts: string[]; index: number; utterance?: SpeechSynthesisUtterance };

const NewsAudioContext = createContext<(track: AudioTrack) => void>(() => {});

export function useNewsAudio() {
  return useContext(NewsAudioContext);
}

export function NewsAudioProvider({ children }: { children: ReactNode }) {
  const player = useRef<HTMLAudioElement>(null);
  const speech = useRef<Speech | null>(null);
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [speed, setSpeed] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");
  const playbackRate = useRef(1);

  useEffect(() => () => {
    if (speech.current) window.speechSynthesis?.cancel();
  }, []);

  function readPart(session: Speech) {
    const part = session.parts[session.index];
    if (speech.current !== session || !part) {
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(part);
    session.utterance = utterance;
    utterance.rate = playbackRate.current;
    utterance.onend = () => {
      if (speech.current !== session || session.utterance !== utterance) return;
      session.index += 1;
      readPart(session);
    };
    utterance.onerror = ({ error }) => {
      if (speech.current !== session || session.utterance !== utterance) return;
      setSpeaking(false);
      if (error !== "canceled" && error !== "interrupted") setError("Couldn’t read this story aloud.");
    };
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function cancelSpeech() {
    if (speech.current) {
      speech.current = null;
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function play(next: AudioTrack) {
    const audio = player.current;
    if (!audio) return;
    cancelSpeech();
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setTrack(next);
    setError("");

    if ("url" in next) {
      const url = new URL(next.url, window.location.origin).href;
      audio.src = url;
      audio.playbackRate = playbackRate.current;
      void audio.play().catch((error: DOMException) => {
        if (player.current?.src === url && error.name !== "AbortError") {
          setError("Use the audio controls to start playback.");
        }
      });
      return;
    }

    if (!("speechSynthesis" in window)) {
      setError("Read-aloud is unavailable in this browser.");
      return;
    }
    const parts = next.text.match(/.{1,170}(?:\s|$)|\S{1,170}/gu) ?? [];
    speech.current = { parts, index: 0 };
    if (parts.length) readPart(speech.current);
  }

  function changeSpeed(next: number) {
    setSpeed(next);
    playbackRate.current = next;
    if (player.current) player.current.playbackRate = next;
    const active = speech.current;
    if (active && active.parts[active.index]) {
      active.utterance = undefined;
      window.speechSynthesis.cancel();
      if (speaking) readPart(active);
    }
  }

  function toggleSpeech() {
    const active = speech.current;
    if (!active) return;
    if (speaking) {
      active.utterance = undefined;
      window.speechSynthesis.cancel();
      setSpeaking(false);
    } else {
      if (active.index >= active.parts.length) active.index = 0;
      readPart(active);
    }
  }

  function close() {
    cancelSpeech();
    player.current?.pause();
    player.current?.removeAttribute("src");
    player.current?.load();
    setTrack(null);
  }

  return (
    <NewsAudioContext.Provider value={play}>
      {children}
      <aside
        aria-label="News audio player"
        hidden={!track}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2dfd7] bg-white p-3 shadow-lg"
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          {track && <div className="min-w-36 flex-1">
            <p className="text-xs text-emerald-800">{track.kind}</p>
            <p className="line-clamp-2 text-sm font-medium">{track.title}</p>
          </div>}
          <audio ref={player} controls hidden={!track || !("url" in track)} preload="none" className="h-10 w-full sm:w-64" onPlaying={() => setError("")} onError={() => {
            if (player.current?.getAttribute("src")) setError("Couldn’t load this audio track.");
          }} />
          {track?.kind === "Device narration" && !error && (
            <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={toggleSpeech}>{speaking ? "Pause" : "Play"}</button>
          )}
          <label className="flex items-center gap-2 text-xs">Speed
            <select value={speed} onChange={(event) => changeSpeed(Number(event.target.value))} className="rounded border bg-white px-2 py-1">
              {[0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}×</option>)}
            </select>
          </label>
          <button type="button" onClick={close} className="rounded-lg border px-3 py-2 text-sm">Close player</button>
          {error && <p role="status" className="w-full text-xs text-rose-700">{error}</p>}
        </div>
      </aside>
    </NewsAudioContext.Provider>
  );
}
