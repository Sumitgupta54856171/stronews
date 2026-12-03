"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AskNews, NewsChart, NewsInteractive, SwipeStories } from "@/components/news/news-format-interactions";
import { useNewsAudio } from "@/components/news/news-audio";
import { newsDay, shortSummary, storyParagraphs, wordCount, type StoryFormats } from "@/lib/news/formats";
import type { NewsArticle } from "@/lib/news/types";

const modes = [
  ["quick", "Quick News"], ["detailed", "Detailed News"], ["slides", "Swipeable Stories"],
  ["listen", "Listen to News"], ["shorts", "News Shorts"], ["visual", "Visual & Infographic News"],
  ["ask", "Ask AI About News"], ["timeline", "News Timeline"], ["beginner", "Explain Like I’m 10"],
  ["podcast", "News Podcast"], ["impact", "Impact on You"], ["perspectives", "Multiple Perspectives"],
  ["interactive", "Interactive News"], ["language", "Multilingual News"],
] as const;
type Mode = (typeof modes)[number][0];

function Text({ text }: { text: string }) {
  return <p className="whitespace-pre-line text-sm leading-7 text-stone-700">{text}</p>;
}

function NewsShort({ short }: { short: NonNullable<StoryFormats["short"]> }) {
  const [invalid, setInvalid] = useState(false);
  if (invalid) return <Text text="This short is unavailable or falls outside the 30–90 second vertical format." />;
  return (
    <video
      controls
      playsInline
      crossOrigin="anonymous"
      preload="metadata"
      src={short.url}
      onError={() => setInvalid(true)}
      onLoadedMetadata={({ currentTarget: video }) => {
        if (!Number.isFinite(video.duration) || video.duration < 29.5 || video.duration > 90.5 || video.videoWidth >= video.videoHeight) {
          setInvalid(true);
        }
      }}
      className="mx-auto aspect-[9/16] max-h-[70vh] max-w-full rounded-lg bg-black"
    >
      <track default kind="captions" src={short.captionsUrl} srcLang={short.language ?? "en"} label="Captions" />
    </video>
  );
}

function Translations({ article }: { article: NewsArticle }) {
  const [language, setLanguage] = useState("");
  const translations = article.formats?.translations ?? [];
  const displayNames = new Intl.DisplayNames(["en"], { type: "language" });
  const selected = translations.find((entry) => entry.language === language);
  if (!translations.length) return <Text text="No translated edition has been published for this story." />;

  return (
    <div className="space-y-3">
      <label className="inline-flex items-center gap-2 text-sm font-medium">Language
        <select value={language} onChange={(event) => setLanguage(event.target.value)} className="rounded border bg-white p-2">
          <option value="">Original</option>
          {translations.map((entry) => <option key={entry.language} value={entry.language}>{displayNames.of(entry.language)}</option>)}
        </select>
      </label>
      <div dir="auto" lang={selected?.language} className="space-y-3">
        <h3 className="font-editorial text-2xl">{selected?.title ?? article.title}</h3>
        <Text text={selected?.summary ?? shortSummary(article)} />
        {selected && <div className="border-t border-[#dedbd2] pt-3"><Text text={selected.body} /></div>}
      </div>
    </div>
  );
}

