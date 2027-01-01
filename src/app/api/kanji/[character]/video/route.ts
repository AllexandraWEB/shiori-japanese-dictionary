import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { singleKanji } from "@/src/lib/japanese/normalize";
import { getKanjiVideo } from "@/src/services/kanji/kanji-video-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ character: string }> },
) {
  const { character: segment } = await params;
  const character = decodeRouteSegment(segment);
  if (!singleKanji.test(character))
    return Response.json({ error: "Enter one kanji." }, { status: 400 });
  try {
    const video = await getKanjiVideo(character, request.signal);
    return video
      ? Response.json(video)
      : Response.json(
          { error: "No Kanji Alive video is available." },
          { status: 404 },
        );
  } catch {
    return Response.json(
      { error: "Kanji Alive is temporarily unavailable." },
      { status: 503 },
    );
  }
}
