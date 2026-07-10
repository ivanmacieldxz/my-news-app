import { Article } from "../entities/Article";

export interface ArticleInteraction {
  userId: string;
  articleId: string;
  isFavorite: boolean;
  savedAt: Date | null;
  readAt: Date | null;
}

export interface ArticleInteractionRepository {
  markAsRead(userId: string, article: Article): Promise<void>;
  toggleFavorite(userId: string, article: Article): Promise<boolean>;
  getFavorites(userId: string): Promise<Article[]>;
  getHistory(userId: string): Promise<Article[]>;
}
