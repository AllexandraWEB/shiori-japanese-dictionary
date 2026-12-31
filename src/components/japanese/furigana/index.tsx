import type { FuriganaSegment } from "@/src/types/dictionary";

export function Furigana({ segments }: { segments: FuriganaSegment[] }) {
  return (
    <span lang="ja">
      {segments.map(({ text, reading }, index) =>
        reading ? (
          <ruby key={index} className="[ruby-align:center]">
            {text}
            <rp>（</rp>
            <rt className="text-[0.32em] tracking-normal">{reading}</rt>
            <rp>）</rp>
          </ruby>
        ) : (
          <span key={index}>{text}</span>
        ),
      )}
    </span>
  );
}
