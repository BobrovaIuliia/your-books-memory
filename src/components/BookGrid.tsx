import { BookCard } from './BookCard';
import type { BookListItem } from '@/lib/types';

// Ported as-is from src/components/BookGrid.tsx (no Next-specific APIs used).
export function BookGrid({ books }: { books: BookListItem[] }) {
  if (books.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Ничего не найдено. Попробуйте изменить запрос или фильтры.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
