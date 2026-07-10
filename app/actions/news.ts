"use server";

import { TranslationClient } from "@/infrastructure/api/TranslationClient";
import { NewsApiClient } from "@/infrastructure/api/NewsApiClient";
import { Article } from "@/domain/entities/Article";

const translationClient = new TranslationClient();
const newsApiClient = new NewsApiClient();

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  return await translationClient.translate(text, targetLanguage);
}

export async function fetchTopHeadlines(category?: string): Promise<Article[]> {
  return await newsApiClient.getTopHeadlines(category);
}
