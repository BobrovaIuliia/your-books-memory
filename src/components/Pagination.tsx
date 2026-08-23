import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { withParams, type SearchParamsInput } from '@/lib/url';

type PaginationProps = {
  page: number;
  limit: number;
  total: number;
  searchParams: SearchParamsInput;
};

// Ported from src/components/Pagination.tsx: next/link -> react-router Link.
export function Pagination({ page, limit, total, searchParams }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (totalPages <= 1) return null;

  const prevHref = page > 1 ? withParams('/books', searchParams, { page: String(page - 1) }) : null;
  const nextHref = page < totalPages ? withParams('/books', searchParams, { page: String(page + 1) }) : null;

  return (
    <nav className="flex items-center justify-center gap-4 py-8" aria-label="Пагинация">
      <PageLink href={prevHref}>Назад</PageLink>
      <span className="text-sm text-zinc-600 dark:text-zinc-400">
        {page} из {totalPages}
      </span>
      <PageLink href={nextHref}>Далее</PageLink>
    </nav>
  );
}

function PageLink({ href, children }: { href: string | null; children: ReactNode }) {
  if (!href) {
    return (
      <span className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-400 dark:border-zinc-800 dark:text-zinc-600">
        {children}
      </span>
    );
  }
  return (
    <Link
      to={href}
      className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50 dark:hover:text-zinc-50"
    >
      {children}
    </Link>
  );
}
