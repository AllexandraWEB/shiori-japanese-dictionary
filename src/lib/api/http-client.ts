import "server-only";
import type { ZodType } from "zod";

export class ProviderError extends Error {
  constructor(
    public readonly status: number,
    options?: ErrorOptions,
  ) {
    super(`Dictionary data provider returned status ${status}`, options);
  }
}

interface RequestOptions {
  revalidate?: number;
  signal?: AbortSignal;
}

export async function fetchProvider<T>(
  url: URL,
  schema: ZodType<T>,
  { revalidate, signal }: RequestOptions = {},
): Promise<T> {
  const temporary = new Set([408, 429, 500, 502, 503, 504]);

  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    let response: Response;
    try {
      const timeout = AbortSignal.timeout(3500);
      response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "Shiori Japanese Dictionary prototype",
        },
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        ...(revalidate ? { next: { revalidate } } : { cache: "no-store" }),
      });
    } catch (error) {
      signal?.throwIfAborted();
      if (attempt === 0) continue;
      throw new ProviderError(503, { cause: error });
    }

    if (response.ok) {
      try {
        return schema.parse(await response.json());
      } catch (error) {
        signal?.throwIfAborted();
        throw new ProviderError(502, { cause: error });
      }
    }

    const retryAfter = response.headers.get("retry-after");
    const seconds = Number(retryAfter);
    const delay =
      retryAfter === null
        ? 250
        : Number.isFinite(seconds)
          ? seconds * 1000
          : Date.parse(retryAfter) - Date.now();
    await response.body?.cancel();

    if (
      attempt > 0 ||
      !temporary.has(response.status) ||
      (response.status === 429 && retryAfter === null) ||
      !Number.isFinite(delay) ||
      delay > 1000
    ) {
      throw new ProviderError(response.status);
    }
    await new Promise((resolve) => setTimeout(resolve, Math.max(delay, 250)));
  }
}
