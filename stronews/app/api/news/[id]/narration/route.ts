import { getNarrationConfig } from "@/lib/news/narration";
import { shortSummary, storyParagraphs } from "@/lib/news/formats";
import { getPublicArticle } from "@/lib/news/server";

let windowStart = 0;
let requests = 0;

function escapeXml(text: string) {
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const config = getNarrationConfig();
  if (!config) return Response.json({ error: "AI narration is unavailable." }, { status: 503 });
  const { id } = await params;
  const article = await getPublicArticle(id);
  if (!article) return Response.json({ error: "Story unavailable." }, { status: 404 });
  if (article.formats?.narrationUrl) return Response.redirect(article.formats.narrationUrl);
  const paragraphs = storyParagraphs(article);

  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    requests = 0;
  }
  if (requests >= 15) {
    return Response.json({ error: "Narration is busy. Try again shortly." }, { status: 429 });
  }
  requests += 1;

  const script = [article.title, ...(paragraphs.length ? paragraphs : [shortSummary(article)])];
  const body = script.map((part) => `<p>${escapeXml(part)}</p>`).join("");
  try {
    const speech = await fetch(`https://${config.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": config.key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "Stronews",
      },
      body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${config.language}"><voice name="${config.voice}">${body}</voice></speak>`,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(20000)]),
    });
    if (speech.ok && speech.body) {
      return new Response(speech.body, {
        headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
      });
    }
  } catch {
    // The reader can use the device's voice if the provider is unavailable.
  }
  return Response.json({ error: "Couldn’t generate narration." }, { status: 502 });
}
