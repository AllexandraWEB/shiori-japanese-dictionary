import { getDictionaryEntry } from "@/src/services/dictionary/dictionary-service";
import { getPronunciations } from "@/src/lib/japanese/pronunciation";
import { resolveWordFurigana } from "@/src/lib/japanese/word-furigana";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  try {
    const entry = await getDictionaryEntry(
      id,
      query.get("q") ?? "",
      Number(query.get("page")) || 1,
      query.get("word") ?? "",
    );
    if (!entry)
      return Response.json({ error: "Entry not found." }, { status: 404 });
    if (!query.has("reading")) return Response.json(entry);
    const word = query.get("form") ?? entry.word;
    const reading = query.get("reading") ?? "";
    if (
      !entry.forms.some(
        (form) => form.word === word && form.reading === reading,
      )
    )
      return Response.json(
        { error: "Reading not found for this form." },
        { status: 404 },
      );
    const [furigana, audioSources] = await Promise.all([
      resolveWordFurigana(word, reading),
      getPronunciations(word, reading),
    ]);
    return Response.json({
      word,
      reading,
      furigana: furigana.segments,
      audioSources,
    });
  } catch {
    return Response.json(
      { error: "Dictionary entry temporarily unavailable." },
      { status: 503 },
    );
  }
}
