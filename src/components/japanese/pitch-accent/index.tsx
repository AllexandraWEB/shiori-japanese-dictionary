import { toHiragana } from "wanakana";
import type { PitchAccent as Pattern } from "@/src/types/dictionary";

function morae(reading: string) {
  const segments: string[] = [];
  for (const kana of toHiragana(reading)) {
    if (/[ぁぃぅぇぉゃゅょゎ]/u.test(kana) && segments.length) {
      segments[segments.length - 1] += kana;
    } else {
      segments.push(kana);
    }
  }
  return segments;
}

export function PitchAccent({ patterns }: { patterns: Pattern[] }) {
  return (
    <div className="flex flex-wrap gap-4">
      {patterns.map(({ reading, downstep, source }, index) => {
        const mora = morae(reading);
        if (
          !mora.length ||
          !Number.isInteger(downstep) ||
          downstep < 0 ||
          downstep > mora.length
        )
          return null;
        const points = [...mora, "◌"].map((text, position) => {
          const number = position + 1;
          const high =
            downstep === 1
              ? number === 1
              : number > 1 && (!downstep || number <= downstep);
          return { text, x: 16 + 30 * position, y: high ? 12 : 31 };
        });
        return (
          <figure key={index} className="min-w-0">
            <svg
              viewBox={`0 0 ${points.length * 30 + 2} 57`}
              className="h-auto max-w-full"
              role="img"
              aria-label={`${reading}, ${downstep ? `downstep after mora ${downstep}` : "no downstep"}. Last point shows following particle.`}
            >
              <polyline
                points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
                fill="none"
                stroke="#93c5fd"
              />
              {points.map(({ text, x, y }, position) => (
                <g key={position}>
                  <circle cx={x} cy={y} r="3" fill="#93c5fd" />
                  <text
                    x={x}
                    y={51}
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="13"
                  >
                    {text}
                  </text>
                </g>
              ))}
            </svg>
            <figcaption className="text-xs text-neutral-300">
              {source} · {downstep ? `Downstep ${downstep}` : "No downstep"}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
