import { Article } from "../entities/Article";

export interface NewsService {
  getTopHeadlines(category?: string): Promise<Article[]>;
  searchArticles(query: string): Promise<Article[]>;
  getPersonalizedFeed(topics: string[]): Promise<Article[]>;
}
