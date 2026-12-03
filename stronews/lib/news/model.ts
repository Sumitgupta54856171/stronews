import { model, models, Schema } from "mongoose";
import {
  ARTICLE_REWARD_CATEGORIES,
  type CreateNewsSection,
  type NewsArticle,
} from "@/lib/news/types";

export type StoredNewsArticle = Omit<NewsArticle, "id" | "sections"> & {
  slug: string;
  sections: CreateNewsSection[];
  createdAt?: Date;
};

const quizSchema = new Schema({
  question: { type: String, required: true, trim: true },
  options: { type: [String], required: true },
  correctOption: { type: Number, required: true, min: 0, max: 3 },
}, { _id: false });

const newsArticleSchema = new Schema<StoredNewsArticle>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true },
    rewardCategory: { type: String, enum: ARTICLE_REWARD_CATEGORIES },
    isBreaking: { type: Boolean, default: false },
    trendQuery: { type: String, required: true },
    trendSpike: { type: String, default: "+0%" },
    publishedAt: { type: String, required: true },
    readTime: { type: String, default: "3 min read" },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    author: {
      name: { type: String, required: true },
      role: { type: String, required: true },
      avatar: { type: String, default: "" },
    },
    keyStat: {
      value: { type: String, default: "" },
      label: { type: String, default: "" },
    },
    aiSummary: { type: [String], default: [] },
    sixtyWordSummary: { type: String, default: "" },
    bodyParagraphs: { type: [String], default: [] },
    sections: {
      type: [{
        paragraphs: { type: [String], default: [] },
        image: { type: String, default: "" },
        mediaUrl: { type: String, default: "" },
        quiz: { type: quizSchema, default: undefined },
      }],
      default: [],
    },
    formats: { type: Schema.Types.Mixed, default: undefined },
  },
  { timestamps: true },
);

export const NewsArticleModel =
  models.NewsArticle ?? model<StoredNewsArticle>("NewsArticle", newsArticleSchema);
