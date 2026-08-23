type SearchInputProps = {
  defaultValue?: string;
  hiddenParams: Record<string, string | undefined>;
};

// Ported as-is from src/components/SearchInput.tsx — no Next-specific APIs.
// Обычная GET-форма без JS: фильтры, кроме q, переносятся скрытыми полями,
// чтобы новый поисковый запрос не сбрасывал уже выбранные category/year/sort.
// Note: this plain <form method="GET"> triggers a full browser navigation
// (not an SPA transition) in both the original Next.js app and here — that
// behavior is unchanged by the port, since neither app intercepts native
// form submits.
export function SearchInput({ defaultValue, hiddenParams }: SearchInputProps) {
  return (
    <form action="/books" method="GET" role="search" className="flex w-full gap-2">
      {Object.entries(hiddenParams).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Название или автор…"
        aria-label="Поиск по каталогу"
        className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
      <button
        type="submit"
        className="shrink-0 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Искать
      </button>
    </form>
  );
}
