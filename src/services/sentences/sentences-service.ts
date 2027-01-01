import "server-only";
import { fetchExamples } from "@/src/lib/api/sentences/tatoeba-client";
import { parseSentenceFurigana } from "@/src/lib/japanese/sentence-furigana";
import type { ExampleSentence } from "@/src/types/dictionary";

const supportedLicenses = new Set(["CC BY 2.0 FR", "CC0 1.0", "CC0"]);

const segmenter = new Intl.Segmenter("ja", { granularity: "word" });

function matchingOffsets(text: string, word: string) {
  const tokens = [...segmenter.segment(text)];
  return tokens.flatMap(({ index, isWordLike }, position) => {
    if (!isWordLike || text.slice(index, index + word.length) !== word)
      return [];
    const end = index + word.length;
    return end === text.length ||
      tokens.slice(position + 1).some((token) => token.index === end)
      ? [{ start: index, end }]
      : [];
  });
}

export async function getExampleSentences(
  word: string,
  signal?: AbortSignal,
): Promise<ExampleSentence[]> {
  return (await getExampleSentencePage(word, signal)).sentences.slice(0, 3);
}

export async function getExampleSentencePage(
  word: string,
  signal?: AbortSignal,
  after?: string,
) {
  const { data, paging } = await fetchExamples(word, signal, after);
  const sentences: ExampleSentence[] = data.flatMap((sentence) => {
    if (
      sentence.lang !== "jpn" ||
      sentence.is_unapproved ||
      !supportedLicenses.has(sentence.license)
    )
      return [];

    const matches = matchingOffsets(sentence.text, word);
    if (!matches.length) return [];
    const translation = sentence.translations.find(
      (item) =>
        item.lang === "eng" &&
        item.is_direct &&
        !item.is_unapproved &&
        supportedLicenses.has(item.license),
    );
    if (!translation) return [];
    const transcription = sentence.transcriptions?.find(
      (item) => item.script === "Hrkt" && !item.needsReview,
    );
    const furigana =
      transcription && parseSentenceFurigana(transcription.text, sentence.text);

    return [
      {
        id: sentence.id,
        japanese: sentence.text,
        english: translation.text,
        source: "Tatoeba",
        matches,
        furigana,
        furiganaEditor: furigana
          ? (transcription?.editor ?? undefined)
          : undefined,
        japaneseCredit: {
          id: sentence.id,
          owner: sentence.owner,
          license: sentence.license,
        },
        englishCredit: {
          id: translation.id,
          owner: translation.owner,
          license: translation.license,
        },
      },
    ];
  });
  const next = paging?.next
    ? new URL(paging.next, "https://api.tatoeba.org").searchParams.get("after")
    : null;
  return { sentences, next };
}
