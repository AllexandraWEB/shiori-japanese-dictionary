"use client";

import { useState } from "react";
import { RecordingCredits } from "@/src/components/(japanese)/audio-player/recording-credits";
import { PitchAccent } from "@/src/components/japanese/pitch-accent";
import type { DictionaryEntry, KanjiSummary } from "@/src/types/dictionary";
import { SentencesTab } from "../sentences-tab";

export function WordTab({
  entry,
  characters,
  summaries,
  formIndex,
  selectForm,
  selectionStatus,
  openKanji,
  openSentences,
  sentencesEndpoint,
}: {
  entry: DictionaryEntry;
  characters: string[];
  summaries: KanjiSummary[];
  formIndex: number;
  selectForm: (index: number) => void;
  selectionStatus: string;
  openKanji: (character: string) => void;
  openSentences: () => void;
  sentencesEndpoint: string;
}) {
  const [examples, setExamples] = useState(false);
  const patterns = entry.pitchAccents.filter(
    ({ reading }) => reading === entry.reading,
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div
        className={
          characters.length
            ? "min-w-0 space-y-6"
            : "min-w-0 space-y-6 lg:col-span-2"
        }
      >
        <section>
          <h2 className="mb-3 text-2xl font-semibold">Definitions</h2>
          <ol className="divide-y divide-neutral-800 rounded-2xl border border-neutral-700 px-4 sm:px-6">
            {entry.senses.map((sense, index) => (
              <li
                key={index}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4"
              >
                <span className="text-sm text-neutral-400">{index + 1}.</span>
                <div className="wrap-anywhere space-y-1">
                  {sense.partsOfSpeech.length > 0 && (
                    <p className="text-sm text-blue-200">
                      {sense.partsOfSpeech.join(" · ")}
                    </p>
                  )}
                  <p className="font-medium">{sense.definitions.join("; ")}</p>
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
                </div>
              </li>
            ))}
          </ol>
          <details
            className="mt-3 rounded-xl border border-neutral-800 p-3"
            onToggle={(event) => setExamples(event.currentTarget.open)}
          >
            <summary className="cursor-pointer">Example sentences</summary>
            {examples && (
              <div className="mt-3">
                <SentencesTab
                  key={sentencesEndpoint}
                  endpoint={sentencesEndpoint}
                  preview
                  openAll={openSentences}
                />
              </div>
            )}
          </details>
        </section>
        {(entry.forms.length > 1 || selectionStatus) && (
          <section>
            <h2 className="mb-3 text-xl font-semibold">Alternative forms</h2>
            <div className="flex flex-wrap gap-2">
              {entry.forms.map(({ word, reading }, index) => (
                <button
                  key={`${word}:${reading}`}
                  type="button"
                  lang="ja"
                  aria-pressed={formIndex === index}
                  onClick={() => selectForm(index)}
                  className="rounded-lg border border-neutral-700 px-3 py-2 text-sm hover:border-blue-300 aria-pressed:border-blue-300 aria-pressed:bg-blue-950"
                >
                  {word}
                  {reading && reading !== word && (
                    <span className="ml-2 text-neutral-300">{reading}</span>
                  )}
                </button>
              ))}
            </div>
            {selectionStatus && (
              <p role="status" className="mt-2 text-sm text-neutral-300">
                {selectionStatus}
              </p>
            )}
          </section>
        )}
        <section>
          <h2 className="mb-2 text-xl font-semibold">Pitch accent</h2>
          {patterns.length ? (
            <PitchAccent patterns={patterns} />
          ) : (
            <p className="text-sm text-neutral-300">
              Pitch accent data is unavailable for this reading.
            </p>
          )}
        </section>
        <p className="flex flex-wrap gap-x-2 text-sm text-neutral-400">
          <a className="underline" href={entry.sourceUrl}>
            {entry.source}
          </a>
          {entry.datasets.length > 0 && (
            <span>{entry.datasets.join(", ")}</span>
          )}
          <a
            className="underline"
            href="https://www.edrdg.org/edrdg/licence.html"
          >
            Dictionary licenses
          </a>
          {entry.datasets.includes("JmdictFurigana") && (
            <a
              className="underline"
              href="https://github.com/Doublevil/JmdictFurigana"
            >
              Furigana credits
            </a>
          )}
          {entry.audioSources.some(({ type }) => type === "recording") && (
            <RecordingCredits />
          )}
        </p>
      </div>
      {characters.length > 0 && (
        <aside className="min-w-0">
          <h2 className="mb-3 text-2xl font-semibold">Kanji breakdown</h2>
          <div className="grid gap-2">
            {characters.map((character) => (
              <button
                key={character}
                type="button"
                onClick={() => openKanji(character)}
                className="flex min-w-0 items-center gap-4 rounded-xl border border-neutral-700 p-4 text-left hover:border-blue-300"
              >
                <span lang="ja" className="shrink-0 text-4xl">
                  {character}
                </span>
                <span className="wrap-anywhere text-sm text-neutral-300">
                  {summaries
                    .find((item) => item.character === character)
                    ?.meanings.slice(0, 4)
                    .join(", ") || "Open kanji details"}
                </span>
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
