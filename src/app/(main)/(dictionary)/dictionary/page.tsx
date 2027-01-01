import type { Metadata } from "next";
import { Suspense } from "react";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import { SearchHeader } from "./_components/search-header";
import { DictionaryResults } from "./_components/dictionary-results";
import { ResultsSkeleton } from "./_components/results-skeleton";
import {
  parseSearchParams,
  type RawSearchParams,
} from "./_utils/search-params";

export const metadata: Metadata = { title: "Dictionary" };

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const options = parseSearchParams(await searchParams);
  const { query } = options;
  const tooLong = query.length > QUERY_MAX_LENGTH;

  return (
    <>
      <SearchHeader query={query.slice(0, QUERY_MAX_LENGTH)} />
      <main id="main-content" className="mt-5 mb-12 sm:mt-4 sm:mb-14">
        <PageContainer>
          <h1 className="mb-3 text-center wrap-anywhere text-[clamp(2.5rem,5.2vw,5.4rem)] leading-[1.05] font-semibold">
            {query && !tooLong ? (
              <>
                Results for <bdi>{query}</bdi>
              </>
            ) : (
              "Japanese Dictionary"
            )}
          </h1>
          {tooLong ? (
            <p className="text-center text-neutral-300">
              Use {QUERY_MAX_LENGTH} characters or fewer.
            </p>
          ) : query ? (
            <Suspense
              key={JSON.stringify(options)}
              fallback={<ResultsSkeleton />}
            >
              <DictionaryResults options={options} />
            </Suspense>
          ) : (
            <p className="mx-auto my-6 text-center text-neutral-300">
              Search a Japanese word, kana reading, romaji, or English meaning.
            </p>
          )}
        </PageContainer>
      </main>
    </>
  );
}
