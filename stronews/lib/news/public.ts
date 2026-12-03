import type {
  CreateNewsSection,
  NewsArticle,
  NewsSection,
} from "@/lib/news/types";

type ArticleWithStoredQuiz = Omit<NewsArticle, "sections"> & {
  sections?: (NewsSection | CreateNewsSection)[];
  createdAt?: Date;
};

export function toPublicNewsArticle<T extends ArticleWithStoredQuiz>(
  article: T,
): NewsArticle {
  const { sections, createdAt, ...publicArticle } = article;
  return {
    ...publicArticle,
    ...(createdAt instanceof Date && Number.isFinite(createdAt.getTime())
      ? { publishedDate: article.publishedDate ?? createdAt.toISOString() }
      : {}),
    ...(sections
      ? {
          sections: sections.map(({ quiz, ...section }) => ({
            ...section,
            ...(quiz ? { quiz: { question: quiz.question, options: quiz.options } } : {}),
          })),
        }
      : {}),
  };
}
