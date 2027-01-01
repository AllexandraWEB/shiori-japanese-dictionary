import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { kanjiCharacters } from "@/src/lib/japanese/normalize";
import { getDictionaryEntry } from "@/src/services/dictionary/dictionary-service";
import { enrichKanji } from "@/src/services/kanji/kanji-service";
import { SearchHeader } from "../_components/search-header";
import {
  dictionaryHref,
  parseSearchParams,
  searchParam,
  type RawSearchParams,
} from "../_utils/search-params";
import { WordTabs } from "./_components/word-tabs";

export const metadata: Metadata = { title: "Word details" };

export default async function WordDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const [{ id }, raw] = await Promise.all([params, searchParams]);
  const options = parseSearchParams({ ...raw, tab: raw.resultsTab });
  const word = searchParam(raw.word);
  const entry = await getDictionaryEntry(id, options.query, options.page, word);
  if (!entry) notFound();

  const search = { ...options, query: options.query || entry.word };
  const summaries = await enrichKanji([
    ...new Set(entry.forms.flatMap((form) => kanjiCharacters(form.word))),
  ]);
  const context = new URLSearchParams({
    q: search.query,
    page: String(options.page),
    word: word || entry.word,
  });

  return (
    <>
      <SearchHeader query={search.query} />
      <main id="main-content" className="my-7 sm:my-10">
        <PageContainer className="space-y-5">
          <Link
            href={dictionaryHref(search)}
            prefetch={false}
            className="inline-flex min-h-9 items-center text-sm text-neutral-300 underline underline-offset-4"
          >
            Back to search results
          </Link>
          <WordTabs
            key={entry.id}
            initial={entry}
            summaries={[...summaries.values()]}
            context={context.toString()}
          />
        </PageContainer>
      </main>
    </>
  );
}
