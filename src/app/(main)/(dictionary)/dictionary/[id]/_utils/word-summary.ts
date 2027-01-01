import { toRomaji } from "wanakana";
import type { DictionaryEntry } from "@/src/types/dictionary";

export function wordSummary({ word, reading, senses }: DictionaryEntry) {
  const sense = senses.find(
    ({ definitions, restrictions }) =>
      definitions.length &&
      (!restrictions.length ||
        restrictions.includes(word) ||
        restrictions.includes(reading)),
  );
  if (!sense) return "";
  const pronunciation = reading
    ? [
        ...new Set(
          [reading === word ? "" : reading, toRomaji(reading)].filter(Boolean),
        ),
      ]
    : [];
  const label = pronunciation.length
    ? `${word} (${pronunciation.join(", ")})`
    : word;
  const part = sense.partsOfSpeech[0];
  const noun =
    part === "Noun" || part === "Proper noun"
      ? `Japanese ${part.toLowerCase()}`
      : "Japanese entry";
  return `${label} is a ${noun} meaning “${sense.definitions[0]}”.`;
}
