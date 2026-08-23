// Ported as-is from src/lib/url.ts (root Next.js app) — framework-agnostic,
// no changes needed for the SPA.

export type SearchParamsInput = Record<string, string | string[] | undefined>;

// null в overrides удаляет ключ, строка — устанавливает значение.
export function withParams(
  pathname: string,
  current: SearchParamsInput,
  overrides: Record<string, string | null>,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(current)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) params.append(key, v);
    } else {
      params.set(key, value);
    }
  }

  for (const [key, value] of Object.entries(overrides)) {
    if (value === null) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
