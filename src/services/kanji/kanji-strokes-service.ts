import "server-only";
import { readFile } from "node:fs/promises";
import { gunzip } from "node:zlib";
import { promisify } from "node:util";
import { singleKanji } from "@/src/lib/japanese/normalize";
import type { KanjiStrokes } from "@/src/lib/japanese/strokes/types";

const decompress = promisify(gunzip);
let dataset: Promise<Record<string, KanjiStrokes>> | undefined;

export async function getKanjiStrokes(character: string, variant?: string) {
  if (
    [...character].length !== 1 ||
    !singleKanji.test(character) ||
    (variant && !/^[\w-]{1,30}$/.test(variant))
  )
    return null;
  dataset ??= readFile(process.cwd() + "/src/data/kanjivg/strokes.json.gz")
    .then(decompress)
    .then((file) => JSON.parse(file.toString()))
    .catch((error) => {
      dataset = undefined;
      throw error;
    });
  const key = character.codePointAt(0)!.toString(16).padStart(5, "0");
  return (await dataset)[variant ? `${key}-${variant}` : key] ?? null;
}
