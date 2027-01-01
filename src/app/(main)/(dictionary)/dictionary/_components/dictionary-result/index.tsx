import Link from "next/link";
import type { ReactNode } from "react";
import { AudioPlayer } from "@/src/components/(japanese)/audio-player";
import { Furigana } from "@/src/components/(japanese)/furigana";
import { cn } from "@/src/lib/utils";
import type { DictionaryEntry } from "@/src/types/dictionary";
import { ExampleSentences } from "./example-sentences";
import { ResultActions } from "./result-actions";

export function DictionaryResult({
  entry,
  wordUrl,
  sentencesUrl,
  kanji,
  showSentences = false,
}: {
  entry: DictionaryEntry;
  wordUrl?: string;
  sentencesUrl?: string;
  kanji?: ReactNode;
  showSentences?: boolean;
}) {
  const { word, reading, furigana, senses } = entry;

  return (
    <article
      className={cn(
        "relative grid min-w-0 gap-4 rounded-[clamp(1.25rem,2.1vw,2rem)] border border-neutral-500 bg-black p-[clamp(1rem,2.1vw,2rem)]",
        kanji && "lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]",
      )}
    >
      <div className="min-w-0 space-y-3">
        <div
          className={cn(
            "flex flex-wrap items-end gap-x-5 gap-y-2",
            wordUrl && "pr-20",
            kanji && "lg:pr-0",
          )}
        >
          <h2 className="wrap-anywhere text-[clamp(2rem,4vw,3.55rem)] leading-[1.05] font-medium">
            {wordUrl ? (
              <Link
                href={wordUrl}
                prefetch={false}
                className="rounded-sm underline-offset-4 hover:underline"
              >
                <Furigana segments={furigana} />
              </Link>
            ) : (
              <Furigana segments={furigana} />
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
            {entry.isCommon && (
              <span className="rounded-full border border-blue-400/55 bg-blue-950 px-3 py-1 text-xs text-blue-200 sm:text-sm">
                Common
              </span>
            )}
            {entry.jlptLevels.map((level) => (
              <span
                key={level}
                aria-label={`Estimated JLPT N${level}`}
                title="Estimated JLPT level"
                className="rounded-full border border-indigo-400/55 bg-indigo-950 px-3 py-1 text-xs text-indigo-200 sm:text-sm"
              >
                N{level}
              </span>
            ))}
            {entry.audioSources.map((source) => (
              <AudioPlayer
                key={source.provider}
                text={reading || word}
                source={source}
              />
            ))}
          </div>
        </div>

        {(entry.alternativeReadings.length > 0 ||
          entry.alternativeSpellings.length > 0) && (
          <p className="wrap-anywhere text-sm text-neutral-300">
            {entry.alternativeReadings.length > 0 && (
              <>
                Also read{" "}
                <span lang="ja">{entry.alternativeReadings.join("、")}</span>
              </>
            )}
            {entry.alternativeReadings.length > 0 &&
              entry.alternativeSpellings.length > 0 &&
              " · "}
            {entry.alternativeSpellings.length > 0 && (
              <>
                Also written{" "}
                <span lang="ja">{entry.alternativeSpellings.join("、")}</span>
              </>
            )}
          </p>
        )}

        <ol className="space-y-2">
          {senses.map((sense, index) => (
            <li key={index} className="wrap-anywhere leading-snug">
              {sense.partsOfSpeech.length > 0 && (
                <p className="text-sm text-neutral-300">
                  {sense.partsOfSpeech.join(" · ")}
                </p>
              )}
              <p className="font-semibold">
                {index + 1}. {sense.definitions.join("; ")}
              </p>
              {sense.tags.length > 0 && (
                <p className="text-sm text-neutral-300">
                  {sense.tags.join(" · ")}
                </p>
              )}
              {sense.restrictions.length > 0 && (
                <p className="text-sm text-neutral-300">
                  Applies to{" "}
                  <span lang="ja">{sense.restrictions.join("、")}</span>
                </p>
              )}
              {sense.notes.length > 0 && (
                <p className="text-sm text-neutral-300">
                  {sense.notes.join(" · ")}
                </p>
              )}
            </li>
          ))}
        </ol>
        <ExampleSentences
          key={`${entry.id}:${word}:${showSentences}`}
          word={word}
          initiallyOpen={showSentences}
        />
      </div>
      {(kanji || (wordUrl && sentencesUrl)) && (
        <div
          className={cn(
            "flex min-w-0 flex-col justify-between gap-2",
            kanji &&
              "border-t border-neutral-700 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5",
            !kanji && "items-end",
          )}
        >
          {wordUrl && sentencesUrl && (
            <ResultActions
              word={word}
              reading={reading}
              definitions={senses
                .map(({ definitions }) => definitions.join("; "))
                .join("\n")}
              wordUrl={wordUrl}
              sentencesUrl={sentencesUrl}
            />
          )}
          {kanji && (
            <div className="order-first flex grow flex-wrap items-center gap-x-3 gap-y-4 lg:order-0 lg:justify-center lg:py-2">
              {kanji}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
