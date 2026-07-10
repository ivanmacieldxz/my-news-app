"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Article } from "@/domain/entities/Article";

async function ensureArticleSaved(article: Article) {
  // Upsert the article in SavedArticle
  return await prisma.savedArticle.upsert({
    where: { id: article.url },
    update: {},
    create: {
      id: article.url,
      title: article.title,
      url: article.url,
      imageUrl: article.imageUrl,
      sourceName: article.sourceName,
      publishedAt: article.publishedAt,
    }
  });
}

export async function toggleFavorite(article: Article): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) throw new Error("No autenticado");

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("Usuario no encontrado");

  await ensureArticleSaved(article);

  const interaction = await prisma.userArticleInteraction.findUnique({
    where: {
      userId_articleId: {
        userId: user.id,
        articleId: article.url
      }
    }
  });

  const newIsFavorite = !(interaction?.isFavorite ?? false);

  await prisma.userArticleInteraction.upsert({
    where: {
      userId_articleId: {
        userId: user.id,
        articleId: article.url
      }
    },
    update: {
      isFavorite: newIsFavorite,
      savedAt: newIsFavorite ? new Date() : interaction?.savedAt
    },
    create: {
      userId: user.id,
      articleId: article.url,
      isFavorite: newIsFavorite,
      savedAt: newIsFavorite ? new Date() : null,
    }
  });

  return newIsFavorite;
}

export async function markAsRead(article: Article) {
  const { userId } = await auth();
  if (!userId) return;

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return;

  await ensureArticleSaved(article);

  await prisma.userArticleInteraction.upsert({
    where: {
      userId_articleId: {
        userId: user.id,
        articleId: article.url
      }
    },
    update: {
      readAt: new Date()
    },
    create: {
      userId: user.id,
      articleId: article.url,
      readAt: new Date(),
    }
  });
}

export async function getFavorites(): Promise<Article[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return [];

  const interactions = await prisma.userArticleInteraction.findMany({
    where: {
      userId: user.id,
      isFavorite: true
    },
    include: {
      article: true
    },
    orderBy: {
      savedAt: 'desc'
    }
  });

  return interactions.map(i => ({
    id: i.article.id,
    title: i.article.title,
    url: i.article.url,
    imageUrl: i.article.imageUrl,
    sourceName: i.article.sourceName,
    publishedAt: i.article.publishedAt,
    description: "",
    content: "",
  }));
}

export async function getReadingHistory(): Promise<Article[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return [];

  const interactions = await prisma.userArticleInteraction.findMany({
    where: {
      userId: user.id,
      readAt: { not: null }
    },
    include: {
      article: true
    },
    orderBy: {
      readAt: 'desc'
    },
    take: 50 // Limit history to last 50
  });

  return interactions.map(i => ({
    id: i.article.id,
    title: i.article.title,
    url: i.article.url,
    imageUrl: i.article.imageUrl,
    sourceName: i.article.sourceName,
    publishedAt: i.article.publishedAt,
    description: "",
    content: "",
  }));
}

export async function getArticleInteractions(articleUrls: string[]) {
  const { userId } = await auth();
  if (!userId) return [];

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return [];

  return await prisma.userArticleInteraction.findMany({
    where: {
      userId: user.id,
      articleId: { in: articleUrls }
    },
    select: {
      articleId: true,
      isFavorite: true,
      readAt: true
    }
  });
}
