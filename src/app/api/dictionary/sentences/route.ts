import { ProviderError } from "@/src/lib/api/http-client";
import { normalizeQuery, QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import { getExampleSentences } from "@/src/services/sentences/sentences-service";

export async function GET(request: Request) {
  const word = normalizeQuery(
    new URL(request.url).searchParams.get("word") ?? "",
  );
  if (
    !word ||
    word.length > QUERY_MAX_LENGTH ||
    !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word)
  ) {
    return Response.json({ error: "Enter a Japanese word." }, { status: 400 });
  }

  try {
    return Response.json({
      sentences: await getExampleSentences(word, request.signal),
    });
  } catch (error) {
    const rateLimited = error instanceof ProviderError && error.status === 429;
    return Response.json(
      {
        error: rateLimited
          ? "Tatoeba is busy. Try again shortly."
          : "Examples are temporarily unavailable.",
      },
      { status: rateLimited ? 429 : 503 },
    );
  }
}
