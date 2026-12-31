export const QUERY_MAX_LENGTH = 100;

export function normalizeQuery(value: string) {
  return value.trim().replace(/\s+/gu, " ").normalize("NFC");
}

export function decodeRouteSegment(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
