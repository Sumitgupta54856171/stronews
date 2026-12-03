import { cache } from "react";
import { newsResponse } from "@/lib/news/data";
import { NewsArticleModel } from "@/lib/news/model";
import { toPublicNewsArticle } from "@/lib/news/public";
import { connectMongo } from "@/lib/mongodb";
import { NewsViewCounterModel, withViewStats, emptyDeviceViews } from "@/lib/news/view-counter";
import type { NewsArticle } from "@/lib/news/types";

export const getPublicArticle = cache(async (id: string): Promise<NewsArticle | null> => {
  const seedArticle = newsResponse.articles.find((article) => article.id === id);
  if (!process.env.MONGODB_URI) return seedArticle ?? null;

  try {
    await connectMongo();
    const record = await NewsArticleModel.findOne({ slug: id }).lean();
    if (!record) return seedArticle ?? null;

    const { slug, ...storedArticle } = record;
    const article = toPublicNewsArticle({
      ...storedArticle,
      id: slug,
      viewCount: 0,
      deviceViews: emptyDeviceViews(),
    });
    const counter = await NewsViewCounterModel.findOne({ slug }).lean();
    return withViewStats(article, counter);
  } catch (error) {
    console.error("Could not load story from MongoDB; checking bundled stories.", error);
    return seedArticle ?? null;
  }
});

function getBundledNewsResponse() {
  return {
    ...newsResponse,
    articles: newsResponse.articles.map(toPublicNewsArticle),
  };
}

export async function getPublicFeed() {
  if (!process.env.MONGODB_URI) {
    return { data: getBundledNewsResponse(), source: "bundled" } as const;
  }

  try {
    await connectMongo();
    const records = await NewsArticleModel.find().select("-formats").sort({ createdAt: -1 }).lean();
    const articleRecords = records.map(({ slug, ...article }) =>
      toPublicNewsArticle({ ...article, id: slug }),
    );
    const allArticles = [
      ...articleRecords,
      ...newsResponse.articles.filter(
        (article) => !articleRecords.some((record) => record.id === article.id),
      ),
    ];
    const counters = await NewsViewCounterModel.find({
      slug: { $in: allArticles.map((article) => article.id) },
    }).lean();
    const countersBySlug = new Map(counters.map((counter) => [counter.slug, counter]));
    const articles: NewsArticle[] = allArticles.map((article) =>
      withViewStats(article, countersBySlug.get(article.id)),
    );
    return {
      data: {
        articles,
        trends: articles.map((article, index) => ({
          rank: String(index + 1).padStart(2, "0"),
          views: article.viewCount,
          query: article.trendQuery || article.title,
          category: article.category,
          articleId: article.id,
          whyTrending: article.subtitle,
        })),
      },
      source: "database",
    } as const;
  } catch (error) {
    console.error("Could not load news from MongoDB; serving bundled stories.", error);
    return { data: getBundledNewsResponse(), source: "bundled-fallback" } as const;
  }
}
