import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layout/RootLayout';
import { HomePage, homeLoader } from '@/routes/HomePage';
import { BooksPage, booksLoader } from '@/routes/BooksPage';
import { BookDetailPage, bookDetailLoader } from '@/routes/BookDetailPage';
import { NotFoundPage } from '@/routes/NotFoundPage';

// Mirrors the 3 pages of the original Next.js app router tree:
//   src/app/page.tsx           -> "/"
//   src/app/books/page.tsx     -> "/books"
//   src/app/books/[id]/page.tsx -> "/books/:id"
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
    ],
  },
]);
