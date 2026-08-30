import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layout/RootLayout';
import { HomePage, homeLoader } from '@/routes/HomePage';
import { BooksPage, booksLoader } from '@/routes/BooksPage';
import { BookDetailPage, bookDetailLoader } from '@/routes/BookDetailPage';
import { LoginPage } from '@/routes/LoginPage';
import { RegisterPage } from '@/routes/RegisterPage';
import { AuthCallbackPage } from '@/routes/AuthCallbackPage';
import { SettingsPage } from '@/routes/SettingsPage';
import { NotFoundPage } from '@/routes/NotFoundPage';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Mirrors the pages of the original Next.js app router tree (docs/tasks/
// 02-auth.md), adapted to react-router paths instead of the Next.js
// `(auth)` route group / file-based routes:
//   src/app/page.tsx              -> "/"
//   src/app/books/page.tsx        -> "/books"
//   src/app/books/[id]/page.tsx   -> "/books/:id"
//   src/app/(auth)/login/page.tsx -> "/login"
//   src/app/(auth)/register/...   -> "/register"
//   (OAuth redirect landing)      -> "/auth/callback"
//   src/app/settings/page.tsx     -> "/settings" (protected)
// using react-router's data-loader pattern so data-fetching stays colocated
// with each route, same as the server-fetch-per-page pattern in the
// original.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage />, loader: homeLoader },
      { path: 'books', element: <BooksPage />, loader: booksLoader },
      { path: 'books/:id', element: <BookDetailPage />, loader: bookDetailLoader },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'auth/callback', element: <AuthCallbackPage /> },
      {
        path: 'settings',
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
