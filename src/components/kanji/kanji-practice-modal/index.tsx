"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/src/components/ui/button";
import {
  acceptsStroke,
  type Point,
} from "@/src/lib/japanese/strokes/stroke-validation";
import {
  STROKE_VIEWBOX,
  type KanjiStrokes,
} from "@/src/lib/japanese/strokes/types";

const polyline = (points: Point[]) =>
  points.map(({ x, y }) => `${x},${y}`).join(" ");

export default function KanjiPracticeModal({
  character,
  strokes,
  close,
}: {
  character: string;
  strokes: KanjiStrokes;
  close: () => void;
}) {
  const [completed, setCompleted] = useState<(Point[] | null)[]>([]);
  const [guide, setGuide] = useState(true);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState("");
  const draft = useRef<SVGPolylineElement>(null);
  const reference = useRef<SVGPathElement>(null);
  const hintPath = useRef<SVGPathElement>(null);
  const animation = useRef<Animation | undefined>(undefined);
  const rejectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const drawing = useRef<{ id: number; points: Point[] } | null>(null);
  const step = completed.length;
  const done = step === strokes.paths.length;

  useEffect(
    () => () => {
      clearTimeout(rejectTimer.current);
      animation.current?.cancel();
    },
    [],
  );

  function clearDraft() {
    clearTimeout(rejectTimer.current);
    drawing.current = null;
    draft.current?.removeAttribute("points");
    draft.current?.setAttribute("stroke", "#f5f5f5");
  }

  function update(event: PointerEvent<SVGSVGElement>) {
    if (drawing.current?.id !== event.pointerId) return;
    const transform = event.currentTarget.getScreenCTM()?.inverse();
    if (!transform) return;
    const events = event.nativeEvent.getCoalescedEvents?.();
    for (const sample of events?.length ? events : [event]) {
      const point = new DOMPoint(
        sample.clientX,
        sample.clientY,
      ).matrixTransform(transform);
      const points = drawing.current.points;
      const prior = points.at(-1);
      if (!prior || Math.hypot(prior.x - point.x, prior.y - point.y) >= 0.4) {
        points.push({ x: point.x, y: point.y });
      }
    }
    draft.current?.setAttribute("points", polyline(drawing.current.points));
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    if (drawing.current?.id !== event.pointerId) return;
    update(event);
    const points = drawing.current.points;
    drawing.current = null;
    if (reference.current && acceptsStroke(points, reference.current)) {
      changeProgress([...completed, points], "Stroke accepted.");
    } else {
      draft.current?.setAttribute("stroke", "#fb7185");
      setFeedback(
        "Try this stroke again. Follow its starting point, direction and shape.",
      );
      rejectTimer.current = setTimeout(clearDraft, 550);
    }
  }

  function changeProgress(next: (Point[] | null)[], message = "") {
    clearDraft();
    animation.current?.cancel();
    setHint(false);
    setFeedback(message);
    setCompleted(next);
  }

  function animate() {
    const path = hintPath.current;
    if (!path) return;
    const length = path.getTotalLength();
    animation.current?.cancel();
    animation.current = path.animate(
      [
        {
          strokeDasharray: String(length),
          strokeDashoffset: String(length),
          opacity: 1,
        },
        { strokeDasharray: String(length), strokeDashoffset: "0", opacity: 1 },
      ],
      { duration: 850, fill: "none", easing: "linear" },
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent>
        <div className="flex items-center justify-between">
          <DialogTitle className="text-2xl font-semibold">
            Write <span lang="ja">{character}</span>
          </DialogTitle>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close writing practice"
              />
            }
          >
            <X />
          </DialogClose>
        </div>
        <DialogDescription className="mb-3 text-sm text-neutral-300">
          {done
            ? "Character completed!"
            : `Write stroke ${step + 1} of ${strokes.paths.length}.`}
        </DialogDescription>
        <svg
          viewBox={STROKE_VIEWBOX}
          role="img"
          aria-label={`Drawing area for ${character}`}
          className="mx-auto block w-full max-w-[min(100%,360px,52dvh)] touch-none select-none rounded-xl border border-neutral-700 bg-black"
          onPointerDown={(event) => {
            if (
              done ||
              drawing.current ||
              event.button !== 0 ||
              !event.isPrimary
            )
              return;
            clearDraft();
            event.currentTarget.setPointerCapture(event.pointerId);
            drawing.current = { id: event.pointerId, points: [] };
            update(event);
          }}
          onPointerMove={update}
          onPointerUp={finish}
          onPointerCancel={(event) => {
            if (drawing.current?.id === event.pointerId) clearDraft();
          }}
          onLostPointerCapture={(event) => {
            if (drawing.current?.id === event.pointerId) clearDraft();
          }}
        >
          <path
            d="M54.5 0V109 M0 54.5H109"
            stroke="#525252"
            strokeWidth=".45"
            strokeDasharray="2 2"
          />
          <g
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {guide &&
              strokes.paths.map((d, index) => (
                <path key={index} d={d} stroke="#343434" />
              ))}
            {completed.map((points, index) =>
              points ? (
                <polyline
                  key={index}
                  points={polyline(points)}
                  stroke="#f5f5f5"
                />
              ) : (
                <path
                  key={index}
                  d={strokes.paths[index]}
                  stroke="#fbbf24"
                  strokeDasharray="2 3"
                />
              ),
            )}
            {!done && (
              <>
                <path
                  ref={reference}
                  d={strokes.paths[step]}
                  visibility="hidden"
                />
                {hint && (
                  <path
                    d={strokes.paths[step]}
                    stroke="#93c5fd"
                    strokeDasharray="2 2"
                  />
                )}
                <path
                  ref={hintPath}
                  d={strokes.paths[step]}
                  stroke="#93c5fd"
                  opacity="0"
                />
              </>
            )}
            <polyline ref={draft} stroke="#f5f5f5" />
          </g>
        </svg>
        <p role="status" className="my-3 min-h-5 text-sm text-neutral-300">
          {done
            ? `${completed.filter(Boolean).length} accepted · ${completed.filter((stroke) => !stroke).length} skipped`
            : feedback}
        </p>
        <div className="flex flex-wrap gap-2">
          {done ? (
            <>
              <Button variant="outline" onClick={() => changeProgress([])}>
                Retry
              </Button>
              <Button
                variant="outline"
                onClick={() => changeProgress(completed.slice(0, -1))}
              >
                Undo
              </Button>
              <DialogClose render={<Button />}>Close</DialogClose>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                aria-pressed={guide}
                onClick={() => setGuide(!guide)}
              >
                Guide
              </Button>
              <Button
                variant="outline"
                size="sm"
                aria-pressed={hint}
                onClick={() => setHint(!hint)}
              >
                Hint
              </Button>
              <Button variant="outline" size="sm" onClick={animate}>
                Animate stroke
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  changeProgress([...completed, null], "Stroke skipped.")
                }
              >
                Skip
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!step}
                onClick={() => changeProgress(completed.slice(0, -1))}
              >
                Undo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => changeProgress([])}
              >
                Restart
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
