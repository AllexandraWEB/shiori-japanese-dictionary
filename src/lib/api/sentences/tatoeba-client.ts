import "server-only";
import { fetchProvider } from "../http-client";
import { tatoebaResponseSchema } from "@/src/schemas/sentence";

export function fetchExamples(word: string, signal?: AbortSignal) {
  const url = new URL("https://api.tatoeba.org/v1/sentences");
  url.search = new URLSearchParams({
    q: word,
    lang: "jpn",
    sort: "relevance",
    showtrans: "matching",
    "trans:lang": "eng",
    limit: "10",
    include: "transcriptions",
  }).toString();

  return fetchProvider(url, tatoebaResponseSchema, {
    signal,
    revalidate: 3600,
  });
}
