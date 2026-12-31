import { normalizeQuery } from "@/src/lib/japanese/query";
import type { DictionaryEntry } from "@/src/types/dictionary";

export const resultTabs = [
  ["all", "All"],
  ["words", "Words"],
  ["kanji", "Kanji"],
  ["phrases", "Phrases"],
] as const;

export type ResultTab = (typeof resultTabs)[number][0];
export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface SearchOptions {
  query: string;
  page: number;
  tab: ResultTab;
  common: boolean;
  jlpt: number | null;
  partOfSpeech: string;
}

export function searchParam(value: RawSearchParams[string]) {
  return typeof value === "string" ? value : (value?.[0] ?? "");
}

export function parseSearchParams(params: RawSearchParams): SearchOptions {
  const page = Number(searchParam(params.page));
  const tab = searchParam(params.tab);
  const jlpt = Number(searchParam(params.jlpt));
  return {
    query: normalizeQuery(searchParam(params.q)),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    tab: resultTabs.find(([key]) => key === tab)?.[0] ?? "all",
    common: searchParam(params.common) === "1",
    jlpt: Number.isInteger(jlpt) && jlpt >= 1 && jlpt <= 5 ? jlpt : null,
    partOfSpeech: searchParam(params.pos).trim().slice(0, 100),
  };
}

export function dictionaryHref(options: SearchOptions) {
  const params = new URLSearchParams({ q: options.query });
  if (options.page > 1) params.set("page", String(options.page));
  if (options.tab !== "all") params.set("tab", options.tab);
  if (options.common) params.set("common", "1");
  if (options.jlpt) params.set("jlpt", String(options.jlpt));
  if (options.partOfSpeech) params.set("pos", options.partOfSpeech);
  return `/dictionary?${params}`;
}

export function wordHref(
  entry: DictionaryEntry,
  options: SearchOptions,
  sentences = false,
) {
  const params = new URLSearchParams(dictionaryHref(options).split("?")[1]);
  params.set("word", entry.word);
  if (options.tab !== "all") params.set("resultsTab", options.tab);
  params.delete("tab");
  if (sentences) params.set("tab", "sentences");
  return `/dictionary/${encodeURIComponent(entry.id)}?${params}`;
}

export function matchesWordFilters(
  entry: DictionaryEntry,
  options: SearchOptions,
) {
  return (
    (!options.common || entry.isCommon === true) &&
    (!options.jlpt || entry.jlptLevels.includes(options.jlpt)) &&
    (!options.partOfSpeech ||
      entry.senses.some(({ partsOfSpeech }) =>
        partsOfSpeech.includes(options.partOfSpeech),
      ))
  );
}
