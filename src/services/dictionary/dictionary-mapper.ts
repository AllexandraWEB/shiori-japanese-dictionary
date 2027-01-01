import { toHiragana } from "wanakana";
import { getPronunciations } from "@/src/lib/japanese/pronunciation";
import { resolveWordFurigana } from "@/src/lib/japanese/word-furigana";
import type { JishoEntry } from "@/src/schemas/dictionary";
import type { DictionaryEntry } from "@/src/types/dictionary";

const expression = "Expressions (phrases, clauses, etc.)";

export async function mapJishoEntry(
  entry: JishoEntry,
  query: string,
): Promise<DictionaryEntry | null> {
  const writtenForms = entry.japanese.flatMap(({ word, reading }) => {
    const written = word || reading;
    return written ? [{ word: written, reading: reading ?? "" }] : [];
  });
  const kanaForms = writtenForms.flatMap(({ word, reading }) =>
    reading &&
    reading !== word &&
    entry.senses.some(
      (sense) =>
        sense.tags.includes("Usually written using kana alone") &&
        (!sense.restrictions.length ||
          sense.restrictions.includes(word) ||
          sense.restrictions.includes(reading)),
    )
      ? [{ word: reading, reading }]
      : [],
  );
  const forms = [
    ...new Map(
      [...writtenForms, ...kanaForms].map(
        (form) => [JSON.stringify([form.word, form.reading]), form] as const,
      ),
    ).values(),
  ];
  const comparable = toHiragana(query, { passRomaji: true });
  const primary =
    forms.find(({ word }) => word === query) ??
    forms.find(
      ({ reading }) => reading && toHiragana(reading) === comparable,
    ) ??
    forms[0];
  if (!primary) return null;

  const { word, reading } = primary;
  const [{ segments, fromDataset }, audioSources] = await Promise.all([
    resolveWordFurigana(word, reading),
    getPronunciations(word, reading),
  ]);
  const senses = entry.senses.map((sense) => ({
    definitions: sense.english_definitions,
    partsOfSpeech: sense.parts_of_speech,
    tags: sense.tags,
    restrictions: sense.restrictions,
    notes: sense.info,
  }));
  const datasets = [
    ...(entry.attribution?.jmdict ? ["JMdict"] : []),
    ...(entry.attribution?.jmnedict ? ["JMnedict"] : []),
    ...(entry.attribution?.dbpedia ? ["DBpedia"] : []),
    ...(fromDataset ? ["JmdictFurigana"] : []),
  ];

  return {
    id: `jisho:${entry.slug}`,
    word,
    reading,
    furigana: segments,
    forms,
    alternativeSpellings: [
      ...new Set(
        forms.map((form) => form.word).filter((value) => value !== word),
      ),
    ],
    alternativeReadings: [
      ...new Set(
        forms
          .map((form) => form.reading)
          .filter((value) => value && value !== reading),
      ),
    ],
    isCommon: entry.is_common ?? null,
    jlptLevels: [
      ...new Set(
        entry.jlpt.flatMap((tag) => {
          const level = /^jlpt-n([1-5])$/.exec(tag)?.[1];
          return level ? [Number(level)] : [];
        }),
      ),
    ],
    frequencyRank: null,
    senses,
    kanji: [],
    audioSources,
    pitchAccents: [],
    category: senses.some(({ partsOfSpeech }) =>
      partsOfSpeech.includes(expression),
    )
      ? "phrases"
      : "words",
    source: "Jisho",
    sourceUrl: `https://jisho.org/word/${encodeURIComponent(entry.slug)}`,
    datasets,
  };
}
