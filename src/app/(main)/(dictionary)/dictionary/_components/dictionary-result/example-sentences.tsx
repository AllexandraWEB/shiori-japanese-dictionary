"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Furigana } from "@/src/components/(japanese)/furigana";
import type { ExampleSentence } from "@/src/types/dictionary";

type ExampleState =
  | { status: "loading" | "idle" }
  | { status: "success"; sentences: ExampleSentence[] }
  | { status: "error"; message: string };

export function ExampleSentences({
  word,
  initiallyOpen = false,
}: {
  word: string;
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ExampleState>({ status: "idle" });
  const loaded = result.status === "success";

  useEffect(() => {
    if (!open || loaded) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ word });

    async function load() {
      try {
        const response = await fetch(`/api/dictionary/sentences?${params}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as {
          sentences?: ExampleSentence[];
          error?: string;
        };
        if (controller.signal.aborted) return;
        if (response.ok && data.sentences) {
          setResult({ status: "success", sentences: data.sentences });
        } else {
          setResult({
            status: "error",
            message: data.error ?? "Examples are temporarily unavailable.",
          });
        }
      } catch {
        if (!controller.signal.aborted)
          setResult({
            status: "error",
            message: "Examples are temporarily unavailable.",
          });
      }
    }

    void load();
    return () => controller.abort();
  }, [open, word, attempt, loaded]);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group/examples"
    >
      <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-5 rounded-sm text-sm text-neutral-300 hover:text-white [&::-webkit-details-marker]:hidden">
        Example sentences{" "}
        <ChevronDown
          aria-hidden="true"
          size={16}
          className="transition-transform group-open/examples:rotate-180"
        />
      </summary>
      <div className="space-y-3 pb-2 text-sm" aria-live="polite">
        {open && (result.status === "idle" || result.status === "loading") && (
          <p>Loading examples…</p>
        )}
        {result.status === "error" && (
          <p>
            {result.message}{" "}
            <button
              type="button"
              className="rounded-sm underline"
              onClick={() => {
                setResult({ status: "loading" });
                setAttempt((value) => value + 1);
              }}
            >
              Retry
            </button>
          </p>
        )}
        {result.status === "success" &&
          (result.sentences.length ? (
            <ul className="space-y-3">
              {result.sentences.map((sentence) => (
                <li
                  key={sentence.id}
                  className="space-y-1 border-l border-neutral-600 pl-3"
                >
                  <p lang="ja" className="text-base">
                    {sentence.furigana ? (
                      <Furigana segments={sentence.furigana} />
                    ) : (
                      sentence.japanese
                    )}
                  </p>
                  <p className="text-neutral-200">{sentence.english}</p>
                  <p className="flex flex-wrap gap-x-2 text-xs text-neutral-400">
                    <span>{sentence.source}</span>
                    {sentence.furiganaEditor && (
                      <span>Furigana by {sentence.furiganaEditor}</span>
                    )}
                    {[sentence.japaneseCredit, sentence.englishCredit].map(
                      (credit, index) => (
                        <span key={credit.id}>
                          <a
                            href={`https://tatoeba.org/en/sentences/show/${credit.id}`}
                            className="underline underline-offset-2"
                          >
                            {index === 0 ? "Japanese" : "English"} by{" "}
                            {credit.owner ?? "Tatoeba contributor"}
                          </a>{" "}
                          <a
                            href={
                              credit.license.startsWith("CC0")
                                ? "https://creativecommons.org/publicdomain/zero/1.0/"
                                : "https://creativecommons.org/licenses/by/2.0/fr/"
                            }
                            className="underline underline-offset-2"
                          >
                            {credit.license}
                          </a>
                        </span>
                      ),
                    )}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No examples with a direct English translation were found.</p>
          ))}
      </div>
    </details>
  );
}
