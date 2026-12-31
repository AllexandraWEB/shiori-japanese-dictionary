import "server-only";
import { cache } from "react";
import { jishoAdapter } from "@/src/lib/api/dictionary/jisho-client";
import {
  kanjiCharacters,
  romajiCandidate,
  singleKanji,
} from "@/src/lib/japanese/normalize";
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
