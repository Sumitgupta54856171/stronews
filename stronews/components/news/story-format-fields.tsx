import { Input } from "@/components/ui/input";
import { parseStoryFormats } from "@/lib/news/format-validation";

const mediaFields = [
  { name: "narrationUrl", label: "Narration audio URL" },
  { name: "podcastUrl", label: "Podcast audio URL" },
  { name: "shortUrl", label: "Vertical short video URL (30–90 seconds)" },
  { name: "captionsUrl", label: "Short captions URL (WebVTT)" },
  { name: "captionsLanguage", label: "Caption language code (defaults to en)" },
  { name: "visualUrl", label: "Infographic or map image URL" },
  { name: "visualCaption", label: "Image description and data source" },
  { name: "chartTitle", label: "Chart title and data source" },
  { name: "chartUnit", label: "Chart unit (optional)" },
  { name: "pollQuestion", label: "Poll question" },
];

const textFields = [
  { name: "beginner", label: "Explain Like I’m 10", hint: "Use simple words and a familiar example." },
  { name: "impact", label: "Impact on You", hint: "Who is affected, what changes, and what remains uncertain." },
  { name: "slides", label: "Swipeable stories (5–8 slides)", hint: "One slide per line: Title | Text | Optional image URL" },
  { name: "timeline", label: "Timeline", hint: "One event per line: YYYY-MM-DD | What happened" },
  { name: "perspectives", label: "Multiple perspectives", hint: "One viewpoint per line: Person or group | Attributed viewpoint" },
  { name: "sources", label: "Sources", hint: "One source per line: Source title | https://…" },
  { name: "chartPoints", label: "Interactive chart values", hint: "One data point per line: Label | Number" },
  { name: "pollOptions", label: "Poll answer options", hint: "One option per line." },
  { name: "translations", label: "Translations", hint: "One language per line: Language code (e.g. hi) | Title | Summary | Article text" },
  { name: "podcastTranscript", label: "Podcast transcript", hint: "Paste the published episode transcript." },
];

export function readStoryFormatForm(form: FormData) {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const lines = (name: string) => read(name).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  function entries<T>(name: string, fromRow: (fields: string[]) => T) {
    const rows = lines(name);
    return rows.length ? rows.map((row) => fromRow(row.split("|").map((field) => field.trim()))) : undefined;
  }
  const chartPoints = entries("chartPoints", ([label, value]) => ({ label, value: value ? Number(value) : NaN }));
  const pollOptions = lines("pollOptions");
  return parseStoryFormats({
    beginner: read("beginner"),
    impact: read("impact"),
    narrationUrl: read("narrationUrl"),
    podcastUrl: read("podcastUrl"),
    podcastTranscript: read("podcastTranscript"),
    short: read("shortUrl") || read("captionsUrl") ? {
      url: read("shortUrl"), captionsUrl: read("captionsUrl"), language: read("captionsLanguage"),
    } : undefined,
    visual: read("visualUrl") || read("visualCaption") ? { image: read("visualUrl"), caption: read("visualCaption") } : undefined,
    slides: entries("slides", ([title, text, image]) => ({ title, text, image })),
    timeline: entries("timeline", ([date, ...text]) => ({ date, text: text.join(" | ") })),
    perspectives: entries("perspectives", ([label, ...text]) => ({ label, text: text.join(" | ") })),
    sources: entries("sources", ([label, url]) => ({ label, url })),
    chart: chartPoints || read("chartTitle") ? { title: read("chartTitle"), unit: read("chartUnit"), points: chartPoints } : undefined,
    poll: pollOptions.length || read("pollQuestion") ? { question: read("pollQuestion"), options: pollOptions } : undefined,
    translations: entries("translations", ([language, title, summary, ...body]) => ({ language, title, summary, body: body.join(" | ") })),
  });
}

export default function StoryFormatFields() {
  return (
    <details className="rounded-lg border border-[#dedbd2] p-4">
      <summary className="cursor-pointer text-sm font-semibold text-emerald-900">Additional news formats</summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {mediaFields.map(({ name, label }) => (
          <label key={name} className="block space-y-1.5 text-xs font-medium">
            {label}
            <Input name={name} type={name.endsWith("Url") ? "url" : "text"} maxLength={2048} />
          </label>
        ))}
        {textFields.map(({ name, label, hint }) => (
          <label key={name} className="block space-y-1.5 text-xs font-medium">
            {label}
            <span className="block font-normal text-stone-500">{hint}</span>
            <textarea name={name} rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </label>
        ))}
      </div>
    </details>
  );
}
