import "server-only";
import { cache } from "react";
import { jishoAdapter } from "@/src/lib/api/dictionary/jisho-client";
import {
  kanjiCharacters,
  romajiCandidate,
  singleKanji,
} from "@/src/lib/japanese/normalize";
import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { enrichKanji } from "@/src/services/kanji/kanji-service";
import type { DictionaryEntry } from "@/src/types/dictionary";

const searchProvider = cache(jishoAdapter.search);

export async function searchDictionary(query: string, page: number) {
  const kana = romajiCandidate(query);
  const first = kana ? await searchProvider(query, 1) : null;

  if (first?.entries.length)
    return page === 1 ? first : searchProvider(query, page);

  return searchProvider(kana ?? query, page);
}

export function listCharacters(query: string, entries: DictionaryEntry[]) {
  return [
    ...new Set([
      ...(singleKanji.test(query) ? [query] : []),
      ...entries.flatMap(({ word }) => kanjiCharacters(word)),
    ]),
  ];
}

export async function enrichEntry(
  entry: DictionaryEntry,
): Promise<DictionaryEntry> {
  const kanji = await enrichKanji(kanjiCharacters(entry.word));
  return { ...entry, kanji: [...kanji.values()] };
}

export function entrySlug(id: string) {
  return /^jisho:([^/?#\u0000-\u001f]{1,144})$/u.exec(id)?.[1];
}

export const getDictionaryEntry = cache(
  async (routeId: string, query = "", page = 1, word = "") => {
    const id = routeId.startsWith("jisho:")
      ? routeId
      : decodeRouteSegment(routeId);
    const resultPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
    const slug = entrySlug(id);
    if (!slug) return null;
    const headword = slug.replace(/-\d+$/, "");
    const lookups = [
      { term: query, page: resultPage },
      { term: word, page: 1 },
      { term: headword, page: 1 },
    ];
    const visited = new Set<string>();
    let failure: unknown;
    for (const { term, page } of lookups) {
      const key = `${page}:${term}`;
      if (!term || term.length > 150 || visited.has(key)) continue;
      visited.add(key);
      try {
        const result = await searchDictionary(term, page);
        const entry = result.entries.find((candidate) => candidate.id === id);
        if (entry) return entry;
      } catch (error) {
        failure = error;
      }
    }
    if (failure) throw failure;
    return null;
  },
);
