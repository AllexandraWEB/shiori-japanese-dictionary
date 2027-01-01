import "server-only";
import { fetchProvider } from "../http-client";
import { kanjiApiSchema } from "@/src/schemas/kanji";
import type { KanjiSummary } from "@/src/types/dictionary";

export async function fetchKanji(
  character: string,
  signal?: AbortSignal,
): Promise<KanjiSummary> {
  const url = new URL(
    `https://kanjiapi.dev/v1/kanji/${encodeURIComponent(character)}`,
  );
  const data = await fetchProvider(url, kanjiApiSchema, {
    revalidate: 86400,
    signal,
  });

  return {
    character: data.kanji,
    meanings: data.meanings,
    kunReadings: data.kun_readings,
    onReadings: data.on_readings,
    nameReadings: data.name_readings,
    frequencyRank: data.freq_mainichi_shinbun ?? undefined,
    strokeCount: data.stroke_count,
    jlptLevel: data.jlpt ?? undefined,
    grade: data.grade ?? undefined,
  };
}
