import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/context/AuthContext';
import { AuthApiError } from '@/lib/auth';

const inputClassName =
  'rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50';

// Пароль: минимум 8 символов, без выдуманной политики сложности
// (docs/tasks/02-auth.md §4). Подтверждение пароля — только клиентская
// проверка, бэкенду оно не передаётся.
export function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Пароль должен быть не короче 8 символов.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(email, password);
      // Регистрация сразу логинит пользователя, чтобы не заставлять его
      // вводить те же данные ещё раз на отдельном экране входа.
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof AuthApiError && err.status === 409) {
        setError('Этот email уже зарегистрирован.');
      } else if (err instanceof AuthApiError && err.status === 400) {
        setError('Проверьте email и пароль (минимум 8 символов).');
      } else {
        setError('Не удалось зарегистрироваться. Попробуйте ещё раз.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-12 sm:px-6">
      <Helmet>
        <title>Регистрация</title>
      </Helmet>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Регистрация</h1>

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
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClassName}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Подтверждение пароля
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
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
          {isSubmitting ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
        </button>
      </form>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
          Войти
        </Link>
      </p>
    </div>
  );
}
