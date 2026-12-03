import type { StoryFormats } from "./formats";

function record(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value as Record<string, unknown>;
}

function text(value: unknown, label: string, max = 1200): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    throw new Error(`${label} needs text up to ${max} characters.`);
  }
  return value.trim();
}

function url(value: unknown, label: string): string {
  try {
    const parsed = new URL(text(value, label, 2048));
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error();
    return parsed.href;
  } catch {
    throw new Error(`${label} must be a public HTTPS URL.`);
  }
}

function rows<T>(value: unknown, label: string, min: number, max: number, parse: (v: unknown) => T) {
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    throw new Error(`${label} needs between ${min} and ${max} entries.`);
  }
  return value.map(parse);
}

function languageCode(value: unknown) {
  const language = text(value, "Language code", 35);
  try { return Intl.getCanonicalLocales(language)[0]; }
  catch { throw new Error("Use a language code such as hi, ta or en-GB."); }
}

export function parseStoryFormats(value: unknown): StoryFormats | undefined {
  if (value == null) return;
  const input = record(value, "Story formats");
  const formats: StoryFormats = {};

  if (input.narrationUrl) formats.narrationUrl = url(input.narrationUrl, "Narration");
  if (input.podcastUrl) formats.podcastUrl = url(input.podcastUrl, "Podcast");
  if (input.podcastTranscript) formats.podcastTranscript = text(input.podcastTranscript, "Podcast transcript", 30000);
  if (input.beginner) formats.beginner = text(input.beginner, "Beginner explanation");
  if (input.impact) formats.impact = text(input.impact, "Reader impact");
  if (input.short) {
    const entry = record(input.short, "News short");
    formats.short = {
      url: url(entry.url, "Video file"), captionsUrl: url(entry.captionsUrl, "WebVTT captions"),
      ...(entry.language ? { language: languageCode(entry.language) } : {}),
    };
  }
  if (input.visual) {
    const entry = record(input.visual, "Infographic");
    formats.visual = { image: url(entry.image, "Infographic image"), caption: text(entry.caption, "Infographic description", 300) };
  }
  if (input.sources) {
    formats.sources = rows(input.sources, "Sources", 1, 12, (value) => {
      const entry = record(value, "Source");
      return { label: text(entry.label, "Source title", 160), url: url(entry.url, "Source link") };
    });
  }
  if (input.timeline) {
    formats.timeline = rows(input.timeline, "Timeline", 1, 20, (value) => {
      const entry = record(value, "Timeline event");
      const date = text(entry.date, "Timeline date", 10);
      const timestamp = new Date(date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(timestamp.getTime()) || timestamp.toISOString().slice(0, 10) !== date) {
        throw new Error("Timeline dates must be valid dates in YYYY-MM-DD format.");
      }
      return { date, text: text(entry.text, "Timeline event", 400) };
    }).sort((a, b) => a.date.localeCompare(b.date));
  }
  if (input.slides) {
    formats.slides = rows(input.slides, "Swipeable stories", 5, 8, (value) => {
      const entry = record(value, "Slide");
      return {
        title: text(entry.title, "Slide title", 100),
        text: text(entry.text, "Slide text", 500),
        ...(entry.image ? { image: url(entry.image, "Slide image") } : {}),
      };
    });
  }
  if (input.perspectives) {
    formats.perspectives = rows(input.perspectives, "Perspectives", 2, 8, (value) => {
      const entry = record(value, "Perspective");
      return { label: text(entry.label, "Perspective name", 100), text: text(entry.text, "Perspective text") };
    });
  }
  if (input.chart) {
    const chart = record(input.chart, "Chart");
    formats.chart = {
      title: text(chart.title, "Chart title", 120),
      unit: typeof chart.unit === "string" ? chart.unit.trim().slice(0, 30) : "",
      points: rows(chart.points, "Chart data", 2, 12, (value) => {
        const point = record(value, "Data point");
        if (typeof point.value !== "number" || !Number.isFinite(point.value)) throw new Error("Chart values must be numbers.");
        return { label: text(point.label, "Data label", 80), value: point.value };
      }),
    };
  }
  if (input.poll) {
    const poll = record(input.poll, "Poll");
    const options = rows(poll.options, "Poll options", 2, 6, (value) => text(value, "Poll option", 120));
    if (new Set(options.map((option) => option.toLowerCase())).size !== options.length) {
      throw new Error("Poll options must be different.");
    }
    formats.poll = { question: text(poll.question, "Poll question", 200), options };
  }
  if (input.translations) {
    formats.translations = rows(input.translations, "Translations", 1, 12, (value) => {
      const entry = record(value, "Translation");
      return {
        language: languageCode(entry.language),
        title: text(entry.title, "Translated title", 180),
        summary: text(entry.summary, "Translated summary", 1200),
        body: text(entry.body, "Translated article", 24000),
      };
    });
    if (new Set(formats.translations.map((entry) => entry.language)).size !== formats.translations.length) {
      throw new Error("Add only one translation per language.");
    }
  }

  return Object.keys(formats).length ? formats : undefined;
}
