"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { useReferenceData } from "@/src/hooks/use-reference-data";
import { singleKanji } from "@/src/lib/japanese/normalize";
import type { KanjiStrokes } from "@/src/lib/japanese/strokes/types";
import type { KanjiReference } from "@/src/services/kanji/kanji-reference-service";
import type { KanjiSummary } from "@/src/types/dictionary";
import { KanjiStrokePlayer } from "../kanji-stroke-player";
import { KanjiVideoPlayer } from "../kanji-video-player";
import { KanjiCompounds } from "./kanji-compounds";

const PracticeModal = dynamic(() => import("../kanji-practice-modal"), {
  ssr: false,
});

type Detail = {
  metadata: KanjiSummary | null;
  strokes: KanjiStrokes | null;
  videoEnabled: boolean;
  radical?: KanjiReference["radical"];
  internationalReadings?: KanjiReference["readings"];
};

export function KanjiDetailCard({ character }: { character: string }) {
  const [practice, setPractice] = useState(false);
  const [video, setVideo] = useState(false);
  const endpoint = `/api/kanji/${encodeURIComponent(character)}`;
  const { data, error, retry } = useReferenceData<Detail>(endpoint);
  const metadata = data?.metadata;
  const strokes = data?.strokes;
  const radical = data?.radical;
  const publishedRadical = radical?.symbol;
  const radicalSymbol =
    publishedRadical && !/\p{Co}/u.test(publishedRadical)
      ? publishedRadical
      : strokes?.radical;
  const triggerId = `practice-${character}`;

  const details = (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center gap-5">
        <h2 lang="ja" className="text-6xl font-medium">
          {character}
        </h2>
        <div className="min-w-0">
          {metadata?.meanings.length ? (
            <p className="text-xl">{metadata.meanings.join(", ")}</p>
          ) : null}
          <p className="text-sm text-neutral-300">
            {[
              (strokes?.paths.length ?? metadata?.strokeCount) &&
                `${strokes?.paths.length ?? metadata?.strokeCount} strokes`,
              metadata?.grade &&
                metadata.grade <= 6 &&
                `Grade ${metadata.grade}`,
              metadata?.grade && metadata.grade <= 8 && "Jōyō",
              metadata?.grade &&
                metadata.grade >= 9 &&
                metadata.grade <= 10 &&
                "Jinmeiyō",
              metadata?.jlptLevel && `Former JLPT level ${metadata.jlptLevel}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {metadata?.frequencyRank && (
            <p className="text-sm text-neutral-300">
              Mainichi Shimbun frequency rank {metadata.frequencyRank}
            </p>
          )}
        </div>
      </div>
      {!data && (
        <p role="status" className="text-sm text-neutral-300">
          {error ?? "Loading kanji reference…"}{" "}
          {error && (
            <button className="underline" onClick={retry}>
              Retry
            </button>
          )}
        </p>
      )}
      {data && !metadata && (
        <p className="text-sm text-neutral-300">
          Kanji metadata is unavailable.
        </p>
      )}
      {(
        [
          ["Kun’yomi", metadata?.kunReadings],
          ["On’yomi", metadata?.onReadings],
          ["Nanori", metadata?.nameReadings],
        ] as const
      ).map(([label, readings]) =>
        readings?.length ? (
          <div key={label}>
            <h3 className="mb-1 text-sm text-neutral-300">{label}</h3>
            <div className="flex flex-wrap gap-2">
              {readings.map((reading) => (
                <Link
                  key={reading}
                  lang="ja"
                  prefetch={false}
                  href={`/dictionary?${new URLSearchParams({ q: reading.replace(/[.-]/g, "") })}`}
                  className="rounded-full border border-neutral-700 px-3 py-1 text-sm hover:border-blue-300"
                >
                  {reading}
                </Link>
              ))}
            </div>
          </div>
        ) : null,
      )}
      {(radicalSymbol || radical) && (
        <div>
          <h3 className="text-sm text-neutral-300">Radical</h3>
          {radicalSymbol ? (
            <ComponentLink value={radicalSymbol} />
          ) : (
            <span lang="ja">{radical?.name}</span>
          )}
          {radical && (
            <span className="ml-2 text-sm text-neutral-300">
              {radical.meaning} · {radical.strokes}{" "}
              {radical.strokes === 1 ? "stroke" : "strokes"} ·{" "}
              <a className="underline" href="https://kanjialive.com/">
                Kanji Alive
              </a>
            </span>
          )}
        </div>
      )}
      {strokes?.components.some((value) => value !== radicalSymbol) && (
        <div>
          <h3 className="text-sm text-neutral-300">Components</h3>
          <div className="flex flex-wrap gap-3">
            {strokes.components
              .filter((value) => value !== radicalSymbol)
              .map((value) => (
                <ComponentLink key={value} value={value} />
              ))}
          </div>
        </div>
      )}
      {data?.internationalReadings && (
        <div>
          <h3 className="text-sm text-neutral-300">International readings</h3>
          <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {Object.entries(data.internationalReadings).map(
              ([language, reading]) => (
                <div key={language}>
                  <dt className="text-neutral-400">{language}</dt>
                  <dd
                    lang={
                      { Mandarin: "zh-Latn", Korean: "ko", Vietnamese: "vi" }[
                        language
                      ]
                    }
                  >
                    {reading}
                  </dd>
                </div>
              ),
            )}
          </dl>
          <a
            className="text-xs text-neutral-400 underline"
            href="https://www.unicode.org/reports/tr38/"
          >
            Unicode Unihan
          </a>
        </div>
      )}
      <KanjiCompounds character={character} />
      {metadata && (
        <p className="text-xs text-neutral-400">
          <a href="https://kanjiapi.dev/" className="underline">
            KanjiAPI
          </a>{" "}
          ·{" "}
          <a
            href="https://www.edrdg.org/edrdg/licence.html"
            className="underline"
          >
            KANJIDIC2
          </a>
        </p>
      )}
    </div>
  );

  return (
    <article
      id={`kanji-${character}`}
      className="scroll-mt-32 rounded-2xl border border-neutral-700 p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {data?.videoEnabled && (
          <>
            <Button
              size="sm"
              variant="outline"
              aria-pressed={!video}
              onClick={() => setVideo(false)}
            >
              Stroke order
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-pressed={video}
              onClick={() => setVideo(true)}
            >
              Video
            </Button>
          </>
        )}
      </div>
      {strokes && !video ? (
        <KanjiStrokePlayer
          character={character}
          strokes={strokes}
          alongside={details}
          below={
            <div className="flex justify-center">
              <Button
                id={triggerId}
                variant="outline"
                onClick={() => setPractice(true)}
              >
                Practice writing
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {details}
          {video ? (
            <KanjiVideoPlayer character={character} />
          ) : (
            data && (
              <p className="text-sm text-neutral-300">
                Stroke paths and writing practice are unavailable for this
                character.
              </p>
            )
          )}
        </div>
      )}
      {data && !data.videoEnabled && (
        <p className="mt-3 text-xs text-neutral-400">
          No Kanji Alive demonstration is available.
        </p>
      )}
      {practice && strokes && (
        <PracticeModal
          character={character}
          strokes={strokes}
          close={() => {
            setPractice(false);
            requestAnimationFrame(() =>
              document.getElementById(triggerId)?.focus(),
            );
          }}
        />
      )}
    </article>
  );
}

function ComponentLink({ value }: { value: string }) {
  return singleKanji.test(value) ? (
    <Link
      lang="ja"
      prefetch={false}
      className="text-lg underline"
      href={`/kanji/${encodeURIComponent(value)}`}
    >
      {value}
    </Link>
  ) : (
    <span lang="ja" className="text-lg">
      {value}
    </span>
  );
}
