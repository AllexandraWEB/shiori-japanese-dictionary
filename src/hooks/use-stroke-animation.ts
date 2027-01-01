"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const millisecondsPerStroke = 650;

export function useStrokeAnimation(count: number) {
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const lengths = useRef<number[]>([]);
  const slider = useRef<HTMLInputElement>(null);
  const position = useRef(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const paint = useCallback(
    (value: number) => {
      const next = Math.max(0, Math.min(count, value));
      position.current = next;
      if (slider.current) slider.current.value = String(next);
      setStep(Math.ceil(next));
      paths.current.forEach((path, index) => {
        if (!path) return;
        const progress = Math.max(0, Math.min(1, next - index));
        const length = lengths.current[index] ?? 0;
        path.style.visibility = progress ? "visible" : "hidden";
        path.style.strokeDashoffset = String(length * (1 - progress));
        path.style.stroke =
          index === Math.ceil(next) - 1 ? "#93c5fd" : "#fafafa";
      });
    },
    [count],
  );

  useEffect(() => {
    lengths.current = paths.current.map((path) => {
      const length = path?.getTotalLength() ?? 0;
      if (path) path.style.strokeDasharray = String(length);
      return length;
    });
  }, [count]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous: number | undefined;
    function tick(now: number) {
      const delta = previous === undefined ? 0 : now - previous;
      previous = now;
      paint(position.current + (delta * speed) / millisecondsPerStroke);
      if (position.current >= count) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, paint, playing, speed]);

  return {
    registerPath(index: number, path: SVGPathElement | null) {
      paths.current[index] = path;
    },
    slider,
    step,
    playing,
    speed,
    setSpeed,
    previous() {
      setPlaying(false);
      paint(Math.ceil(position.current) - 1);
    },
    next() {
      setPlaying(false);
      paint(Math.floor(position.current) + 1);
    },
    seek(value: number) {
      setPlaying(false);
      paint(value);
    },
    restart() {
      paint(0);
      setPlaying(true);
    },
    toggle() {
      if (!playing && position.current >= count) paint(0);
      setPlaying(!playing);
    },
  };
}
