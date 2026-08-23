import { Link, useLoaderData } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getRandomBooks } from '@/lib/api';
import type { BookListItem } from '@/lib/types';
import { SearchInput } from '@/components/SearchInput';
import { BookGrid } from '@/components/BookGrid';

// Ported from src/app/page.tsx. Next's `connection()` call (opts the page
// out of static rendering so `ORDER BY random()` gives a fresh set on every
// request) has no meaning client-side — every loader run here already fetches
// fresh. See lib/api.ts#getRandomBooks for how the random-subset behavior
// itself is approximated without a dedicated backend endpoint.
export async function homeLoader(): Promise<{ randomBooks: BookListItem[] }> {
  const randomBooks = await getRandomBooks(12);
  return { randomBooks };
}

export function HomePage() {
  const { randomBooks } = useLoaderData() as { randomBooks: BookListItem[] };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <Helmet>
        <title>Полка читателя</title>
        <meta
          name="description"
          content="Ведите полку прочитанных книг, ставьте оценки от 1 до 10 и находите новые издания в каталоге из 6 234 книг."
        />
      </Helmet>

      <section className="mb-12 flex flex-col items-center gap-6 text-center">
        <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Личный кабинет читателя
        </h1>
        <p className="max-w-xl text-zinc-600 dark:text-zinc-400">
          Ведите полку прочитанных книг, ставьте оценки от 1 до 10 и находите новые издания в
          каталоге из 6 234 книг.
        </p>
        <div className="w-full max-w-xl">
          <SearchInput hiddenParams={{}} />
        </div>
      </section>

      {/* Рейтинги «Сейчас читают» и «Топ по оценкам» появятся на этапе 4 (docs/SPEC.md, раздел 7) */}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Случайные книги</h2>
          <Link
            to="/books"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            Весь каталог →
          </Link>
        </div>
        <BookGrid books={randomBooks} />
      </section>
    </div>
  );
}
