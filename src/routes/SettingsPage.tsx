import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/context/AuthContext';
import { AuthApiError, deleteAccount, updatePassword } from '@/lib/auth';

const inputClassName =
  'rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50';

// Protected page (wrapped in <ProtectedRoute> by the router). Имя, привязанные
// провайдеры, установка/смена пароля (форма адаптируется по hasPassword),
// удаление аккаунта с подтверждением (docs/tasks/02-auth.md §4).
export function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ProtectedRoute never renders this page without a user, but guard anyway
  // for type-safety and to survive a mid-session logout.
  if (!user) return null;

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError('Пароль должен быть не короче 8 символов.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await updatePassword({
        currentPassword: user.hasPassword ? currentPassword : undefined,
        newPassword,
      });
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      await refreshUser();
    } catch (err) {
      setPasswordError(
        err instanceof AuthApiError && err.status === 401
          ? 'Текущий пароль неверен.'
          : 'Не удалось сохранить пароль. Попробуйте ещё раз.',
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccount();
      await logout();
      navigate('/', { replace: true });
    } catch {
      setDeleteError('Не удалось удалить аккаунт. Попробуйте ещё раз.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-10 px-4 py-12 sm:px-6">
      <Helmet>
        <title>Настройки</title>
      </Helmet>

      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Настройки</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{user.displayName ?? user.email}</p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Способы входа</h2>
        <ul className="flex flex-wrap gap-2">
          {user.providers.map((provider) => (
            <li
              key={provider}
              className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {provider}
            </li>
          ))}
          {user.hasPassword && (
            <li className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              пароль
            </li>
          )}
          {user.providers.length === 0 && !user.hasPassword && (
            <li className="text-sm text-zinc-500 dark:text-zinc-400">Нет привязанных способов входа</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {user.hasPassword ? 'Смена пароля' : 'Задать пароль'}
        </h2>
        <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
          {user.hasPassword && (
            <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
              Текущий пароль
              <input
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={inputClassName}
              />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
            Новый пароль
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={inputClassName}
            />
          </label>

          {passwordError && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {passwordError}
            </p>
          )}
          {passwordSuccess && (
            <p role="status" className="text-sm text-green-600 dark:text-green-400">
              Пароль сохранён.
            </p>
          )}

          <button
            type="submit"
            disabled={isSavingPassword}
            className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {isSavingPassword ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-red-600 dark:text-red-400">Удаление аккаунта</h2>
        {!confirmingDelete ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:border-red-600 dark:border-red-800 dark:text-red-400"
          >
            Удалить аккаунт
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Это действие необратимо. Полка и оценки будут удалены вместе с аккаунтом. Подтвердите удаление.
            </p>
            {deleteError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? 'Удаляем…' : 'Да, удалить аккаунт'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={isDeleting}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
