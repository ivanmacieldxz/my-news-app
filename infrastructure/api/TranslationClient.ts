import { TranslationService } from "@/domain/services/TranslationService";

export class TranslationClient implements TranslationService {
  async translate(text: string, targetLanguage: string): Promise<string> {
    // MyMemory API expects 'langpair=en|es' for example
    const langpair = `en|${targetLanguage}`;
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.append("q", text);
    url.searchParams.append("langpair", langpair);

    // According to rule 2, cache to avoid multiple requests for the same text
    const res = await fetch(url.toString(), {
      next: { revalidate: 86400 } // Cache translation for 24 hours
    });

    if (!res.ok) {
      throw new Error("Failed to translate text");
    }

    const data = await res.json();
    if (data.responseStatus !== 200) {
      throw new Error(data.responseDetails || "Translation failed");
    }

    return data.responseData.translatedText;
  }
}
