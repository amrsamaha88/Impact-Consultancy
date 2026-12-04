/// Models occasionally wrap JSON in markdown fences despite instructions
/// not to. Strip those, then parse — return null (never throw) so
/// callers can fall back to "send to admin review" rather than crash the
/// pipeline on one bad response.
export function parseJsonResponse<T>(text: string): T | null {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
