import { Article } from "@/domain/entities/Article";
import { NewsService } from "@/domain/services/NewsService";

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const BASE_URL = "https://newsapi.org/v2";

export class NewsApiClient implements NewsService {
  private mapToArticle(item: any): Article {
    return {
      id: item.url, // Using URL as a unique ID since NewsAPI doesn't provide stable IDs
      title: item.title,
      url: item.url,
      imageUrl: item.urlToImage || null,
      sourceName: item.source.name,
      publishedAt: new Date(item.publishedAt),
      description: item.description,
      content: item.content,
    };
  }

  async getTopHeadlines(category?: string): Promise<Article[]> {
    const url = new URL(`${BASE_URL}/top-headlines`);
    url.searchParams.append("language", "en"); // Assuming English for consistent structure, can be configured
    if (category) {
      url.searchParams.append("category", category);
    }

    const res = await fetch(url.toString(), {
      headers: { "X-Api-Key": NEWS_API_KEY || "" },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      throw new Error("Failed to fetch top headlines");
    }

    const data = await res.json();
    return (data.articles || []).map(this.mapToArticle);
  }

  async searchArticles(query: string): Promise<Article[]> {
    const url = new URL(`${BASE_URL}/everything`);
    url.searchParams.append("q", query);
    url.searchParams.append("language", "en");
    url.searchParams.append("sortBy", "relevancy");

    const res = await fetch(url.toString(), {
      headers: { "X-Api-Key": NEWS_API_KEY || "" },
    });

    if (!res.ok) {
      throw new Error("Failed to search articles");
    }

    const data = await res.json();
    return (data.articles || []).map(this.mapToArticle);
  }

  async getPersonalizedFeed(topics: string[]): Promise<Article[]> {
    if (topics.length === 0) return [];
    
    // NewsAPI 'everything' endpoint accepts multiple keywords joined by OR
    const query = topics.map(t => `"${t}"`).join(" OR ");
    return this.searchArticles(query);
  }
}
