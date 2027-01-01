export interface Point {
  x: number;
  y: number;
}

const sampleCount = 32;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const practiceTolerance = {
  endpoint: 0.16,
  curve: 0.14,
  minLengthRatio: 0.64,
  maxLengthRatio: 1.65,
  coverage: 0.9,
  direction: 0.35,
  minEndpoint: 4,
  minCurve: 3,
};

function measure(points: Point[]) {
  const lengths = [0];
  for (let index = 1; index < points.length; index++)
    lengths.push(
      lengths[index - 1] + distance(points[index - 1], points[index]),
    );
  return lengths;
}

function resample(points: Point[], lengths: number[], length: number) {
  let index = 1;
  return Array.from({ length: sampleCount }, (_, sample) => {
    const target = (sample * length) / (sampleCount - 1);
    while (lengths[index] < target && index < lengths.length - 1) index++;
    const prior = points[index - 1];
    const next = points[index];
    const span = lengths[index] - lengths[index - 1];
    const fraction = span ? (target - lengths[index - 1]) / span : 0;
    return {
      x: prior.x + (next.x - prior.x) * fraction,
      y: prior.y + (next.y - prior.y) * fraction,
    };
  });
}

// Discrete Fréchet distance preserves order while permitting local differences in pace.
function frechet(first: Point[], second: Point[]) {
  let previous: number[] = [];
  for (const point of first) {
    const row: number[] = [];
    for (let index = 0; index < second.length; index++) {
      const best = Math.min(
        row[index - 1] ?? Infinity,
        previous[index] ?? Infinity,
        previous[index - 1] ?? Infinity,
      );
      row.push(
        Math.max(
          distance(point, second[index]),
          previous.length || index ? best : 0,
        ),
      );
    }
    previous = row;
  }
  return previous[second.length - 1];
}

export function acceptsStroke(
  points: Point[],
  path: SVGPathElement,
  tolerance = practiceTolerance,
) {
  if (points.length < 2) return false;
  const lengths = measure(points);
  const actualLength = lengths.at(-1)!;
  const length = path.getTotalLength();
  if (
    !length ||
    actualLength < length * tolerance.minLengthRatio ||
    actualLength > length * tolerance.maxLengthRatio
  )
    return false;

  const expected = Array.from({ length: sampleCount }, (_, index) =>
    path.getPointAtLength((index * length) / (sampleCount - 1)),
  );
  const drawn = resample(points, lengths, actualLength);
  const start = expected[0];
  const end = expected.at(-1)!;
  const actualStart = drawn[0];
  const actualEnd = drawn.at(-1)!;
  const chord = distance(start, end);
  const endpoint = Math.min(
    12,
    Math.max(tolerance.minEndpoint, length * tolerance.endpoint),
  );
  if (
    distance(start, actualStart) > endpoint ||
    distance(end, actualEnd) > endpoint
  )
    return false;
  if (chord > length * 0.25) {
    const dot =
      (end.x - start.x) * (actualEnd.x - actualStart.x) +
      (end.y - start.y) * (actualEnd.y - actualStart.y);
    if (dot <= tolerance.direction * chord * distance(actualStart, actualEnd))
      return false;
  }
  const curve = Math.min(
    12,
    Math.max(tolerance.minCurve, length * tolerance.curve),
  );
  return (
    frechet(expected, drawn) <= curve &&
    expected.filter((point) =>
      drawn.some((sample) => distance(point, sample) <= curve * 0.8),
    ).length >=
      sampleCount * tolerance.coverage
  );
}
