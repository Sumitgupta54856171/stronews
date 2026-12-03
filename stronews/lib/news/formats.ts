import type { NewsArticle } from "./types";

export type StorySource = { label: string; url: string };

export type StoryFormats = {
  narrationUrl?: string;
  podcastUrl?: string;
  podcastTranscript?: string;
  short?: { url: string; captionsUrl: string; language?: string };
  slides?: { title: string; text: string; image?: string }[];
  timeline?: { date: string; text: string }[];
  beginner?: string;
  impact?: string;
  perspectives?: { label: string; text: string }[];
  sources?: StorySource[];
  visual?: { image: string; caption: string };
  chart?: { title: string; unit: string; points: { label: string; value: number }[] };
  poll?: { question: string; options: string[] };
  translations?: { language: string; title: string; summary: string; body: string }[];
};

export function storyParagraphs(article: NewsArticle) {
  const sections = article.sections?.flatMap((section) => section.paragraphs);
  return sections?.length ? sections : article.bodyParagraphs;
}

export function wordCount(text: string) {
  return text.trim().split(/\s+/u).filter(Boolean).length;
}

export function shortSummary(article: NewsArticle) {
  const primary = article.sixtyWordSummary.trim();
  if (wordCount(primary) >= 50 && wordCount(primary) <= 80) return primary;

  const parts = [primary || article.subtitle, ...storyParagraphs(article), ...article.aiSummary];
  const sentences = [...new Set(parts.flatMap((part) =>
    Array.from(new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(part),
      ({ segment }) => segment.trim()).filter(Boolean),
  ))];
  let summary = "";
  for (const sentence of sentences) {
    const next = [summary, sentence].filter(Boolean).join(" ");
    if (wordCount(next) > 80) continue;
    summary = next;
    if (wordCount(summary) >= 50) break;
  }
  return summary || parts[0].split(/\s+/u).slice(0, 80).join(" ");
}

export function storySlides(article: NewsArticle) {
  if (article.formats?.slides?.length) return article.formats.slides;
  const segmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });
  const sentences = [...new Set([...article.aiSummary, ...storyParagraphs(article)].flatMap((text) =>
    Array.from(segmenter.segment(text), ({ segment }) => segment.trim()).filter(Boolean),
  ))];
  const points = sentences.flatMap((sentence) => {
    const words = sentence.split(/\s+/u);
    return Array.from({ length: Math.ceil(words.length / 60) }, (_, index) => words.slice(index * 60, (index + 1) * 60).join(" "));
  });
  const visible = points.length > 7
    ? Array.from({ length: 7 }, (_, index) => points[Math.round(index * (points.length - 1) / 6)])
    : points;
  return [
    { title: article.title, text: article.subtitle, image: article.image },
    ...visible.map((text, index) => ({ title: `Key point ${index + 1}`, text })),
  ];
}

export function newsDay(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
