import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { toHiragana } from "wanakana";
import type { AudioSource } from "@/src/types/dictionary";

const revision = "9725e0e7d628ab616e8b14e126d3daa33eba8d36";
const decompress = promisify(gunzip);
let catalogPromise: Promise<Set<string>> | undefined;

function getCatalog() {
  catalogPromise ??= readFile(
    join(process.cwd(), "src/data/pronunciation/tofugu-catalog.json.gz"),
  )
    .then((buffer) => decompress(buffer))
    .then((buffer) => new Set(JSON.parse(buffer.toString("utf8")) as string[]))
    .catch(() => new Set<string>());
  return catalogPromise;
}

export async function getPronunciations(
  word: string,
  reading: string,
): Promise<AudioSource[]> {
  const sources: AudioSource[] = [{ type: "tts", provider: "Browser voice" }];
  if (!reading) return sources;

  const catalog = await getCatalog();
  const match = [reading, toHiragana(reading)]
    .map((kana) => `${word}【${kana}】`)
    .find((filename) => catalog.has(filename));

  if (match) {
    sources.unshift({
      type: "recording",
      provider: "Tofugu / WaniKani",
      url: `https://raw.githubusercontent.com/tofugu/japanese-vocabulary-pronunciation-audio/${revision}/lib/mp3/${encodeURIComponent(match)}.mp3`,
    });
  }

  return sources;
}
