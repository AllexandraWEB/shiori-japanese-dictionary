import { decodeRouteSegment } from "@/src/lib/japanese/query";
import { singleKanji } from "@/src/lib/japanese/normalize";
import { searchDictionary } from "@/src/services/dictionary/dictionary-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ character: string }> },
) {
  const { character: segment } = await params;
  const character = decodeRouteSegment(segment);
  const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
  if (!singleKanji.test(character) || !Number.isSafeInteger(page) || page < 1)
    return Response.json(
      { error: "Invalid compound search." },
      { status: 400 },
    );
  try {
    const result = await searchDictionary(`*${character}*`, page);
    const entries = result.entries.flatMap((entry) => {
      const form = entry.forms.find(
        ({ word }) => word !== character && word.includes(character),
      );
      return form
        ? [
            {
              ...form,
              id: entry.id,
              definition: entry.senses[0]?.definitions.join(", "),
            },
          ]
        : [];
    });
    return Response.json({ entries, hasNextPage: result.hasNextPage });
  } catch {
    return Response.json(
      { error: "Compounds temporarily unavailable." },
      { status: 503 },
    );
  }
}
