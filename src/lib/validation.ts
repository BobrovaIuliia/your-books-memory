import { z } from 'zod';

// Duplicated from src/lib/validation/books.ts (root Next.js app) on purpose —
// per task instructions this SPA owns its own copy rather than importing
// across the frontend-vite / src boundary. Keep in sync manually if the API
// contract changes.

const yearSchema = z.coerce.number().int().min(1000).max(2100);

export const searchBooksQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  author: z.string().trim().min(1).optional(),
  yearFrom: yearSchema.optional(),
  yearTo: yearSchema.optional(),
  workKey: z.string().trim().min(1).optional(),
  sort: z.enum(['relevance', 'year_desc', 'title_asc']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  // Лимит не отклоняется, а обрезается до 100 (docs/tasks/01-catalog.md, раздел «Проверка»).
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .default(24)
    .transform((value) => Math.min(value, 100)),
});

export type SearchBooksQuery = z.infer<typeof searchBooksQuerySchema>;
