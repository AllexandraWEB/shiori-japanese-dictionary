import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { RecordingCredits } from "@/src/components/(japanese)/audio-player/recording-credits";
import { KanjiCard } from "@/src/components/(kanji)/kanji-card";
import { ProviderError } from "@/src/lib/api/http-client";
import { kanjiCharacters } from "@/src/lib/japanese/normalize";
import {
  listCharacters,
  searchDictionary,
} from "@/src/services/dictionary/dictionary-service";
import { enrichKanji } from "@/src/services/kanji/kanji-service";
import type { KanjiSummary } from "@/src/types/dictionary";
import {
  dictionaryHref,
  matchesWordFilters,
  wordHref,
  type SearchOptions,
} from "../../_utils/search-params";
import { ResultsToolbar } from "../results-toolbar";
import { DictionaryResult } from "../dictionary-result";

async function KanjiCards({
  characters,
  data,
}: {
  characters: string[];
  data: Promise<Map<string, KanjiSummary>>;
}) {
  const summaries = await data;
  return characters.map((character) => {
    const kanji = summaries.get(character);
    return kanji && <KanjiCard key={character} kanji={kanji} />;
  });
}

function KanjiSkeleton({ characters }: { characters: string[] }) {
  return (
    <>
      <span className="sr-only" role="status">
        Loading kanji meanings…
      </span>
      {characters.map((character) => (
        <span
          key={character}
          aria-hidden="true"
          lang="ja"
          className="grid size-[4.25rem] place-items-center rounded-[1.05rem] border border-neutral-600 text-4xl sm:size-20 sm:text-5xl"
        >
          {character}
        </span>
      ))}
    </>
  );
}

export async function DictionaryResults({
  options,
}: {
  options: SearchOptions;
}) {
  let result: Awaited<ReturnType<typeof searchDictionary>>;
  let searchUnavailable = false;
  try {
    result = await searchDictionary(options.query, options.page);
  } catch (error) {
    const rateLimited = error instanceof ProviderError && error.status === 429;
    result = { entries: [], hasNextPage: false };
    const direct = listCharacters(options.query, []);
    if (!direct.length) {
      return (
        <div
          role="alert"
          className="my-8 rounded-3xl border border-neutral-600 p-6 text-center"
        >
          <p>
            {rateLimited
              ? "Jisho is receiving too many requests. Try again shortly."
              : "Dictionary results are temporarily unavailable."}
          </p>
          <a
            href={dictionaryHref(options)}
            className="mt-3 inline-block rounded-sm underline underline-offset-4"
          >
            Retry search
          </a>
        </div>
      );
    }
    searchUnavailable = true;
  }

  const filtered = result.entries.filter((entry) =>
    matchesWordFilters(entry, options),
  );
  const words = filtered.filter(({ category }) => category === "words").length;
  const phrases = filtered.length - words;
  const characters = listCharacters(options.query, filtered);
  const counts = {
    all: filtered.length + characters.length,
    words,
    phrases,
    kanji: characters.length,
  };
  const displayEntries = filtered.filter(
    ({ category }) => options.tab === "all" || options.tab === category,
  );
  const showKanji =
    characters.length > 0 && (options.tab === "all" || options.tab === "kanji");
  const visibleCharacters = showKanji
    ? characters
    : displayEntries.flatMap(({ word }) => kanjiCharacters(word));
  const kanjiData = enrichKanji(visibleCharacters);
  const partsOfSpeech = [
    ...new Set([
      ...result.entries.flatMap(({ senses }) =>
        senses.flatMap(({ partsOfSpeech }) => partsOfSpeech),
      ),
      ...(options.partOfSpeech ? [options.partOfSpeech] : []),
    ]),
  ].sort();
  const linkStyle =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-neutral-600 px-4 transition-colors hover:bg-neutral-900";

  return (
    <div className="space-y-4">
      <p className="text-center text-base text-neutral-200 sm:text-xl">
        {words} {words === 1 ? "word" : "words"}
        {phrases > 0 && ` · ${phrases} ${phrases === 1 ? "phrase" : "phrases"}`}
        {" on page "}
        {options.page}
      </p>
      {searchUnavailable && (
        <p role="status" className="text-center text-neutral-300">
          Word results are temporarily unavailable.{" "}
          <a href={dictionaryHref(options)} className="underline">
            Retry search
          </a>
        </p>
      )}
      <ResultsToolbar
        options={options}
        counts={counts}
        partsOfSpeech={partsOfSpeech}
      />
      {displayEntries.map((entry) => {
        const constituents = kanjiCharacters(entry.word);
        return (
          <DictionaryResult
            key={entry.id}
            entry={entry}
            wordUrl={wordHref(entry, options)}
            sentencesUrl={wordHref(entry, options, true)}
            kanji={
              constituents.length > 0 && (
                <Suspense
                  fallback={<KanjiSkeleton characters={constituents} />}
                >
                  <KanjiCards characters={constituents} data={kanjiData} />
                </Suspense>
              )
            }
          />
        );
      })}
      {showKanji && (
        <section className="rounded-3xl border border-neutral-600 p-[clamp(1rem,2.1vw,2rem)]">
          <h2 className="mb-4 text-xl font-medium">Kanji</h2>
          <div className="flex flex-wrap gap-x-3 gap-y-4">
            <Suspense fallback={<KanjiSkeleton characters={characters} />}>
              <KanjiCards characters={characters} data={kanjiData} />
            </Suspense>
          </div>
        </section>
      )}
      {!displayEntries.length && !showKanji && (
        <p className="rounded-3xl border border-neutral-700 p-6 text-center text-neutral-300">
          {result.entries.length
            ? "No results match this category or filter on this page."
            : "No dictionary results on this page. Try another spelling or search term."}
        </p>
      )}
      {(options.page > 1 || result.hasNextPage) && (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-3 pt-2"
        >
          {options.page > 1 && (
            <Link
              prefetch={false}
              href={dictionaryHref({ ...options, page: options.page - 1 })}
              className={linkStyle}
            >
              <ArrowLeft aria-hidden="true" size={16} /> Previous
            </Link>
          )}
          {result.hasNextPage && options.page < Number.MAX_SAFE_INTEGER && (
            <Link
              prefetch={false}
              href={dictionaryHref({ ...options, page: options.page + 1 })}
              className={`${linkStyle} ml-auto`}
            >
              Next <ArrowRight aria-hidden="true" size={16} />
            </Link>
          )}
        </nav>
      )}
      <p className="pt-2 text-sm text-neutral-400">
        Counts and filters cover this result page. Word data via{" "}
        <a
          href="https://jisho.org/about"
          className="underline underline-offset-2"
        >
          Jisho
        </a>
        , kanji via{" "}
        <a
          href="https://kanjiapi.dev/"
          className="underline underline-offset-2"
        >
          KanjiAPI
        </a>
        .{" "}
        <a
          href="https://www.edrdg.org/edrdg/licence.html"
          className="underline underline-offset-2"
        >
          Dictionary data licenses and credits
        </a>
        .{" "}
        <a
          href="https://github.com/Doublevil/JmdictFurigana"
          className="underline underline-offset-2"
        >
          Word furigana by JmdictFurigana
        </a>
        .{" "}
        {displayEntries.some(({ audioSources }) =>
          audioSources.some(({ type }) => type === "recording"),
        ) && <RecordingCredits />}
      </p>
    </div>
  );
}
