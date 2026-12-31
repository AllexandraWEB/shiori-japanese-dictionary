import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { toHiragana } from "wanakana";
import { groupFurigana } from "./furigana";

type AlignmentTable = Record<string, [text: string, reading: string | null][]>;

const decompress = promisify(gunzip);
let tablePromise: Promise<AlignmentTable | null> | undefined;

function getTable() {
  tablePromise ??= readFile(
    join(process.cwd(), "src/data/furigana/jmdict-furigana.json.gz"),
  )
    .then((buffer) => decompress(buffer))
    .then((buffer) => JSON.parse(buffer.toString("utf8")) as AlignmentTable)
    .catch(() => null);
  return tablePromise;
}

export async function resolveWordFurigana(word: string, reading: string) {
  if (!reading || (word.match(/\p{Script=Han}/gu)?.length ?? 0) < 2) {
    return { segments: groupFurigana(word, reading), fromDataset: false };
  }

  const table = await getTable();
  const alignment =
    table?.[`${word}\t${reading}`] ??
    table?.[`${word}\t${toHiragana(reading)}`];
  return alignment
    ? {
        segments: alignment.map(([text, part]) => ({
          text,
          reading: part ?? undefined,
        })),
        fromDataset: true,
      }
    : { segments: groupFurigana(word, reading), fromDataset: false };
}
