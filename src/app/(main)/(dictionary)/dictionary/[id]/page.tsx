import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { RecordingCredits } from "@/src/components/(japanese)/audio-player/recording-credits";
import { KanjiCard } from "@/src/components/(kanji)/kanji-card";
import { decodeRouteSegment, QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import {
  enrichEntry,
  searchDictionary,
} from "@/src/services/dictionary/dictionary-service";
import { DictionaryResult } from "../_components/dictionary-result";
import { SearchHeader } from "../_components/search-header";
import {
  dictionaryHref,
  parseSearchParams,
  searchParam,
  type RawSearchParams,
} from "../_utils/search-params";

export const metadata: Metadata = { title: "Word preview" };

export default async function WordPreview({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const [{ id: routeId }, raw] = await Promise.all([params, searchParams]);
  const id = decodeRouteSegment(routeId);
  if (!id.startsWith("jisho:") || id.length > 150) notFound();

  const options = parseSearchParams({ ...raw, tab: raw.resultsTab });
  const headword =
    searchParam(raw.word) || id.slice("jisho:".length).replace(/-\d+$/, "");
  if (
    !headword ||
    headword.length > QUERY_MAX_LENGTH ||
    options.query.length > QUERY_MAX_LENGTH
  )
    notFound();
  const search = options.query
    ? options
    : { ...options, query: headword, page: 1 };

  let entry;
  let unavailable = false;
  try {
    const result = await searchDictionary(search.query, search.page);
    entry = result.entries.find((candidate) => candidate.id === id);
    if (!entry && (headword !== search.query || search.page > 1)) {
      const byHeadword = await searchDictionary(headword, 1);
      entry = byHeadword.entries.find((candidate) => candidate.id === id);
    }
  } catch {
    unavailable = true;
  }
  if (!entry && !unavailable) notFound();

  const enriched = entry && (await enrichEntry(entry));

  return (
    <>
      <SearchHeader query={search.query} />
      <main id="main-content" className="my-8 sm:my-12">
        <PageContainer className="space-y-5">
          <Link
            href={dictionaryHref(search)}
            prefetch={false}
            className="inline-flex min-h-9 items-center rounded-sm text-sm underline underline-offset-4"
          >
            Back to search results
          </Link>
          <h1 className="text-3xl font-semibold">Dictionary entry</h1>
          {enriched ? (
            <>
              <DictionaryResult
                entry={enriched}
                showSentences={searchParam(raw.tab) === "sentences"}
                kanji={
                  enriched.kanji.length
                    ? enriched.kanji.map((kanji) => (
                        <KanjiCard key={kanji.character} kanji={kanji} />
                      ))
                    : undefined
                }
              />
              <p className="text-sm text-neutral-300">
                Source{" "}
                <a href={enriched.sourceUrl} className="underline">
                  {enriched.source}
                </a>
                {enriched.datasets.length > 0 &&
                  ` · ${enriched.datasets.join(", ")}`}
                {" · "}
                <a
                  href="https://www.edrdg.org/edrdg/licence.html"
                  className="underline"
                >
                  Dictionary data licenses and credits
                </a>{" "}
                {enriched.datasets.includes("JmdictFurigana") && (
                  <a
                    href="https://github.com/Doublevil/JmdictFurigana"
                    className="underline"
                  >
                    JmdictFurigana
                  </a>
                )}{" "}
                {enriched.audioSources.some(
                  ({ type }) => type === "recording",
                ) && <RecordingCredits />}
              </p>
            </>
          ) : (
            <p role="alert">
              This entry is temporarily unavailable.{" "}
              <a href="" className="underline">
                Retry
              </a>
            </p>
          )}
        </PageContainer>
      </main>
    </>
  );
}
