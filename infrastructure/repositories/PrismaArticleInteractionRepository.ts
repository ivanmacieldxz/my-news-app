import { Article } from "@/domain/entities/Article";
import { ArticleInteractionRepository } from "@/domain/repositories/ArticleInteractionRepository";
import prisma from "@/lib/prisma";

export class PrismaArticleInteractionRepository implements ArticleInteractionRepository {
  private async ensureArticleExists(article: Article) {
    await prisma.savedArticle.upsert({
      where: { id: article.id },
      update: {
        title: article.title,
        url: article.url,
        imageUrl: article.imageUrl,
        sourceName: article.sourceName,
        publishedAt: article.publishedAt,
      },
      create: {
        id: article.id,
        title: article.title,
        url: article.url,
        imageUrl: article.imageUrl,
        sourceName: article.sourceName,
        publishedAt: article.publishedAt,
      },
    });
  }

  async markAsRead(userId: string, article: Article): Promise<void> {
    await this.ensureArticleExists(article);
    
    // Assumes user id is the internal db user id, not clerkId. Let's make sure we fetch the internal id first.
    const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
    if (!user) throw new Error("User not found");

    await prisma.userArticleInteraction.upsert({
      where: {
        userId_articleId: {
          userId: user.id,
          articleId: article.id,
        },
      },
      update: {
        readAt: new Date(),
      },
      create: {
        userId: user.id,
        articleId: article.id,
        readAt: new Date(),
      },
    });
  }

  async toggleFavorite(userId: string, article: Article): Promise<boolean> {
    await this.ensureArticleExists(article);

    const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
    if (!user) throw new Error("User not found");

    const interaction = await prisma.userArticleInteraction.findUnique({
      where: { userId_articleId: { userId: user.id, articleId: article.id } },
    });

    const newFavoriteState = interaction ? !interaction.isFavorite : true;

    await prisma.userArticleInteraction.upsert({
      where: {
        userId_articleId: {
          userId: user.id,
          articleId: article.id,
        },
      },
      update: {
        isFavorite: newFavoriteState,
        savedAt: newFavoriteState ? new Date() : null,
      },
      create: {
        userId: user.id,
        articleId: article.id,
        isFavorite: newFavoriteState,
        savedAt: new Date(),
      },
    });

    return newFavoriteState;
  }

  async getFavorites(userId: string): Promise<Article[]> {
    const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
    if (!user) return [];

    const interactions = await prisma.userArticleInteraction.findMany({
      where: { userId: user.id, isFavorite: true },
      include: { article: true },
      orderBy: { savedAt: "desc" },
    });

    return interactions.map((i) => ({
      id: i.article.id,
      title: i.article.title,
      url: i.article.url,
      imageUrl: i.article.imageUrl,
      sourceName: i.article.sourceName,
      publishedAt: i.article.publishedAt,
    }));
  }

  async getHistory(userId: string): Promise<Article[]> {
    const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
    if (!user) return [];

    const interactions = await prisma.userArticleInteraction.findMany({
      where: { userId: user.id, readAt: { not: null } },
      include: { article: true },
      orderBy: { readAt: "desc" },
    });

    return interactions.map((i) => ({
      id: i.article.id,
      title: i.article.title,
      url: i.article.url,
      imageUrl: i.article.imageUrl,
      sourceName: i.article.sourceName,
      publishedAt: i.article.publishedAt,
    }));
  }
}
