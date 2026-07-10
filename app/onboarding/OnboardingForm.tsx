"use client";

import { useState } from "react";
import { completeOnboarding } from "@/app/actions/user";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

import { NEWS_CATEGORIES } from "@/lib/constants";

const AVAILABLE_TOPICS = NEWS_CATEGORIES.filter(cat => cat !== "General");

export function OnboardingForm() {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async () => {
    if (selectedTopics.length === 0) {
      toast.error("Por favor, selecciona al menos un tema.");
      return;
    }
    setLoading(true);
    try {
      await completeOnboarding(selectedTopics);
    } catch (error) {
      toast.error("Hubo un error al guardar tus preferencias.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {AVAILABLE_TOPICS.map((topic) => (
          <Badge
            key={topic}
            variant={selectedTopics.includes(topic) ? "default" : "outline"}
            className="cursor-pointer text-sm py-1 px-3"
            onClick={() => toggleTopic(topic)}
          >
            {topic}
          </Badge>
        ))}
      </div>
      <Button className="w-full" onClick={handleSubmit} disabled={loading}>
        {loading ? "Guardando..." : "Comenzar a leer"}
      </Button>
    </div>
  );
}
