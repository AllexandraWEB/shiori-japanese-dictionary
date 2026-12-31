import { isKana, toHiragana } from "wanakana";
import type { FuriganaSegment } from "@/src/types/dictionary";

export function groupFurigana(
  word: string,
  reading: string,
): FuriganaSegment[] {
  const fallback = [
    { text: word, reading: reading && word !== reading ? reading : undefined },
  ];
  if (!reading || word === reading || !/\p{Script=Han}/u.test(word))
    return fallback;

  const runs = word.match(/[\p{Script=Han}々]+|[^\p{Script=Han}々]+/gu) ?? [];
  if (runs.some((run) => !/^[\p{Script=Han}々]+$/u.test(run) && !isKana(run)))
    return fallback;

  const normalized = toHiragana(reading);
  const kana = Array.from(reading);
  if (!isKana(reading) || normalized.length !== kana.length) return fallback;

  // Try kana anchors in order, keeping whole groups of adjacent kanji together.
  // Stop as soon as the spelling and reading allow more than one alignment.
  const solutions: FuriganaSegment[][] = [];
  function align(index: number, offset: number, segments: FuriganaSegment[]) {
    if (solutions.length > 1) return;
    if (index === runs.length) {
      if (offset === normalized.length) solutions.push(segments);
      return;
    }

    const text = runs[index];
    if (isKana(text)) {
      const anchor = toHiragana(text);
      if (normalized.startsWith(anchor, offset)) {
        align(index + 1, offset + anchor.length, [...segments, { text }]);
      }
      return;
    }

    for (let end = offset + 1; end <= normalized.length; end++) {
      if (index === runs.length - 1 && end !== normalized.length) continue;
      align(index + 1, end, [
        ...segments,
        { text, reading: kana.slice(offset, end).join("") },
      ]);
      if (solutions.length > 1) break;
    }
  }

  align(0, 0, []);
  return solutions.length === 1 ? solutions[0] : fallback;
}
