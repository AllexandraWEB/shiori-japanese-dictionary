import { isKana, toHiragana } from "wanakana";

export const singleKanji = /^\p{Script=Han}\p{Variation_Selector}?$/u;

const longVowels: Record<string, string> = {
  ā: "aa",
  â: "aa",
  ē: "ee",
  ê: "ee",
  ī: "ii",
  î: "ii",
  ō: "ou",
  ô: "ou",
  ū: "uu",
  û: "uu",
};

export function romajiCandidate(query: string) {
  const latin = query
    .toLowerCase()
    .replace(/[āâēêīîōôūû]/gu, (vowel) => longVowels[vowel]);
  if (!/^[a-z]+(?:[ '\-][a-z]+)*$/u.test(latin)) return null;

  const kana = latin
    .split(" ")
    .map((word) => toHiragana(word))
    .join("");
  return isKana(kana) ? kana : null;
}

export function kanjiCharacters(value: string) {
  return [
    ...new Set(value.match(/\p{Script=Han}\p{Variation_Selector}?/gu) ?? []),
  ];
}
