import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { singleKanji } from "@/src/lib/japanese/normalize";
import { getKanji } from "@/src/services/kanji/kanji-service";
import { getKanjiStrokes } from "@/src/services/kanji/kanji-strokes-service";

import { getKanjiReference } from "@/src/services/kanji/kanji-reference-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ character: string }> },
) {
  const { character: segment } = await params;
  const character = decodeRouteSegment(segment);
  if (!singleKanji.test(character))
    return Response.json({ error: "Enter one kanji." }, { status: 400 });
  const [metadata, strokes, supplemental] = await Promise.allSettled([
    getKanji(character, request.signal),
    getKanjiStrokes(character),
    getKanjiReference(character),
  ]);
  const reference =
    supplemental.status === "fulfilled" ? supplemental.value : null;
  return Response.json({
    metadata: metadata.status === "fulfilled" ? metadata.value : null,
    strokes: strokes.status === "fulfilled" ? strokes.value : null,
    radical: reference?.radical,
    internationalReadings: reference?.readings,
    videoEnabled: Boolean(
      reference?.videoName || process.env.KANJI_ALIVE_API_KEY,
    ),
  });
}
