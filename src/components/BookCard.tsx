import { Link } from 'react-router-dom';
import { CoverImage } from './CoverImage';
import type { BookListItem } from '@/lib/types';

// Ported from src/components/BookCard.tsx: next/link -> react-router Link.
export function BookCard({ book }: { book: BookListItem }) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="relative aspect-[2/3] w-full bg-zinc-100 dark:bg-zinc-800">
        <CoverImage
          coverUrl={book.coverUrl}
          sourceImageUrl={book.sourceImageUrl}
          alt={book.title}
          fill
          sizes="(min-width: 1024px) 200px, (min-width: 640px) 25vw, 45vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">{book.title}</h3>
        {book.author && <p className="line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">{book.author}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{book.year ?? '—'}</span>
          {book.publisher && <span className="line-clamp-1 max-w-[60%] text-right">{book.publisher}</span>}
        </div>
      </div>
    </Link>
  );
}
