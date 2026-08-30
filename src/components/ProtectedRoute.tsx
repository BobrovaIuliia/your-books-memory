import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

// Wraps a route element and redirects to /login when there's no
// authenticated session. Reusable for any protected page (settings today,
// the stage-3 shelf pages later).
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-12 text-sm text-zinc-500 dark:text-zinc-400">Загрузка…</div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
