import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { newsDay, shortSummary, storyParagraphs, wordCount } from "@/lib/news/formats";
import { getPublicFeed } from "@/lib/news/server";

export const metadata: Metadata = {
  title: "Daily News Digest",
  description: "Catch up on the day’s important Stronews reporting in one edition.",
  alternates: { canonical: "/digest" },
};

export default async function DigestPage() {
  await connection();
  const { data } = await getPublicFeed();
  const today = newsDay(new Date());
  const dated = data.articles.flatMap((article) => {
    const time = article.publishedDate ? new Date(article.publishedDate) : null;
    return time && Number.isFinite(time.getTime()) ? [{ article, day: newsDay(time) }] : [];
  });
  const edition = dated.map(({ day }) => day).filter((day) => day <= today).sort().at(-1);
  const available = edition ? dated.filter(({ day }) => day === edition).map(({ article }) => article) : data.articles;
  const stories = available.toSorted((a, b) => Number(b.isBreaking) - Number(a.isBreaking) || b.viewCount - a.viewCount).slice(0, 10);
  const budget = Math.floor(1050 / Math.max(stories.length, 1));
  const items = stories.map((article) => {
    const headlineSummary = shortSummary(article);
    const text = [headlineSummary];
    for (const paragraph of storyParagraphs(article)) {
      if (wordCount(text.join(" ")) + wordCount(paragraph) > budget) break;
      text.push(paragraph);
    }
    return { article, text };
  });
  const minutes = Math.max(1, Math.ceil(items.reduce((words, { text }) => words + wordCount(text.join(" ")), 0) / 220));

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-7 sm:py-12">
      <h1 className="font-editorial text-4xl">Daily News Digest</h1>
      <p className="mt-3 text-sm text-stone-600">
        {edition
          ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(`${edition}T12:00:00Z`))
          : "From the archive"}{items.length ? ` · About ${minutes} min read` : ""}
      </p>
      {edition && edition !== today && <p className="mt-2 text-sm text-stone-600">The most recent published edition.</p>}
      {items.length ? (
        <ol className="mt-6 divide-y divide-[#dedbd2] border-y border-[#dedbd2]">
          {items.map(({ article, text }) => (
            <li key={article.id} className="py-5">
              <p className="text-xs font-semibold text-emerald-800">{article.category}</p>
              <h2 className="mt-1 font-editorial text-2xl">
                <Link className="hover:text-emerald-800 hover:underline" href={`/news/${encodeURIComponent(article.id)}`}>{article.title}</Link>
              </h2>
              <div className="mt-2 space-y-2 text-sm leading-6 text-stone-700">
                {text.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="mt-6 text-sm text-stone-600">There are no published stories to include yet.</p>}
    </main>
  );
}
