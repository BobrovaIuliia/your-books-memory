import { useLoaderData, type LoaderFunctionArgs } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getBook, getSiblingEditions } from '@/lib/api';
import type { BookDetail, BookListItem } from '@/lib/types';
import { CoverImage } from '@/components/CoverImage';
import { BookGrid } from '@/components/BookGrid';
import { ShelfActions } from '@/components/ShelfActions';

type LoaderData = { book: BookDetail; siblings: BookListItem[] };

// Ported from src/app/books/[id]/page.tsx. Next's generateMetadata() (which
// ran server-side and wrote directly into the document <head> before the
// page reached the browser) has no client-only equivalent — search engines
// and link-unfurlers that don't execute JS will not see the title/description/
// OpenGraph tags this route sets. We use react-helmet-async below to at least
// update <title> and the description meta tag client-side after mount, which
// covers browser tabs/history and JS-executing crawlers but is NOT SSR-level
// SEO. This tradeoff is written up separately in an ADR (another task).
export async function bookDetailLoader({ params }: LoaderFunctionArgs): Promise<LoaderData> {
  const id = params.id;
  if (!id) throw new Response('Not Found', { status: 404 });

  const book = await getBook(id);
  if (!book) throw new Response('Not Found', { status: 404 });

  const siblings = book.worksCount > 1 ? await getSiblingEditions(book.workKey, book.id) : [];
  return { book, siblings };
}

export function BookDetailPage() {
  const { book, siblings } = useLoaderData() as LoaderData;

  const title = book.author ? `${book.title} — ${book.author}` : book.title;
  const description =
    book.description ?? `${book.title}${book.author ? `, ${book.author}` : ''}. Издание в каталоге BooksApp.`;
  const cover = book.coverUrl ?? book.sourceImageUrl ?? undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    author: book.author ? { '@type': 'Person', name: book.author } : undefined,
    isbn: book.isbn ?? undefined,
    image: cover,
    description: book.description ?? undefined,
    publisher: book.publisher ? { '@type': 'Organization', name: book.publisher } : undefined,
    numberOfPages: book.pages ?? undefined,
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`/books/${book.id}`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="book" />
        {cover && <meta property="og:image" content={cover} />}
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[280px_1fr]">
        <div className="relative aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
          <CoverImage
            coverUrl={book.coverUrl}
            sourceImageUrl={book.sourceImageUrl}
            alt={book.title}
            fill
            sizes="280px"
            priority
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{book.title}</h1>
            {book.author && <p className="mt-1 text-lg text-zinc-600 dark:text-zinc-400">{book.author}</p>}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            <Field label="Издательство" value={book.publisher} />
            <Field label="Год" value={book.year?.toString()} />
            <Field label="ISBN" value={book.isbn} />
            <Field label="Страниц" value={book.pages?.toString()} />
            <Field label="Возраст" value={book.ageRating} />
            <Field label="Серия" value={book.series} />
          </dl>

          {book.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {book.categories.map((category) => (
                <span
                  key={category}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {category}
                </span>
              ))}
            </div>
          )}

          {book.description && (
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{book.description}</p>
          )}

          <ShelfActions />
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Другие издания</h2>
          <BookGrid books={siblings} />
        </section>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">{label}</dt>
      <dd className="text-zinc-800 dark:text-zinc-200">{value}</dd>
    </div>
  );
}
