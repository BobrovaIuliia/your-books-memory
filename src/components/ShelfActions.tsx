import { useState } from 'react';

const STATUSES = [
  { value: 'want', label: 'Хочу прочитать' },
  { value: 'reading', label: 'Читаю' },
  { value: 'read', label: 'Прочитано' },
  { value: 'dropped', label: 'Бросил(а)' },
] as const;

// Ported as-is from src/components/ShelfActions.tsx — deliberately kept a
// stub here too. Личного кабинета ещё нет (docs/tasks/01-catalog.md,
// раздел 3) — по клику только предлагаем войти. Реальные действия появятся
// на этапе 3.
export function ShelfActions() {
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Отметить книгу</p>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <button
            key={status.value}
            type="button"
            onClick={() => setShowPrompt(true)}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-600 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50 dark:hover:text-zinc-50"
          >
            {status.label}
          </button>
        ))}
      </div>
      {showPrompt && (
        <p className="text-sm text-amber-600 dark:text-amber-400" role="status">
          Чтобы отмечать книги на полке, войдите в аккаунт — вход появится на следующем этапе.
        </p>
      )}
    </div>
  );
}
