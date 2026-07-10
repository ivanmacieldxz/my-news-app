"use client";

import { useState, useEffect } from "react";
import { getUserTopics, updateUserTopics } from "@/app/actions/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2Icon, XIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

export function ProfileClient() {
  const [topics, setTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadTopics() {
      try {
        const data = await getUserTopics();
        setTopics(data);
      } catch (e) {
        toast.error("Error al cargar tópicos de interés");
      } finally {
        setLoading(false);
      }
    }
    loadTopics();
  }, []);

  const handleAddTopic = () => {
    const trimmed = newTopic.trim();
    if (!trimmed) return;
    if (topics.includes(trimmed)) {
      toast.error("El tópico ya está en la lista");
      return;
    }
    setTopics([...topics, trimmed]);
    setNewTopic("");
  };

  const handleRemoveTopic = (topic: string) => {
    setTopics(topics.filter(t => t !== topic));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUserTopics(topics);
      toast.success("Tópicos actualizados correctamente");
    } catch (e) {
      toast.error("Error al guardar los tópicos");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl bg-card text-card-foreground border rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-4">Tópicos de Interés</h2>
        <p className="text-muted-foreground mb-6">
          Personaliza tu feed agregando palabras clave de los temas que más te interesan.
        </p>

        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2Icon className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex gap-2">
              <Input
                placeholder="Ej. Inteligencia Artificial"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTopic()}
              />
              <Button onClick={handleAddTopic} variant="outline" size="icon">
                <PlusIcon className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Badge key={topic} variant="secondary" className="px-3 py-1 text-sm">
                  {topic}
                  <button
                    onClick={() => handleRemoveTopic(topic)}
                    className="ml-2 hover:text-destructive transition-colors"
                  >
                    <XIcon className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {topics.length === 0 && (
                <p className="text-sm text-muted-foreground italic">No tienes tópicos agregados.</p>
              )}
            </div>

            <Button 
              className="w-full" 
              onClick={handleSave} 
              disabled={saving}
            >
              {saving ? <Loader2Icon className="h-4 w-4 animate-spin mr-2" /> : null}
              Guardar Tópicos
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
