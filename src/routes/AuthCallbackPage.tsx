import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { setAccessToken } from '@/lib/auth';
import { useAuth } from '@/context/AuthContext';

// Landing page after the Google/Yandex OAuth round-trip: the backend
// redirects the whole browser here with either ?accessToken=... (success)
// or ?error=... (failure) in the query string.
export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const token = searchParams.get('accessToken');
    const errorParam = searchParams.get('error');

    if (token) {
      setAccessToken(token);
      void refreshUser().finally(() => navigate('/', { replace: true }));
    } else {
      setError(errorParam ?? 'Не удалось войти.');
    }
  }, [searchParams, navigate, refreshUser]);

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-12 text-center">
      <Helmet>
        <title>Вход</title>
      </Helmet>
      {error ? (
        <div className="flex flex-col gap-4">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Ошибка входа: {error}
          </p>
          <Link to="/login" className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-50">
            Вернуться ко входу
          </Link>
        </div>
      ) : (
        <p className="text-sm text-zinc-500 dark:text-zinc-400" role="status">
          Входим…
        </p>
      )}
    </div>
  );
}
