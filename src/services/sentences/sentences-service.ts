import "server-only";
import { fetchExamples } from "@/src/lib/api/sentences/tatoeba-client";
import { parseSentenceFurigana } from "@/src/lib/japanese/sentence-furigana";
import type { ExampleSentence } from "@/src/types/dictionary";

const supportedLicenses = new Set(["CC BY 2.0 FR", "CC0 1.0", "CC0"]);

export async function getExampleSentences(
  word: string,
  signal?: AbortSignal,
): Promise<ExampleSentence[]> {
  const { data } = await fetchExamples(word, signal);
  return data
    .flatMap((sentence) => {
      if (
        sentence.lang !== "jpn" ||
        sentence.is_unapproved ||
        !sentence.text.includes(word) ||
        !supportedLicenses.has(sentence.license)
      )
        return [];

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
        transcription &&
        parseSentenceFurigana(transcription.text, sentence.text);

      return [
        {
          id: sentence.id,
          japanese: sentence.text,
          english: translation.text,
          source: "Tatoeba",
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
    })
    .slice(0, 3);
}
