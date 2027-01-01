import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { Header } from "@/src/components/(layout)/header";
import { singleKanji } from "@/src/lib/japanese/normalize";
import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { getKanji } from "@/src/services/kanji/kanji-service";

export const metadata: Metadata = { title: "Kanji preview" };

export default async function KanjiPreview({
  params,
}: {
  params: Promise<{ character: string }>;
}) {
  const { character: routeCharacter } = await params;
  const character = decodeRouteSegment(routeCharacter);
  if (!singleKanji.test(character)) notFound();

  const kanji = await getKanji(character).catch(() => undefined);

  return (
    <>
      <Header />
      <main id="main-content" className="my-8 sm:my-12">
        <PageContainer className="space-y-5">
          <h1 lang="ja" className="text-7xl font-medium">
            {character}
          </h1>
          {kanji ? (
            <dl className="grid gap-4 rounded-3xl border border-neutral-600 p-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-neutral-300">Meanings</dt>
                <dd>{kanji.meanings.join(", ") || "Unavailable"}</dd>
              </div>
              <div>
                <dt className="text-neutral-300">Kun’yomi</dt>
                <dd lang="ja">{kanji.kunReadings.join("、") || "—"}</dd>
              </div>
              <div>
                <dt className="text-neutral-300">On’yomi</dt>
                <dd lang="ja">{kanji.onReadings.join("、") || "—"}</dd>
              </div>
              <div>
                <dt className="text-neutral-300">Stroke count</dt>
                <dd>{kanji.strokeCount}</dd>
              </div>
            </dl>
          ) : (
            <p role="status">
              {kanji === null
                ? "No kanji summary was found."
                : "Kanji information is temporarily unavailable."}
            </p>
          )}
          <Link
            href={`/dictionary?${new URLSearchParams({ q: character })}`}
            prefetch={false}
            className="inline-flex min-h-10 items-center rounded-sm underline underline-offset-4"
          >
            Search words containing this kanji
          </Link>
          {kanji && (
            <p className="text-sm text-neutral-300">
              KANJIDIC2 via{" "}
              <a href="https://kanjiapi.dev/" className="underline">
                KanjiAPI
              </a>{" "}
              ·{" "}
              <a
                href="https://www.edrdg.org/edrdg/licence.html"
                className="underline"
              >
                Data license and credits
              </a>
            </p>
          )}
        </PageContainer>
      </main>
    </>
  );
}
