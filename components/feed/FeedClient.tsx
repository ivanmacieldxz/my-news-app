"use client";

import { useState, useEffect } from "react";
import { Article } from "@/domain/entities/Article";
import { fetchTopHeadlines, fetchPersonalizedFeed, searchArticles } from "@/app/actions/news";
import { getFavorites, getReadingHistory, getArticleInteractions } from "@/app/actions/reading";
import { ArticleCard } from "./ArticleCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2Icon, SearchIcon, Bookmark, History } from "lucide-react";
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

interface FeedClientProps {
  isLoggedIn?: boolean;
}

export function FeedClient({ isLoggedIn = false }: FeedClientProps) {
  const [activeTab, setActiveTab] = useState("titulares");

  // States for Top Headlines
  const [activeCategory, setActiveCategory] = useState("General");
  const [headlines, setHeadlines] = useState<Article[]>([]);
  const [loadingHeadlines, setLoadingHeadlines] = useState(true);

  // States for Para Ti
  const [personalized, setPersonalized] = useState<Article[]>([]);
  const [loadingPersonalized, setLoadingPersonalized] = useState(false);

  // States for Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Article[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // States for Favorites & History
  const [favorites, setFavorites] = useState<Article[]>([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);
  const [history, setHistory] = useState<Article[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Interactions mapping: articleId -> { isFavorite, readAt }
  const [interactions, setInteractions] = useState<Record<string, { isFavorite: boolean; readAt: Date | null }>>({});

  // Helper to load interactions for a list of articles
  const loadInteractions = async (articles: Article[]) => {
    if (articles.length === 0) return;
    try {
      const urls = articles.map(a => a.url);
      const data = await getArticleInteractions(urls);
      const newInteractions = { ...interactions };
      data.forEach(interaction => {
        newInteractions[interaction.articleId] = {
          isFavorite: interaction.isFavorite,
          readAt: interaction.readAt
        };
      });
      setInteractions(newInteractions);
    } catch (e) {
      console.error("Failed to load interactions", e);
    }
  };

  // Load Top Headlines
  useEffect(() => {
    let isMounted = true;
    async function loadHeadlines() {
      setLoadingHeadlines(true);
      try {
        const queryCategory = activeCategory === "General" ? undefined : activeCategory.toLowerCase();
        const data = await fetchTopHeadlines(queryCategory);
        if (isMounted) {
          setHeadlines(data);
          loadInteractions(data);
        }
      } catch (error) {
        if (isMounted) toast.error("Error al cargar las noticias");
      } finally {
        if (isMounted) setLoadingHeadlines(false);
      }
    }
    loadHeadlines();
    return () => { isMounted = false; };
  }, [activeCategory]);

  // Load Personalized Feed
  useEffect(() => {
    if (activeTab !== "parati") return;
    let isMounted = true;

    async function loadPersonalized() {
      setLoadingPersonalized(true);
      try {
        const data = await fetchPersonalizedFeed();
        if (isMounted) {
          setPersonalized(data);
          loadInteractions(data);
        }
      } catch (error) {
        if (isMounted) toast.error("Error al cargar tu feed personalizado");
      } finally {
        if (isMounted) setLoadingPersonalized(false);
      }
    }

    if (personalized.length === 0) loadPersonalized();
    return () => { isMounted = false; };
  }, [activeTab]);

  // Load Favorites
  useEffect(() => {
    if (activeTab !== "favoritos") return;
    let isMounted = true;

    async function loadFavs() {
      setLoadingFavorites(true);
      try {
        const data = await getFavorites();
        if (isMounted) {
          setFavorites(data);
          // By definition, favorites are favorites
          const newInteractions = { ...interactions };
          data.forEach(a => {
            newInteractions[a.url] = { isFavorite: true, readAt: interactions[a.url]?.readAt || null };
          });
          setInteractions(newInteractions);
        }
      } catch (error) {
        if (isMounted) toast.error("Error al cargar favoritos");
      } finally {
        if (isMounted) setLoadingFavorites(false);
      }
    }

    loadFavs();
    return () => { isMounted = false; };
  }, [activeTab]);

  // Load History
  useEffect(() => {
    if (activeTab !== "historial") return;
    let isMounted = true;

    async function loadHist() {
      setLoadingHistory(true);
      try {
        const data = await getReadingHistory();
        if (isMounted) {
          setHistory(data);
          loadInteractions(data);
        }
      } catch (error) {
        if (isMounted) toast.error("Error al cargar historial");
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    }

    loadHist();
    return () => { isMounted = false; };
  }, [activeTab]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;

    setLoadingSearch(true);
    setHasSearched(true);
    try {
      const data = await searchArticles(searchQuery);
      setSearchResults(data);
      loadInteractions(data);
    } catch (error) {
      toast.error("Error al buscar noticias");
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleToggleFavorite = (articleId: string, isFavorite: boolean) => {
    setInteractions(prev => ({
      ...prev,
      [articleId]: { ...prev[articleId], isFavorite }
    }));
    // If we're on the favorites tab and removing, we could optimistic UI remove it
    if (!isFavorite && activeTab === "favoritos") {
      setFavorites(prev => prev.filter(a => a.url !== articleId));
    }
  };

  const renderArticleGrid = (articles: Article[], loading: boolean, emptyMessage: string) => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2Icon className="h-8 w-8 animate-spin mb-4" />
          <p>Cargando noticias...</p>
        </div>
      );
    }

    if (articles.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
          <p>{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            initialIsFavorite={interactions[article.url]?.isFavorite || false}
            onToggleFavorite={(isFavorite) => handleToggleFavorite(article.url, isFavorite)}
          />
        ))}
      </div>
    );
  };

  const renderAuthRequiredMessage = (title: string, description: string) => (
    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-center max-w-sm mb-6">{description}</p>
      <a href="/sign-in" className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
        Iniciar Sesión
      </a>
    </div>
  );

  return (
    <div className="space-y-6">
      <Tabs defaultValue="titulares" onValueChange={setActiveTab} className="flex flex-col w-full">
        <div className="w-full overflow-x-auto overflow-y-hidden scrollbar-hide mb-6 border-b pt-1 pb-[1px]">
          <TabsList className="flex w-max min-w-full bg-transparent border-0 p-0 mb-[-1px] justify-start h-auto">
            <TabsTrigger value="titulares" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 h-10">Titulares</TabsTrigger>
            <TabsTrigger value="parati" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 h-10">Para Ti</TabsTrigger>
            <TabsTrigger value="busqueda" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 h-10">Búsqueda</TabsTrigger>
            <TabsTrigger value="favoritos" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 h-10">Favoritos</TabsTrigger>
            <TabsTrigger value="historial" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 h-10">Historial</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="titulares" className="space-y-6 mt-0 w-full focus-visible:outline-none">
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
          {renderArticleGrid(headlines, loadingHeadlines, "No se encontraron titulares para esta categoría.")}
        </TabsContent>

        <TabsContent value="parati" className="space-y-6 mt-0 w-full focus-visible:outline-none">
          {!isLoggedIn
            ? renderAuthRequiredMessage("Feed Personalizado", "Inicia sesión para configurar tus tópicos de interés y descubrir noticias curadas especialmente para ti.")
            : renderArticleGrid(personalized, loadingPersonalized, "No se encontraron noticias. Revisa tus tópicos de interés en tu perfil.")}
        </TabsContent>

        <TabsContent value="busqueda" className="space-y-6 mt-0 w-full focus-visible:outline-none">
          <form onSubmit={handleSearch} className="flex gap-2 mb-6">
            <Input
              type="text"
              placeholder="Buscar noticias..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
            />
            <Button type="submit" disabled={loadingSearch || !searchQuery.trim()}>
              {loadingSearch ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <SearchIcon className="h-4 w-4" />}
              <span className="ml-2 hidden sm:inline">Buscar</span>
            </Button>
          </form>

          {hasSearched ? (
            renderArticleGrid(searchResults, loadingSearch, "No se encontraron resultados para tu búsqueda.")
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
              <SearchIcon className="h-12 w-12 mb-4 opacity-20" />
              <p>Ingresa una palabra clave para buscar noticias.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="favoritos" className="space-y-6 mt-0 w-full focus-visible:outline-none">
          {!isLoggedIn
            ? renderAuthRequiredMessage("Tus Favoritos", "Inicia sesión para poder guardar noticias y leerlas más tarde en cualquier dispositivo.")
            : renderArticleGrid(favorites, loadingFavorites, "Aún no has guardado ningún artículo favorito.")}
        </TabsContent>

        <TabsContent value="historial" className="space-y-6 mt-0 w-full focus-visible:outline-none">
          {!isLoggedIn
            ? renderAuthRequiredMessage("Historial de Lectura", "Inicia sesión para llevar un registro automático de todos los artículos que has leído.")
            : renderArticleGrid(history, loadingHistory, "Aún no has leído ningún artículo.")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
