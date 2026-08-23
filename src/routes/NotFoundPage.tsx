import { Link, useRouteError } from 'react-router-dom';

// No direct Next.js equivalent to port from — the original relied on
// notFound() + Next's app-router not-found boundary. This is the SPA's
// errorElement for the /books/:id route (and a general-purpose fallback).
export function NotFoundPage() {
  const error = useRouteError();
  console.error(error);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Страница не найдена</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Такой книги нет в каталоге, либо страница не существует.
      </p>
      <Link to="/books" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
        Вернуться в каталог →
      </Link>
    </div>
  );
}
