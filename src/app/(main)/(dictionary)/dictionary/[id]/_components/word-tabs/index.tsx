"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useReferenceData } from "@/src/hooks/use-reference-data";
import { kanjiCharacters } from "@/src/lib/japanese/normalize";
import type { DictionaryEntry, KanjiSummary } from "@/src/types/dictionary";
import { KanjiTab } from "../kanji-tab";
import { SentencesTab } from "../sentences-tab";
import { WordHeader } from "../word-header";
import { WordTab } from "../word-tab";

type Reading = Pick<
  DictionaryEntry,
  "word" | "reading" | "furigana" | "audioSources"
>;

export function WordTabs({
  initial,
  summaries,
  context,
}: {
  initial: DictionaryEntry;
  summaries: KanjiSummary[];
  context: string;
}) {
  const params = useSearchParams();
  const rawTab = params.get("tab");
  const tab = rawTab === "kanji" || rawTab === "sentences" ? rawTab : "word";
  const [picked, setPicked] = useState(
    initial.forms.findIndex(
      ({ word, reading }) =>
        word === initial.word && reading === initial.reading,
    ),
  );
  const form = initial.forms[picked];
  const changed =
    form && (form.word !== initial.word || form.reading !== initial.reading);
  const api = `/api/dictionary/${encodeURIComponent(initial.id)}`;
  const formParams = new URLSearchParams(context);
  if (form) {
    formParams.set("form", form.word);
    formParams.set("reading", form.reading);
  }
  const selection = useReferenceData<Reading>(
    changed ? `${api}?${formParams}` : null,
  );
  const entry = selection.data ? { ...initial, ...selection.data } : initial;
  const characters = kanjiCharacters(entry.word);
  const sentenceParams = new URLSearchParams(context);
  sentenceParams.set("form", entry.word);
  const sentenceEndpoint = `${api}/sentences?${sentenceParams}`;
  const focus = params.get("kanji");

  useEffect(() => {
    if (tab === "kanji" && focus)
      document
        .getElementById(`kanji-${focus}`)
        ?.scrollIntoView({ block: "start" });
  }, [tab, focus]);

  function navigate(next: string, character?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    if (character) url.searchParams.set("kanji", character);
    else url.searchParams.delete("kanji");
    if (url.href !== window.location.href)
      window.history.pushState(null, "", url);
  }

  return (
    <>
      <WordHeader entry={entry} />
      <Tabs.Root
        value={tab}
        onValueChange={(value, details) => {
          if (details.reason === "none" && typeof value === "string")
            navigate(value);
        }}
      >
        <Tabs.List
          aria-label="Dictionary entry sections"
          className="flex flex-wrap gap-x-4 border-b border-neutral-800 sm:gap-x-8"
        >
          {(
            [
              ["word", "Word"],
              ["kanji", `Kanji (${characters.length})`],
              ["sentences", "Sentences"],
            ] as const
          ).map(([id, label]) => (
            <Tabs.Tab
              key={id}
              value={id}
              className="-mb-px border-b-2 border-transparent px-1 py-3 text-neutral-300 hover:text-white data-active:border-blue-300 data-active:text-white"
            >
              {label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <Tabs.Panel value="word" className="pt-6">
          {tab === "word" && (
            <WordTab
              entry={entry}
              characters={characters}
              summaries={summaries}
              formIndex={picked}
              selectForm={(index) => {
                if (index === picked && selection.error) selection.retry();
                setPicked(index);
              }}
              selectionStatus={
                selection.error ??
                (changed && !selection.data ? "Loading selected reading…" : "")
              }
              openKanji={(character) => navigate("kanji", character)}
              openSentences={() => navigate("sentences")}
              sentencesEndpoint={sentenceEndpoint}
            />
          )}
        </Tabs.Panel>
        <Tabs.Panel value="kanji" className="pt-6">
          {tab === "kanji" && <KanjiTab characters={characters} />}
        </Tabs.Panel>
        <Tabs.Panel value="sentences" className="pt-6">
          {tab === "sentences" && (
            <SentencesTab key={sentenceEndpoint} endpoint={sentenceEndpoint} />
          )}
        </Tabs.Panel>
      </Tabs.Root>
    </>
  );
}
