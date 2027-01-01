import {
  STROKE_VIEWBOX,
  type KanjiStrokes,
} from "@/src/lib/japanese/strokes/types";

export function KanjiStrokeGrid({
  strokes,
  step,
  seek,
}: {
  strokes: KanjiStrokes;
  step: number;
  seek: (step: number) => void;
}) {
  return (
    <div
      className="flex min-w-0 flex-wrap gap-2"
      aria-label="Individual strokes"
    >
      {strokes.paths.map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => seek(index + 1)}
          aria-label={`Show stroke ${index + 1}`}
          aria-pressed={step === index + 1}
          className="w-14 rounded-lg border border-neutral-700 bg-neutral-950 p-1 text-xs text-neutral-300 aria-pressed:border-blue-300"
        >
          <svg
            viewBox={STROKE_VIEWBOX}
            aria-hidden="true"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {strokes.paths.slice(0, index + 1).map((path, prior) => (
              <path
                key={prior}
                d={path}
                stroke={prior === index ? "#93c5fd" : "#777"}
              />
            ))}
          </svg>
          {index + 1}
        </button>
      ))}
    </div>
  );
}
