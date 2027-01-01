import { getDictionaryEntry } from "@/src/services/dictionary/dictionary-service";
import { getExampleSentencePage } from "@/src/services/sentences/sentences-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  const after = query.get("after") ?? undefined;
  if (after && !/^\d+(,\d+)?$/.test(after))
    return Response.json({ error: "Invalid sentence page." }, { status: 400 });
  try {
    const entry = await getDictionaryEntry(
      id,
      query.get("q") ?? "",
      Number(query.get("page")) || 1,
      query.get("word") ?? "",
    );
    const form = query.get("form") ?? entry?.word;
    if (!form || !entry?.forms.some(({ word }) => word === form))
      return Response.json(
        { error: "Dictionary form not found." },
        { status: 404 },
      );
    return Response.json(
      await getExampleSentencePage(form, request.signal, after),
    );
  } catch {
    return Response.json(
      { error: "Examples are temporarily unavailable." },
      { status: 503 },
    );
  }
}