export default function ArticleFormats({ article, aiNarrationEnabled }: { article: NewsArticle; aiNarrationEnabled: boolean }) {
  const [mode, setMode] = useState<Mode>("quick");
  const playAudio = useNewsAudio();
  const formats = article.formats;
  const summary = shortSummary(article);
  const paragraphs = storyParagraphs(article);
  const narrationUrl = formats?.narrationUrl || (aiNarrationEnabled ? `/api/news/${encodeURIComponent(article.id)}/narration` : "");

  function renderMode() {
    switch (mode) {
      case "quick":
        return <><p className="mb-2 text-xs font-medium text-emerald-900">About 30 seconds · {wordCount(summary)} words</p><Text text={summary} /></>;
      case "detailed":
        return <><Text text={`${article.readTime} · ${wordCount(paragraphs.join(" "))} words`} /><a href="#detailed-news" className="mt-2 inline-block text-sm font-medium text-emerald-900 underline underline-offset-2">Jump to the full report</a></>;
      case "slides":
        return <SwipeStories article={article} />;
      case "listen":
        return (
          <div className="space-y-3">
            <Text text="You can keep listening while browsing Stronews. Device read-aloud support varies by browser." />
            <div className="flex flex-wrap gap-2">
              {narrationUrl && <Button type="button" onClick={() => playAudio({ title: article.title, url: narrationUrl, kind: "AI narration" })}>Play AI narration</Button>}
              <Button type="button" variant={narrationUrl ? "outline" : "default"} onClick={() => playAudio({
                title: article.title, text: [article.title, ...(paragraphs.length ? paragraphs : [summary])].join(". "), kind: "Device narration",
              })}>Read aloud on device</Button>
            </div>
          </div>
        );
      case "shorts":
        return formats?.short ? <NewsShort short={formats.short} /> : <Text text="A captioned video short has not been published for this story." />;
      case "visual":
        return (
          <div>
            {formats?.visual && (
              <figure className="space-y-2">
                <Image unoptimized src={formats.visual.image} alt={formats.visual.caption} width={960} height={640} className="h-auto max-w-full rounded-lg" />
                <figcaption className="text-sm text-stone-600">{formats.visual.caption}</figcaption>
              </figure>
            )}
            {formats?.chart && <NewsChart chart={formats.chart} />}
            {article.keyStat.value && (
              <div className="mt-3 rounded-lg bg-[#edf3ef] p-4">
                <p className="font-editorial text-3xl text-emerald-900">{article.keyStat.value}</p>
                <p className="text-sm text-stone-700">{article.keyStat.label}</p>
              </div>
            )}
            {!formats?.visual && !formats?.chart && !article.keyStat.value &&
              <Text text="No infographic or chart has been published for this story." />}
          </div>
        );
      case "ask":
        return <AskNews articleId={article.id} />;
      case "timeline": {
        const timeline = formats?.timeline ?? (article.publishedDate
          ? [{ date: newsDay(new Date(article.publishedDate)), text: "This article was published." }] : []);
        return timeline.length ? (
          <ol className="space-y-4 border-l-2 border-emerald-200 pl-4">
            {timeline.map((event, index) => (
              <li key={`${event.date}-${index}`}>
                <time dateTime={event.date} className="text-xs font-semibold text-emerald-900">{event.date}</time>
                <Text text={event.text} />
              </li>
            ))}
          </ol>
        ) : <Text text="A dated event timeline has not been published for this story." />;
      }
      case "beginner":
        return formats?.beginner ? <Text text={formats.beginner} /> : (
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
            {(article.aiSummary.length ? article.aiSummary : [article.subtitle]).map((point, index) => <li key={index}>{point}</li>)}
          </ul>
        );
      case "podcast":
        return formats?.podcastUrl ? (
          <div className="space-y-3">
            <Button type="button" onClick={() => {
              if (formats.podcastUrl) playAudio({ title: article.title, url: formats.podcastUrl, kind: "Podcast" });
            }}>Play podcast</Button>
            {formats.podcastTranscript && (
              <details><summary className="cursor-pointer text-sm font-medium">Read transcript</summary><Text text={formats.podcastTranscript} /></details>
            )}
          </div>
        ) : <Text text="A podcast episode has not been published for this story." />;
      case "impact":
        return <Text text={formats?.impact ?? "A reader-impact explanation has not been published for this story."} />;
      case "perspectives":
        return formats?.perspectives?.length ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            {formats.perspectives.map(({ label, text }, index) => <div key={index} className="rounded-lg border border-[#dedbd2] p-3"><dt className="font-semibold">{label}</dt><dd><Text text={text} /></dd></div>)}
          </dl>
        ) : <Text text="Attributed viewpoints have not been published for this story." />;
      case "interactive":
        return <NewsInteractive article={article} />;
      case "language":
        return <Translations article={article} />;
    }
  }

  return (
    <section aria-label="News formats" className="mt-6 overflow-hidden rounded-xl border border-[#dedbd2] bg-white">
      <div className="border-b border-[#dedbd2] bg-[#f4f4ee] p-3 sm:p-4">
        <div className="flex flex-wrap gap-1.5" aria-label="Choose a news format">
          {modes.map(([value, label]) => (
            <Button key={value} type="button" size="sm" variant={mode === value ? "default" : "outline"}
              aria-pressed={mode === value} onClick={() => setMode(value)}
              className={mode === value ? "bg-[#176f58] text-white hover:bg-[#125943]" : "bg-white"}
            >{label}</Button>
          ))}
          <Link href="/digest" className="inline-flex items-center rounded-lg px-2 text-xs font-semibold text-emerald-900 underline underline-offset-2">Daily News Digest</Link>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <h2 className="font-editorial mb-3 text-2xl">{modes.find(([value]) => value === mode)?.[1]}</h2>
        {renderMode()}
      </div>
    </section>
  );
}
