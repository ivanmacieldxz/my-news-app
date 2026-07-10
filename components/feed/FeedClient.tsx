"use client";

import { useState, useEffect } from "react";
import { Article } from "@/domain/entities/Article";
import { fetchTopHeadlines, fetchPersonalizedFeed, searchArticles } from "@/app/actions/news";
import { ArticleCard } from "./ArticleCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2Icon, SearchIcon } from "lucide-react";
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

  // Load Top Headlines
  useEffect(() => {
    let isMounted = true;
    async function loadHeadlines() {
      setLoadingHeadlines(true);
      try {
        const queryCategory = activeCategory === "General" ? undefined : activeCategory.toLowerCase();
        const data = await fetchTopHeadlines(queryCategory);
        if (isMounted) setHeadlines(data);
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
        if (isMounted) setPersonalized(data);
      } catch (error) {
        if (isMounted) toast.error("Error al cargar tu feed personalizado");
      } finally {
        if (isMounted) setLoadingPersonalized(false);
      }
    }
    
    // Only load if empty
    if (personalized.length === 0) {
      loadPersonalized();
    }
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
    } catch (error) {
      toast.error("Error al buscar noticias");
    } finally {
      setLoadingSearch(false);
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
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="titulares" onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="titulares">Titulares</TabsTrigger>
          <TabsTrigger value="parati">Para Ti</TabsTrigger>
          <TabsTrigger value="busqueda">Búsqueda</TabsTrigger>
        </TabsList>

        <TabsContent value="titulares" className="space-y-6 mt-0">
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

        <TabsContent value="parati" className="space-y-6 mt-0">
          {renderArticleGrid(personalized, loadingPersonalized, "No se encontraron noticias. Revisa tus tópicos de interés en tu perfil.")}
        </TabsContent>

        <TabsContent value="busqueda" className="space-y-6 mt-0">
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
      </Tabs>
    </div>
  );
}
