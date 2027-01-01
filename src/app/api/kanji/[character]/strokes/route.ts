import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { getKanjiStrokes } from "@/src/services/kanji/kanji-strokes-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ character: string }> },
) {
  try {
    const { character: segment } = await params;
    const character = decodeRouteSegment(segment);
    const variant =
      new URL(request.url).searchParams.get("variant") ?? undefined;
    const data = await getKanjiStrokes(character, variant);
    return data
      ? Response.json(data)
      : Response.json({ error: "Stroke paths unavailable." }, { status: 404 });
  } catch {
    return Response.json(
      { error: "Stroke data temporarily unavailable." },
      { status: 503 },
    );
  }
}
