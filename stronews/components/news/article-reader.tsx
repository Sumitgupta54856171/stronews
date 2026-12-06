"use client";

import { ArrowLeft, Bookmark, Clock3, ExternalLink } from "lucide-react";
import Link from "next/link";
import NativeBannerRotation from "@/components/ads/native-banner-rotation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ArticleFormats from "@/components/news/article-formats";
import ArticleRewardTimer from "@/components/rewards/article-reward-timer";
import ArticleSectionQuiz from "@/components/rewards/article-section-quiz";
import StoryImage from "@/components/news/story-image";
import type { NewsArticle } from "@/lib/news/types";
import type { NativeBannerProvider } from "@/lib/news/native-ad-rotation";
import { REWARDS_ENABLED } from "@/lib/rewards/feature";
import { useSavedStories } from "@/lib/news/use-saved-stories";

export default function ArticleReader({ article, aiNarrationEnabled = false, nativeBannerProviders }: {
  article: NewsArticle;
  aiNarrationEnabled?: boolean;
  nativeBannerProviders?: NativeBannerProvider[];
}) {
  const { hasToken, isSaving, isSaved, toggleSaved } = useSavedStories();
  const saved = isSaved(article.id);

  function toggleStorySaved() {
    toggleSaved(article.id);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-7 sm:py-9">
      <Link
        href="/"
        className="mb-5 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-stone-700 hover:bg-stone-200"
      >
        <ArrowLeft className="size-4" /> Back to feed
      </Link>
      <article>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="rounded-sm text-[10px] uppercase tracking-wide">
            {article.category}
          </Badge>
          {article.isBreaking && (
            <Badge className="rounded-sm bg-rose-700 text-[10px] uppercase text-white hover:bg-rose-700">
              Breaking
            </Badge>
          )}
        </div>
        <h1 className="font-editorial max-w-3xl text-4xl leading-[1.03] sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-stone-600">{article.subtitle}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-[#dedbd2] py-3">
          <div>
            <p className="text-xs font-semibold">{article.author.name}</p>
            <p className="mt-0.5 text-[10px] text-stone-500">
              {article.publishedAt} <span aria-hidden="true">·</span>{" "}
              {article.viewCount.toLocaleString()} views
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-stone-500">
            <span className="flex items-center gap-1">
              <Clock3 className="size-3.5" />
              {article.readTime}
            </span>
            <Button
              disabled={hasToken && isSaving}
              onClick={toggleStorySaved}
              size="sm"
              type="button"
              variant="outline"
            >
              <Bookmark className={saved ? "fill-current" : ""} />
              {hasToken ? (saved ? "Saved" : "Save") : "Sign in to save"}
            </Button>
          </div>
          <p className="mt-2 w-full text-[10px] text-stone-500">
            Reads by device: {article.deviceViews.mobile.toLocaleString()} mobile ·{" "}
            {article.deviceViews.tablet.toLocaleString()} tablet ·{" "}
            {article.deviceViews.desktop.toLocaleString()} desktop
          </p>
        </div>
        <div className="relative mt-5 aspect-[16/8] overflow-hidden rounded-lg bg-stone-200">
          <StoryImage src={article.image} alt={article.title} priority />
        </div>
        <ArticleFormats key={article.id} article={article} aiNarrationEnabled={aiNarrationEnabled} />

        {REWARDS_ENABLED && (
          <ArticleRewardTimer
            articleId={article.id}
            quizCount={article.sections?.filter((section) => section.quiz).length ?? 0}
            onQuizProgress={() => {}}
          />
        )}

        <div id="detailed-news" className="mt-8 scroll-mt-32">
          <h2 className="mb-4 font-editorial text-2xl">Detailed News</h2>
          <div className="space-y-5 text-[15px] leading-7 text-stone-700">
            {article.sections?.length ? (
              article.sections.map((section, index, sections) => {
                const offset = sections.slice(0, index).reduce((total, previous) => total + previous.paragraphs.length, 0);
                return (
                <div key={`${article.id}-section-${index}`}>
                  <section className="space-y-4">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex} id={`story-paragraph-${offset + paragraphIndex + 1}`} className="scroll-mt-32">{paragraph}</p>
                    ))}
                    {section.image && (
                      <figure className="relative my-5 aspect-[16/9] overflow-hidden rounded-lg bg-stone-200">
                        <StoryImage
                          src={section.image}
                          alt={`${article.title}, section ${index + 1}`}
                        />
                        <figcaption className="sr-only">
                          Inline image for section {index + 1}
                        </figcaption>
                      </figure>
                    )}
                    {section.mediaUrl && (
                      <a
                        className="inline-flex items-center gap-2 border-b border-emerald-800/30 py-2 text-sm font-medium text-emerald-900 hover:border-emerald-800"
                        href={section.mediaUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <ExternalLink className="size-4" />
                        Open related media
                      </a>
                    )}
                  </section>
                  {REWARDS_ENABLED && section.quiz && (
                    <ArticleSectionQuiz
                      articleId={article.id}
                      completed={false}
                      failed={false}
                      failedSectionIndex={-1}
                      onProgress={() => {}}
                      quiz={section.quiz}
                      sectionIndex={index}
                    />
                  )}
                </div>
                );
              })
            ) : (
              article.bodyParagraphs.map((paragraph, index) => <p key={index} id={`story-paragraph-${index + 1}`} className="scroll-mt-32">{paragraph}</p>)
            )}
          </div>
        </div>
        {!!article.formats?.sources?.length && (
          <section aria-label="Sources" className="mt-8 border-t border-[#dedbd2] pt-4">
            <h2 className="font-editorial text-xl">Sources</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {article.formats.sources.map((source, index) => (
                <li key={index}><a href={source.url} className="text-emerald-900 underline underline-offset-2">{source.label}</a></li>
              ))}
            </ul>
          </section>
        )}
        {nativeBannerProviders && <NativeBannerRotation providers={nativeBannerProviders} />}
      </article>
    </main>
  );
}
