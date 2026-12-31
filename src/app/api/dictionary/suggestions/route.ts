import { isKana, toHiragana, toRomaji } from "wanakana";
import { jishoAdapter } from "@/src/lib/api/dictionary/jisho-client";
import { romajiCandidate } from "@/src/lib/japanese/normalize";
import { normalizeQuery, QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import type { DictionaryEntry } from "@/src/types/dictionary";

function rank(entry: DictionaryEntry, query: string, kana: string | null) {
  const spellings = [entry.word, ...entry.alternativeSpellings];
  const readings = [entry.reading, ...entry.alternativeReadings].filter(Boolean);
  const definitions = entry.senses.flatMap((sense) =>
    sense.definitions.map((definition) => definition.toLowerCase()),
  );

  const terms = [
    ...spellings.map((word) => word.toLowerCase()),
    ...readings.map((reading) => toRomaji(reading).toLowerCase()),
    ...definitions,
  ];

  const kanaReadings = readings.map((reading) =>
    toHiragana(reading, { passRomaji: true }),
  );

  if (terms.includes(query) || (kana && kanaReadings.includes(kana))) {
    return 0;
  }

  if (
    terms.some((term) => term.startsWith(query)) ||
    (kana && kanaReadings.some((reading) => reading.startsWith(kana)))
  ) {
    return 1;
  }

  return 2;
}

export async function GET(request: Request) {
  const query = normalizeQuery(
    (new URL(request.url).searchParams.get("q") ?? "").normalize("NFKC"),
  ).toLowerCase();

  if (!query || query.length > QUERY_MAX_LENGTH) {
    return Response.json({ suggestions: [] });
  }

  const kana = isKana(query) ? toHiragana(query) : romajiCandidate(query);

  // A partial rōmaji input such as "nih" has an unfinished consonant.
  // Search its completed kana ("に") and rank readings starting with "nih".
  const partialKana =
    !kana && /^[a-z]+$/u.test(query)
      ? toHiragana(query, { IMEMode: true }).replace(/[a-z]+$/u, "")
      : "";

  const readingQuery = kana ?? partialKana;
  const keywords = new Set([query]);

  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(query)) {
    keywords.add(`${query}*`);
  }

  if (readingQuery) {
    keywords.add(`${readingQuery}*`);
  }

  const results = await Promise.allSettled(
    [...keywords].map((keyword) => jishoAdapter.search(keyword, 1)),
  );

  if (results.every((result) => result.status === "rejected")) {
    return Response.json({ suggestions: [] }, { status: 503 });
  }

  const entries = new Map<string, DictionaryEntry>();

  for (const result of results) {
    if (result.status !== "fulfilled") continue;

    for (const entry of result.value.entries) {
      entries.set(entry.id, entry);
    }
  }

  const suggestions = [...entries.values()]
    .map((entry) => ({ entry, rank: rank(entry, query, kana) }))
    .filter(({ rank }) => !partialKana || rank < 2)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 6)
    .map(({ entry }) => ({
      id: entry.id,
      word: entry.word,
      reading: entry.reading,
      gloss: entry.senses[0]?.definitions[0] ?? "",
    }));

  return Response.json({ suggestions });
}