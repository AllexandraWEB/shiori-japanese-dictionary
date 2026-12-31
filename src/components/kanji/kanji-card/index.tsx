import Link from "next/link";
import type { KanjiSummary } from "@/src/types/dictionary";

export function KanjiCard({ kanji }: { kanji: KanjiSummary }) {
  return (
    <Link
      href={`/kanji/${encodeURIComponent(kanji.character)}`}
      prefetch={false}
      className="group flex w-24 flex-col items-center gap-1.5 rounded-lg text-center"
    >
      <span
        lang="ja"
        className="grid size-[4.25rem] place-items-center rounded-[1.05rem] border border-neutral-500 text-4xl transition-colors group-hover:border-white group-hover:bg-neutral-900 sm:size-20 sm:text-5xl"
      >
        {kanji.character}
      </span>
      <span className="text-xs leading-snug text-neutral-300">
        {kanji.meanings.slice(0, 2).join(", ") || "Meaning unavailable"}
      </span>
    </Link>
  );
}
