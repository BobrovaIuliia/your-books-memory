import { useLoaderData, type LoaderFunctionArgs } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { searchBooksQuerySchema, type SearchBooksQuery } from '@/lib/validation';
import { searchBooks } from '@/lib/api';
import type { SearchBooksResult } from '@/lib/types';
import type { SearchParamsInput } from '@/lib/url';
import { SearchInput } from '@/components/SearchInput';
import { FacetFilter } from '@/components/FacetFilter';
import { BookGrid } from '@/components/BookGrid';
import { Pagination } from '@/components/Pagination';

type LoaderData = {
  result: SearchBooksResult;
  query: SearchBooksQuery;
  rawParams: SearchParamsInput;
};

// Ported from src/app/books/page.tsx. Next's `searchParams` prop is replaced
// with react-router's loader `request.url`; the rest of the parse/fetch flow
// (validate with searchBooksQuerySchema, fall back to {page:1, limit:24} on
// failure, fetch via the API) is unchanged.
export async function booksLoader({ request }: LoaderFunctionArgs): Promise<LoaderData> {
  const url = new URL(request.url);
  const rawParams: SearchParamsInput = Object.fromEntries(url.searchParams);
  const parsed = searchBooksQuerySchema.safeParse(rawParams);
  const query: SearchBooksQuery = parsed.success ? parsed.data : { page: 1, limit: 24 };

  const result = await searchBooks(query);
  return { result, query, rawParams };
}

export function BooksPage() {
  const { result, query, rawParams } = useLoaderData() as LoaderData;

  const hiddenParams: Record<string, string | undefined> = {
    category: query.category,
    author: query.author,
    yearFrom: query.yearFrom?.toString(),
    yearTo: query.yearTo?.toString(),
    sort: query.sort,
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Helmet>
        <title>Каталог</title>
        <meta
          name="description"
          content="Поиск и фильтры по каталогу изданий: 6 234 книги, поиск по названию и автору, фильтр по категориям."
        />
      </Helmet>

      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Каталог</h1>

      <div className="mb-6">
        <SearchInput defaultValue={query.q} hiddenParams={hiddenParams} />
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[200px_1fr]">
        <aside>
          <FacetFilter facets={result.facets.categories} activeCategory={query.category} searchParams={rawParams} />
        </aside>

        <div>
          <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">Найдено: {result.total}</p>
          <BookGrid books={result.items} />
          <Pagination page={result.page} limit={result.limit} total={result.total} searchParams={rawParams} />
        </div>
      </div>
    </div>
  );
}
