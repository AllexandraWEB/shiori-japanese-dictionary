import type { DictionaryEntry } from "@/src/types/dictionary";

export interface DictionaryAdapter {
  search(
    query: string,
    page: number,
  ): Promise<{
    entries: DictionaryEntry[];
    hasNextPage: boolean;
  }>;
}
