"use client";

import { useRef, useState } from "react";
import { useReferenceData } from "@/src/hooks/use-reference-data";
import { Button } from "@/src/components/ui/button";

export function KanjiVideoPlayer({ character }: { character: string }) {
  const [unplayable, setUnplayable] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const { data, error, retry } = useReferenceData<{
    mp4?: string;
    webm?: string;
    poster?: string;
  }>(`/api/kanji/${encodeURIComponent(character)}/video`);

  if (error)
    return (
      <p role="status">
        {error}{" "}
        <button className="underline" onClick={retry}>
          Retry
        </button>
      </p>
    );
  if (!data) return <p role="status">Loading video…</p>;
  return (
    <div className="space-y-3">
      <video
        ref={player}
        controls
        playsInline
        preload="metadata"
        poster={data.poster}
        onError={() => setUnplayable(true)}
        aria-label={`Silent handwriting demonstration for ${character}`}
        className="w-full rounded-xl bg-neutral-950"
      >
        {data.webm && <source src={data.webm} type="video/webm" />}
        {data.mp4 && <source src={data.mp4} type="video/mp4" />}
      </video>
      {unplayable && (
        <p role="status" className="text-sm text-neutral-300">
          This video could not be played. Select Stroke order to use the SVG
          player.
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          variant="outline"
          disabled={unplayable}
          onClick={() => {
            if (!player.current) return;
            player.current.currentTime = 0;
            void player.current.play().catch(() => undefined);
          }}
        >
          Replay
        </Button>
        <label className="text-sm">
          Speed{" "}
          <select
            className="rounded border border-neutral-700 bg-black p-1"
            defaultValue="1"
            onChange={(event) => {
              if (player.current)
                player.current.playbackRate = Number(event.target.value);
            }}
          >
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-neutral-300">
        <a href="https://kanjialive.com/" className="underline">
          Kanji Alive
        </a>{" "}
        ·{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          className="underline"
        >
          CC BY 4.0
        </a>
      </p>
    </div>
  );
}
