"use client";

import { useState, useEffect } from "react";
import { Article } from "@/domain/entities/Article";
import { fetchTopHeadlines } from "@/app/actions/news";
import { ArticleCard } from "./ArticleCard";
import { Button } from "@/components/ui/button";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "General",
  "Technology",
  "Business",
  "Sports",
  "Science",
  "Health",
  "Entertainment",
];

export function FeedClient() {
  const [activeCategory, setActiveCategory] = useState("General");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    async function loadArticles() {
      setLoading(true);
      try {
        const queryCategory = activeCategory === "General" ? undefined : activeCategory.toLowerCase();
        const data = await fetchTopHeadlines(queryCategory);
        if (isMounted) setArticles(data);
      } catch (error) {
        if (isMounted) toast.error("Error al cargar las noticias");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadArticles();
    return () => { isMounted = false; };
  }, [activeCategory]);

  return (
    <div className="space-y-6">
      <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            onClick={() => setActiveCategory(cat)}
            className="rounded-full flex-shrink-0"
          >
            {cat}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2Icon className="h-8 w-8 animate-spin mb-4" />
          <p>Cargando últimas noticias...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
          <p>No se encontraron noticias para esta categoría.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
