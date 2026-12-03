"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storySlides, type StoryFormats, type StorySource } from "@/lib/news/formats";
import type { NewsArticle } from "@/lib/news/types";

export function SwipeStories({ article }: { article: NewsArticle }) {
  const slides = storySlides(article);
  const [index, setIndex] = useState(0);
  const swipe = useRef<number | null>(null);
  const slide = slides[index] ?? slides[0];

  const move = (amount: number) => setIndex((value) => Math.min(Math.max(value + amount, 0), slides.length - 1));

  return (
    <div className="mx-auto max-w-sm">
      <div className="mb-3 flex gap-1" aria-label="Story progress">
        {slides.map((item, position) => (
          <button
            key={position}
            type="button"
            className="group flex h-6 min-w-0 flex-1 items-center rounded focus-visible:outline-2 focus-visible:outline-emerald-700"
            aria-label={`Slide ${position + 1}: ${item.title}`}
            aria-current={position === index ? "step" : undefined}
            onClick={() => setIndex(position)}
          >
            <span className={`h-1 w-full rounded-full ${position <= index ? "bg-emerald-700" : "bg-stone-200"}`} />
          </button>
        ))}
      </div>
      <section
        aria-label={`Slide ${index + 1} of ${slides.length}`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onTouchStart={(event) => { swipe.current = event.touches[0]?.clientX ?? null; }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          swipe.current = null;
          const x = event.changedTouches[0]?.clientX;
          if (start !== null && x !== undefined && Math.abs(start - x) > 50) move(start > x ? 1 : -1);
        }}
        className="touch-pan-y overflow-hidden rounded-lg bg-[#172720] text-white"
      >
        {"image" in slide && slide.image && (
          <div className="relative aspect-[4/3]"><Image unoptimized src={slide.image} alt="" fill sizes="384px" className="object-cover" /></div>
        )}
        <div className="min-h-44 p-5" aria-live="polite">
          <h3 className="font-editorial text-2xl">{slide.title}</h3>
          <p className="mt-3 text-sm leading-6 text-stone-200">{slide.text}</p>
        </div>
      </section>
      <div className="mt-3 flex items-center justify-between gap-3">
        <Button type="button" variant="outline" disabled={index === 0} onClick={() => move(-1)}>Previous</Button>
        <span className="text-xs text-stone-600">{index + 1} of {slides.length}</span>
        <Button type="button" variant="outline" disabled={index === slides.length - 1} onClick={() => move(1)}>Next</Button>
      </div>
    </div>
  );
}

type Answer = { mode: "ai" | "excerpts"; answer: string; sources: StorySource[] };

export function AskNews({ articleId }: { articleId: string }) {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Answer>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || question.trim().length < 3) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    setResult(undefined);
    try {
      const response = await fetch(`/api/news/${encodeURIComponent(articleId)}/ask`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error();
      setResult(await response.json());
    } catch {
      if (!controller.signal.aborted) setError("Couldn’t answer right now. Try again.");
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={ask} className="space-y-2">
        <label htmlFor="story-question" className="block text-sm font-medium">Ask a question about this story</label>
        <div className="flex flex-wrap gap-2">
          <Input id="story-question" required minLength={3} maxLength={400} value={question} onChange={(event) => setQuestion(event.target.value)} className="min-w-36 flex-1" />
          <Button type="submit" disabled={pending || question.trim().length < 3}>{pending ? "Asking…" : "Ask"}</Button>
        </div>
      </form>
      {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
      {result && (
        <div role="status" className="space-y-3 rounded-lg bg-[#edf3ef] p-4">
          <p className="text-xs font-semibold text-emerald-900">{result.mode === "ai" ? "AI answer" : "From this article"}</p>
          <p className="whitespace-pre-line text-sm leading-6">{result.answer}</p>
          <ul className="space-y-1">
            {result.sources.map((source, index) => (
              <li key={`${source.url}-${index}`}><a href={source.url} className="text-sm text-emerald-900 underline underline-offset-2">[{index + 1}] {source.label}</a></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function NewsChart({ chart }: { chart: NonNullable<StoryFormats["chart"]> }) {
  const [selected, setSelected] = useState(0);
  const point = chart.points[selected];
  const minimum = Math.min(0, ...chart.points.map(({ value }) => value));
  const maximum = Math.max(0, ...chart.points.map(({ value }) => value));
  const scale = Math.max(Math.abs(minimum), maximum, 1);
  const range = maximum / scale - minimum / scale || 1;
  const origin = -minimum / scale / range * 100;
  const format = (value: number) => `${value.toLocaleString()}${chart.unit ? ` ${chart.unit}` : ""}`;

  return (
    <figure className="my-4 rounded-lg border border-[#dedbd2] p-4">
      <figcaption className="mb-3 font-semibold">{chart.title}</figcaption>
      <ul className="space-y-2">
        {chart.points.map(({ label, value }, index) => {
          const width = Math.abs(value / scale) / range * 100;
          return (
            <li key={`${label}-${index}`}>
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] items-center gap-2 rounded p-1 text-left text-xs hover:bg-stone-100"
              >
                <span className="break-words">{label}</span>
                <span aria-hidden="true" className="relative block h-2 rounded bg-stone-100">
                  <span className={`absolute inset-y-0 rounded ${index === selected ? "bg-emerald-800" : "bg-emerald-400"}`} style={{ width: `${width}%`, left: `${value >= 0 ? origin : origin - width}%` }} />
                </span>
                <span className="tabular-nums">{format(value)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-stone-600" aria-live="polite">{point.label}: {format(point.value)}</p>
    </figure>
  );
}

export function NewsInteractive({ article }: { article: NewsArticle }) {
  const poll = article.formats?.poll;
  const voteKey = `story-poll:${article.id}:${poll?.question ?? ""}`;
  const [vote, setVote] = useState(() => {
    try {
      const saved = localStorage.getItem(voteKey);
      return saved && poll?.options.includes(saved) ? saved : "";
    } catch {
      return "";
    }
  });
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const baseline = Number(before);
  const final = Number(after);
  const canCalculate = before.trim() && after.trim() && Number.isFinite(baseline) && Number.isFinite(final) && baseline !== 0;
  const percent = (final - baseline) / Math.abs(baseline) * 100;

  return (
    <div className="space-y-5">
      {article.formats?.chart && <NewsChart chart={article.formats.chart} />}
      {poll && (
        <fieldset className="space-y-2">
          <legend className="font-semibold">{poll.question}</legend>
          {poll.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input type="radio" name={voteKey} checked={option === vote} onChange={() => {
                setVote(option);
                try { localStorage.setItem(voteKey, option); } catch { /* Storage is optional. */ }
              }} />
              {option}
            </label>
          ))}
          {vote && <p role="status" className="text-xs text-stone-600">Your response is saved on this device when browser storage is available.</p>}
        </fieldset>
      )}
      <div className="space-y-2">
        <h3 className="font-semibold">Percentage-change calculator</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm">Starting value<Input type="number" step="any" value={before} onChange={(event) => setBefore(event.target.value)} /></label>
          <label className="text-sm">New value<Input type="number" step="any" value={after} onChange={(event) => setAfter(event.target.value)} /></label>
        </div>
        <output className="block text-sm text-stone-700" aria-live="polite">
          {canCalculate && Number.isFinite(percent) ? `${percent.toLocaleString(undefined, { maximumFractionDigits: 2, signDisplay: "exceptZero" })}% change`
            : before.trim() && after.trim() && baseline === 0 ? "Percentage change is undefined from zero." : "Enter both values to compare."}
        </output>
      </div>
    </div>
  );
}
