"use server";

import { TranslationClient } from "@/infrastructure/api/TranslationClient";
import { NewsApiClient } from "@/infrastructure/api/NewsApiClient";
import { Article } from "@/domain/entities/Article";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

const translationClient = new TranslationClient();
const newsApiClient = new NewsApiClient();

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  return await translationClient.translate(text, targetLanguage);
}

export async function fetchTopHeadlines(category?: string): Promise<Article[]> {
  return await newsApiClient.getTopHeadlines(category);
}

export async function searchArticles(query: string): Promise<Article[]> {
  if (!query.trim()) return [];
  return await newsApiClient.searchArticles(query);
}

export async function fetchPersonalizedFeed(): Promise<Article[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    select: { topicsOfInterest: true }
  });

  if (!user || user.topicsOfInterest.length === 0) {
    return [];
  }

  return await newsApiClient.getPersonalizedFeed(user.topicsOfInterest);
}
