import { Link, Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/context/AuthContext';

// Ported from src/app/layout.tsx: the <html>/<body> shell and font loading
// are dropped (index.html + system font stack cover that in a Vite SPA —
// see src/index.css). The default document title/description that Next set
// via the `metadata` export is reproduced with react-helmet-async so it
// still applies whenever a route doesn't override it, though it renders
// client-side rather than in the server response head (see note in
// BookDetailPage.tsx).
export function RootLayout() {
  const { user, isLoading, logout } = useAuth();

  return (
    <div className="flex min-h-full flex-col">
      <Helmet defaultTitle="BooksApp — полка читателя" titleTemplate="%s — BooksApp">
        <meta
          name="description"
          content="Личный кабинет читателя: полка прочитанных книг, оценки, публичные рейтинги."
        />
      </Helmet>
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            BooksApp
          </Link>
          <nav className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <Link to="/books" className="hover:text-zinc-900 dark:hover:text-zinc-50">
              Каталог
            </Link>
            {!isLoading &&
              (user ? (
                <>
                  <Link to="/settings" className="hover:text-zinc-900 dark:hover:text-zinc-50">
                    {user.displayName ?? user.email}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="hover:text-zinc-900 dark:hover:text-zinc-50"
                  >
                    Выйти
                  </button>
                </>
              ) : (
                <Link to="/login" className="hover:text-zinc-900 dark:hover:text-zinc-50">
                  Войти
                </Link>
              ))}
          </nav>
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}
