import { isKana } from "wanakana";
import type { FuriganaSegment } from "@/src/types/dictionary";

export function parseSentenceFurigana(
  transcription: string,
  original: string,
): FuriganaSegment[] | undefined {
  const segments: FuriganaSegment[] = [];
  let offset = 0;

  for (const match of transcription.matchAll(/\[([^\[\]]+)\]/gu)) {
    const [text, ...readings] = match[1].split("|");
    if (
      !text ||
      !readings.length ||
      !readings.every((reading) => reading && isKana(reading))
    )
      return;
    if (match.index > offset)
      segments.push({ text: transcription.slice(offset, match.index) });

    if (readings.length === 1) {
      segments.push({ text, reading: readings[0] });
    } else {
      const characters = [...text];
      if (characters.length !== readings.length) return;
      characters.forEach((character, index) => {
        segments.push({ text: character, reading: readings[index] });
      });
    }
    offset = match.index + match[0].length;
  }

  if (!segments.length) return;
  if (offset < transcription.length)
    segments.push({ text: transcription.slice(offset) });
  return segments.map(({ text }) => text).join("") === original
    ? segments
    : undefined;
}
