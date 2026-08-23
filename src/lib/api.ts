import type { SearchBooksQuery } from './validation';
import type { BookDetail, BookListItem, SearchBooksResult } from './types';

// Base URL of the REST API, served by the NestJS backend (books-app-backend,
// separate repo) — see .env.example.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new ApiError(res.status, body || res.statusText);
  }
  return (await res.json()) as T;
}

// Mirrors GET /api/books (src/app/api/books/route.ts), which wraps
// lib/db/books.ts#searchBooks. Query params match searchBooksQuerySchema.
export async function searchBooks(query: Partial<SearchBooksQuery>): Promise<SearchBooksResult> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return getJson<SearchBooksResult>(`/books${qs ? `?${qs}` : ''}`);
}

// Mirrors GET /api/books/[id] (src/app/api/books/[id]/route.ts). Returns
// null on 404 instead of throwing, matching lib/db/books.ts#getBook's shape.
export async function getBook(id: string): Promise<BookDetail | null> {
  try {
    return await getJson<BookDetail>(`/books/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

// Mirrors GET /api/works/[key]/books (src/app/api/works/[key]/books/route.ts).
// That endpoint returns *all* editions of a work (no exclusion filter), so we
// filter out the current book id client-side to match the original
// getSiblingEditions(workKey, excludeId) behavior.
export async function getSiblingEditions(workKey: string, excludeId: string): Promise<BookListItem[]> {
  const data = await getJson<{ items: BookListItem[] }>(`/works/${encodeURIComponent(workKey)}/books`);
  return data.items.filter((item) => item.id !== excludeId);
}

// NOTE — faithful-porting compromise: the original home page called
// getRandomBooks(12) directly against Postgres via `ORDER BY random()`
// (src/lib/db/books.ts). There is no dedicated "/api/random" (or similar)
// REST endpoint exposing that query, and this task's contract is limited to
// the three existing route handlers (books, books/[id], works/[key]/books).
// We approximate "a fresh random subset on every visit" by picking a random
// page of `limit` books out of the full catalog via the existing /api/books
// endpoint. This is a page-level random sample (page granularity), not the
// original's true per-row random sample — the closest faithful behavior
// achievable without adding a new backend endpoint.
export async function getRandomBooks(limit = 12): Promise<BookListItem[]> {
  const first = await searchBooks({ page: 1, limit });
  const totalPages = Math.max(1, Math.ceil(first.total / limit));
  if (totalPages <= 1) return first.items;
  const randomPage = Math.floor(Math.random() * totalPages) + 1;
  if (randomPage === 1) return first.items;
  const result = await searchBooks({ page: randomPage, limit });
  return result.items;
}

// Facets are not a standalone endpoint — /api/books already returns them
// bundled in `result.facets` (see SearchBooksResult), so a separate
// getFacets() isn't needed to match the current API contract.

export { ApiError };
