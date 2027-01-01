import { KanjiDetailCard } from "@/src/components/kanji/kanji-detail-card";

export function KanjiTab({ characters }: { characters: string[] }) {
  return characters.length ? (
    <div className="grid gap-5">
      {characters.map((character) => (
        <KanjiDetailCard key={character} character={character} />
      ))}
    </div>
  ) : (
    <p className="text-neutral-300">This spelling contains no kanji.</p>
  );
}
