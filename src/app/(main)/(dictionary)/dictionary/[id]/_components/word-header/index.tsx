import { AudioPlayer } from "@/src/components/(japanese)/audio-player";
import { Furigana } from "@/src/components/(japanese)/furigana";
import type { DictionaryEntry } from "@/src/types/dictionary";
import { wordSummary } from "../../_utils/word-summary";
import { WordActions } from "./word-actions";

export function WordHeader({ entry }: { entry: DictionaryEntry }) {
  return (
    <header className="space-y-4 rounded-2xl border border-neutral-700 p-4 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="wrap-anywhere text-[clamp(2.75rem,7vw,5.25rem)] leading-[1.1] font-medium">
            <Furigana segments={entry.furigana} />
          </h1>
          {entry.reading && (
            <p lang="ja" className="mt-1 text-lg text-neutral-300">
              {entry.reading}
            </p>
          )}
        </div>
        <WordActions entry={entry} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {entry.isCommon && (
          <span className="rounded-full border border-blue-400/55 bg-blue-950 px-3 py-1 text-sm text-blue-200">
            Common
          </span>
        )}
        {entry.jlptLevels.map((level) => (
          <span
            key={level}
            className="rounded-full border border-indigo-400/55 bg-indigo-950 px-3 py-1 text-sm text-indigo-200"
          >
            Est. JLPT N{level}
          </span>
        ))}
        {entry.audioSources.map((source) => (
          <AudioPlayer
            key={`${entry.word}-${entry.reading}-${source.provider}`}
            source={source}
            showUnavailable={
              !entry.audioSources.some(({ type }) => type === "recording")
            }
            text={entry.reading || entry.word}
          />
        ))}
      </div>
      {wordSummary(entry) && (
        <p className="max-w-prose text-neutral-300">{wordSummary(entry)}</p>
      )}
    </header>
  );
}
