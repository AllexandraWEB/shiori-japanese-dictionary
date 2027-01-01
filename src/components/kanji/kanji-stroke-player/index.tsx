"use client";

import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/src/components/ui/button";
import { useStrokeAnimation } from "@/src/hooks/use-stroke-animation";
import {
  STROKE_VIEWBOX,
  type KanjiStrokes,
} from "@/src/lib/japanese/strokes/types";
import { KanjiStrokeGrid } from "../kanji-stroke-grid";

interface StrokePlayerProps {
  character: string;
  strokes: KanjiStrokes;
  below?: ReactNode;
  alongside?: ReactNode;
}

export function KanjiStrokePlayer(props: StrokePlayerProps) {
  return <StrokePlayer key={props.character} {...props} />;
}

function StrokePlayer({
  character,
  strokes,
  below,
  alongside,
}: StrokePlayerProps) {
  const [numbers, setNumbers] = useState(false);
  const [grid, setGrid] = useState(true);
  const count = strokes.paths.length;
  const {
    registerPath,
    slider,
    step,
    playing,
    speed,
    setSpeed,
    previous,
    next,
    seek,
    restart,
    toggle,
  } = useStrokeAnimation(count);

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {alongside}
      <div className="min-w-0 space-y-3">
        <svg
          viewBox={STROKE_VIEWBOX}
          role="img"
          aria-label={`Stroke order for ${character}`}
          className="mx-auto w-full max-w-72 rounded-xl border border-neutral-700 bg-neutral-950"
        >
          {grid && (
            <path
              d="M54.5 0V109 M0 54.5H109"
              stroke="#525252"
              strokeWidth=".45"
              strokeDasharray="2 2"
            />
          )}
          <g
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {strokes.paths.map((d, index) => (
              <path key={index} d={d} stroke="#404040" />
            ))}
            {strokes.paths.map((d, index) => (
              <path
                key={index}
                d={d}
                visibility="hidden"
                ref={(path) => {
                  registerPath(index, path);
                }}
              />
            ))}
          </g>
          {numbers &&
            strokes.numbers.map(
              (point, index) =>
                point && (
                  <text
                    key={index}
                    x={point[0]}
                    y={point[1]}
                    fill="#bfdbfe"
                    fontSize="6"
                  >
                    {index + 1}
                  </text>
                ),
            )}
        </svg>
        <div className="flex flex-wrap items-center justify-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Previous stroke"
            onClick={previous}
          >
            <SkipBack />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label={playing ? "Pause" : "Play"}
            onClick={toggle}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Next stroke"
            onClick={next}
          >
            <SkipForward />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Restart playback"
            onClick={restart}
          >
            <RotateCcw />
          </Button>
          <output className="min-w-12 text-center text-sm tabular-nums">
            {step} / {count}
          </output>
        </div>
        <input
          ref={slider}
          aria-label="Stroke playback progress"
          type="range"
          min="0"
          max={count}
          step=".01"
          defaultValue="0"
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          className="block w-full accent-blue-300"
        />
        <div className="flex flex-wrap justify-center gap-3 text-sm text-neutral-300">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={numbers}
              onChange={(event) => setNumbers(event.target.checked)}
            />{" "}
            Numbers
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={grid}
              onChange={(event) => setGrid(event.target.checked)}
            />{" "}
            Grid
          </label>
          <label className="flex items-center gap-1.5">
            Speed{" "}
            <select
              className="rounded border border-neutral-700 bg-neutral-950 p-1"
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
            >
              <option value="0.5">0.5×</option>
              <option value="1">1×</option>
              <option value="2">2×</option>
            </select>
          </label>
        </div>
        {below}
      </div>
      <div className="min-w-0 lg:col-span-2">
        <KanjiStrokeGrid strokes={strokes} step={step} seek={seek} />
        <p className="mt-3 text-xs text-neutral-400">
          Stroke paths by{" "}
          <a
            className="underline"
            href="https://github.com/KanjiVG/kanjivg/releases/tag/r20250816"
          >
            KanjiVG contributors
          </a>{" "}
          ·{" "}
          <a
            className="underline"
            href="https://creativecommons.org/licenses/by-sa/3.0/"
          >
            CC BY-SA 3.0
          </a>
        </p>
      </div>
    </div>
  );
}
