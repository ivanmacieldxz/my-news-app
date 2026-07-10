"use client";

import { Article } from "@/domain/entities/Article";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ExternalLink, Languages, Heart, Bookmark } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { translateText } from "@/app/actions/news";
import { toggleFavorite, markAsRead } from "@/app/actions/reading";

interface ArticleCardProps {
  article: Article;
  initialIsFavorite?: boolean;
  onToggleFavorite?: (isFavorite: boolean) => void;
}

export function ArticleCard({ article, initialIsFavorite = false, onToggleFavorite }: ArticleCardProps) {
  const [translatedTitle, setTranslatedTitle] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [togglingFav, setTogglingFav] = useState(false);

  const handleTranslate = async () => {
    if (translatedTitle) return; // Already translated

    setTranslating(true);
    try {
      const result = await translateText(article.title, "es");
      setTranslatedTitle(result);
      toast.success("Titular traducido correctamente");
    } catch (error) {
      toast.error("Error al traducir el titular");
    } finally {
      setTranslating(false);
    }
  };

  const handleToggleFavorite = async () => {
    setTogglingFav(true);
    // Optimistic UI update
    const newFav = !isFavorite;
    setIsFavorite(newFav);
    onToggleFavorite?.(newFav);

    try {
      await toggleFavorite(article);
      toast.success(newFav ? "Agregado a favoritos" : "Eliminado de favoritos");
    } catch (error) {
      // Revert on error
      setIsFavorite(!newFav);
      onToggleFavorite?.(!newFav);
      toast.error("Error al actualizar favoritos. Probablemente necesites iniciar sesión.");
    } finally {
      setTogglingFav(false);
    }
  };

  const handleRead = () => {
    markAsRead(article).catch(() => {
      // Ignore errors silently for read tracking
    });
  };

  return (
    <Card className="flex flex-col overflow-hidden h-full transition-all hover:shadow-md">
      {article.imageUrl ? (
        <div
          className="h-48 w-full bg-cover bg-center"
          style={{ backgroundImage: `url(${article.imageUrl})` }}
        />
      ) : (
        <div className="h-48 w-full bg-muted flex items-center justify-center text-muted-foreground">
          Sin imagen
        </div>
      )}

      <CardHeader className="flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            {article.sourceName}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(article.publishedAt).toLocaleDateString()}
          </span>
        </div>
        <CardTitle className="text-xl leading-tight">
          {translatedTitle || article.title}
        </CardTitle>
      </CardHeader>

      <CardContent>
        {article.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {article.description}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex justify-between border-t bg-muted/50 p-4">
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleTranslate}
            disabled={translating || !!translatedTitle}
            title="Traducir titular"
          >
            <Languages className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleToggleFavorite}
            disabled={togglingFav}
            title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleRead}
          className={buttonVariants({ variant: "default", size: "sm" })}
        >
          Leer más
          <ExternalLink className="ml-2 h-4 w-4" />
        </a>
      </CardFooter>
    </Card>
  );
}
