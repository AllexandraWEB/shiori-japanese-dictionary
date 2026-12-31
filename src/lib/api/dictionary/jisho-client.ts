import "server-only";
import { fetchProvider } from "../http-client";
import type { DictionaryAdapter } from "./dictionary-adapter";
import { jishoResponseSchema } from "@/src/schemas/dictionary";
import { mapJishoEntry } from "@/src/services/dictionary/dictionary-mapper";

export const jishoAdapter: DictionaryAdapter = {
  async search(query, page) {
    const url = new URL("https://jisho.org/api/v1/search/words");
    url.searchParams.set("keyword", query);
    if (page > 1) url.searchParams.set("page", String(page));

    const { data } = await fetchProvider(url, jishoResponseSchema, {
      revalidate: 300,
    });
    const normalized = await Promise.all(
      data.map((item) => mapJishoEntry(item, query)),
    );
    const entries = new Map(
      normalized.flatMap((entry) =>
        entry ? [[entry.id, entry] as const] : [],
      ),
    );
    return { entries: [...entries.values()], hasNextPage: data.length >= 20 };
  },
};
