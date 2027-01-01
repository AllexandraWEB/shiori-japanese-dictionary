import "server-only";

import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";

export interface KanjiReference {
  radical?: { symbol: string; name: string; meaning: string; strokes: number };
  readings?: Partial<Record<"Mandarin" | "Korean" | "Vietnamese", string>>;
  videoName?: string;
}

let catalog: Promise<Record<string, KanjiReference>> | undefined;
const decompress = promisify(gunzip);

export async function getKanjiReference(
  character: string,
): Promise<KanjiReference | null> {
  catalog ??= readFile(
    process.cwd() + "/src/data/kanji-reference/catalog.json.gz",
  )
    .then(decompress)
    .then((buffer) => JSON.parse(buffer.toString()))
    .catch(() => {
      catalog = undefined;
      return {};
    });
  return (await catalog)[character] ?? null;
}
