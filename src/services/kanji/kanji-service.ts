import "server-only";
import { fetchKanji } from "@/src/lib/api/kanji/kanji-api-client";
import { ProviderError } from "@/src/lib/api/http-client";
import type { KanjiSummary } from "@/src/types/dictionary";

export async function getKanji(character: string, signal?: AbortSignal) {
  try {
    return await fetchKanji(character, signal);
  } catch (error) {
    if (error instanceof ProviderError && error.status === 404) return null;
    throw error;
  }
}

export async function enrichKanji(characters: string[]) {
  const queue = [...new Set(characters)];
  const results = new Map<string, KanjiSummary>(
    queue.map((character) => [
      character,
      { character, meanings: [], kunReadings: [], onReadings: [] },
    ]),
  );
  const deadline = AbortSignal.timeout(6000);

  await Promise.all(
    Array.from({ length: Math.min(5, queue.length) }, async () => {
      while (!deadline.aborted) {
        const character = queue.shift();
        if (!character) return;
        const summary = await getKanji(character, deadline).catch(() => null);
        if (summary) results.set(character, summary);
      }
    }),
  );

  return results;
}
