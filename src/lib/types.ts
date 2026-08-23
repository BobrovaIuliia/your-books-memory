// Clean API-response types for the books-app REST contract.
//
// Deliberately NOT copied from src/lib/db/books.ts verbatim: that file's types
// are Prisma-backed and live in the Next.js backend. These are the shapes the
// HTTP API actually returns (see src/app/api/books/route.ts,
// src/app/api/books/[id]/route.ts, src/app/api/works/[key]/books/route.ts),
// which happen to line up closely with the backend types today but are owned
// independently by this SPA.

export type SortOption = 'relevance' | 'year_desc' | 'title_asc';

export type BookListItem = {
  id: string;
  workKey: string;
  isChartFace: boolean;
  title: string;
  author: string | null;
  publisher: string | null;
  series: string | null;
  year: number | null;
  isbn: string | null;
  pages: number | null;
  cover: string | null;
  ageRating: string | null;
  description: string | null;
  categories: string[];
  tags: string[];
  sourceImageUrl: string | null;
  coverUrl: string | null;
  coverUrlSm: string | null;
};

export type BookDetail = BookListItem & { worksCount: number };

export type CategoryFacet = { value: string; count: number };

export type SearchBooksResult = {
  items: BookListItem[];
  total: number;
  page: number;
  limit: number;
  facets: { categories: CategoryFacet[] };
};
