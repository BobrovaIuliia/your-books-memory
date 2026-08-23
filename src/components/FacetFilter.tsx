import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { withParams, type SearchParamsInput } from '@/lib/url';
import type { CategoryFacet } from '@/lib/types';

type FacetFilterProps = {
  facets: CategoryFacet[];
  activeCategory?: string;
  searchParams: SearchParamsInput;
};

// Ported from src/components/FacetFilter.tsx: `'use client'` directive
// dropped (not meaningful in a plain SPA), next/navigation's useRouter ->
// react-router's useNavigate.
export function FacetFilter({ facets, activeCategory, searchParams }: FacetFilterProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  function selectCategory(value: string | null) {
    navigate(withParams('/books', searchParams, { category: value, page: null }));
    setIsOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="mb-3 flex w-full items-center justify-between rounded-md border border-zinc-300 px-3 py-2 text-sm sm:hidden dark:border-zinc-700"
      >
        <span>Фильтры{activeCategory ? ` · ${activeCategory}` : ''}</span>
        <span aria-hidden>{isOpen ? '▲' : '▼'}</span>
      </button>
      <div className={`${isOpen ? 'block' : 'hidden'} sm:block`}>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">Категории</legend>
          <button type="button" onClick={() => selectCategory(null)} className={optionClass(!activeCategory)}>
            <span>Все категории</span>
          </button>
          {facets.map((facet) => (
            <button
              key={facet.value}
              type="button"
              onClick={() => selectCategory(facet.value)}
              className={optionClass(activeCategory === facet.value)}
            >
              <span>{facet.value}</span>
              <span className="text-xs opacity-70">{facet.count}</span>
            </button>
          ))}
        </fieldset>
      </div>
    </div>
  );
}

function optionClass(active: boolean): string {
  return `flex items-center justify-between gap-2 rounded px-2 py-1 text-left text-sm transition ${
    active
      ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
  }`;
}
