export interface Article {
  id: string; // The URL or a unique hash
  title: string;
  url: string;
  imageUrl: string | null;
  sourceName: string;
  publishedAt: Date;
  description?: string;
  content?: string;
}
