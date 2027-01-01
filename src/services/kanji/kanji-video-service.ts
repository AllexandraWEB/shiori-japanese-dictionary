import "server-only";
import { z } from "zod";

import { getKanjiReference } from "./kanji-reference-service";

const media = z.url().refine((value) => {
  const url = new URL(value);
  return url.protocol === "https:" && url.hostname === "media.kanjialive.com";
});

const responseSchema = z.object({
  kanji: z.object({
    video: z
      .object({
        mp4: media.optional(),
        webm: media.optional(),
        poster: media.optional(),
      })
      .optional(),
  }),
});

async function fetchKanjiAlive(
  character: string,
  signal: AbortSignal,
  key: string,
) {
  const host = "kanjialive-api.p.rapidapi.com";
  const response = await fetch(
    `https://${host}/api/public/kanji/${encodeURIComponent(character)}`,
    {
      headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": host },
      signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]),
      next: { revalidate: 86400 },
    },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Kanji Alive request failed");
  const { kanji } = responseSchema.parse(await response.json());
  return kanji.video?.mp4 || kanji.video?.webm ? kanji.video : null;
}

export async function getKanjiVideo(character: string, signal: AbortSignal) {
  const name = (await getKanjiReference(character))?.videoName;
  const published = name
    ? {
        mp4: `https://media.kanjialive.com/kanji_animations/kanji_mp4/${encodeURIComponent(name)}_00.mp4`,
      }
    : null;
  const key = process.env.KANJI_ALIVE_API_KEY;
  if (!key) return published;
  try {
    return (await fetchKanjiAlive(character, signal, key)) ?? published;
  } catch (error) {
    if (published) return published;
    throw error;
  }
}
