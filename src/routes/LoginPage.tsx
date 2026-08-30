import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/context/AuthContext';
import { AuthApiError, googleLoginUrl, yandexLoginUrl } from '@/lib/auth';

const inputClassName =
  'rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50';
const providerLinkClassName =
  'rounded-md border border-zinc-300 px-4 py-2 text-center text-sm font-medium text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50 dark:hover:text-zinc-50';

// Три способа входа (docs/SPEC.md §3, §6): Google и Яндекс сверху как
// обычные ссылки на бэкенд-редирект, разделитель, форма email/пароль снизу.
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof AuthApiError && err.status === 401) {
        setError('Неверный email или пароль.');
      } else {
        setError('Не удалось войти. Попробуйте ещё раз.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-12 sm:px-6">
      <Helmet>
        <title>Вход</title>
      </Helmet>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Вход</h1>

      <div className="flex flex-col gap-2">
        <a href={googleLoginUrl()} className={providerLinkClassName}>
          Войти через Google
        </a>
        <a href={yandexLoginUrl()} className={providerLinkClassName}>
          Войти через Яндекс
        </a>
      </div>

      <div className="flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500">
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        или
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Пароль
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClassName}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isSubmitting ? 'Входим…' : 'Войти'}
        </button>
      </form>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Нет аккаунта?{' '}
        <Link to="/register" className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
}
