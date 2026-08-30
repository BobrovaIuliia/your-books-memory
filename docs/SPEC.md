# BooksApp — спецификация

> **Это копия.** Файл унаследован из общего монорепозитория `books-app` (архитектура, модель данных, контракт API — общие для всех репозиториев) и скопирован сюда на момент разделения репозиториев. Часть содержимого устарела: раздел 0 («Прочти это до первой строки кода») и структура монолита в разделе 9 описывают сборку единого Next.js-приложения — к этому репозиторию не относится. Актуальную структуру и порядок запуска смотри в `README.md` этого репозитория. Канонический источник этого документа — монорепозиторий `books-app`; правки вносить туда.

Личный кабинет читателя: пользователь ведёт полку прочитанных книг, ставит оценки, видит публичные рейтинги.

Этот файл — источник правды по архитектуре. Задачи по этапам лежат в `docs/tasks/`.
Полный продуктовый бриф для людей — `docs/brief.pdf`, в спорных случаях приоритет у этого файла.

---

## 0. Прочти это до первой строки кода

**Next.js в этом проекте — не тот, который ты знаешь.** Версия 16.3 содержит ломающие изменения относительно обучающих данных. Перед написанием кода читай `node_modules/next/dist/docs/` — конкретный гайд по нужной теме. Это требование из `AGENTS.md`, оно не обсуждается.

**Не додумывай.** Если спецификация чего-то не покрывает — спроси, не изобретай. Особенно это касается схемы БД и контрактов API: они выверены, отклонения ломают более поздние этапы.

**Не меняй решения из раздела 2.** Они приняты заказчиком. Если по ходу работы кажется, что решение неверное, — скажи об этом, но не переделывай молча.

---

## 1. Главная идея, которую нельзя потерять

В приложении две единицы измерения, и путать их нельзя.

**Издание** (`books`) — единица каталога. Одна строка = одна карточка со своим ISBN, обложкой, описанием, издательством. Всего 6 234. Пользователь отмечает на полке именно издание — то, которое держит в руках.

**Произведение** (`work_key`) — единица рейтинга. Совпали название и автор — одна строка в топе. Всего 5 314 групп. У «Дракулы» 12 изданий в каталоге, но одна строка в рейтинге.

Отсюда два следствия, которые проверяются приёмкой:

1. Поиск «Дракула» возвращает **12 отдельных карточек** — каталог не склеивается.
2. В рейтинге «Дракула» занимает **одну строку** — голоса складываются по `work_key`.

И третье, менее очевидное: если пользователь отметит прочитанными три издания «Дракулы», в рейтинг должен попасть **один** его голос. За это отвечает ограничение `UNIQUE (user_id, work_key)`.

---

## 2. Зафиксированные решения

Приняты заказчиком. Не менять.

| Решение | Значение |
|---|---|
| Шкала оценок | целые 1–10 |
| Единица каталога | издание, карточки не склеиваются |
| Единица рейтинга | произведение (название + автор) |
| Профили | приватные, чужих полок нет |
| Вход | email/пароль + Google + Яндекс |
| Обложки | внешние ссылки Shopify CDN, перенос отложен |
| ORM | Prisma |
| БД в разработке | Postgres 16 в Docker |

---

## 3. Стек

| Слой | Что использовать |
|---|---|
| Фронтенд | Vite + React 19, TypeScript 5 (strict), без SSR (см. `docs/adr/0001-frontend-vite-react.md`) |
| Бэкенд | NestJS, отдельный репозиторий `books-app-backend/` (см. `docs/REPO_SPLIT_PLAN.md`) — реализовано |
| UI | React 19.2, TypeScript 5 (strict), Tailwind CSS 4 |
| БД | PostgreSQL 16 + расширения `pg_trgm`, `unaccent` |
| ORM | Prisma — схема, миграции, типы |
| Сырой SQL | `prisma.$queryRaw` — только для полнотекстового поиска и рейтингов |
| Авторизация | Auth.js (next-auth v5): Credentials + Google + Yandex |
| Хеш паролей | argon2 (`@node-rs/argon2`) |
| Валидация входа | zod на каждом Route Handler |
| Тесты | vitest |

Ставить что-то сверх этого списка — только после явного согласования. Никаких UI-китов, никаких state-менеджеров, никаких библиотек для того, что решается тридцатью строками.

**Про Prisma и сырой SQL.** Prisma не умеет materialized views, GIN-индексы и `tsvector` — их создаём вручную в SQL-миграциях (`prisma migrate dev --create-only`, затем правим файл). В `schema.prisma` такие поля помечаются как `Unsupported("tsvector")`. Не пытайся выразить это средствами Prisma, потеряешь день.

---

## 4. Модель данных

Схема выверена. Реализуй как есть; расхождения ломают этапы 3 и 4.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS citext;

-- КАТАЛОГ. Одна строка = одна карточка = одно издание. 6 234 строки.
CREATE TABLE books (
  id            TEXT PRIMARY KEY,        -- ISBN, иначе slug(title)-slug(author)-year
  work_key      TEXT NOT NULL,           -- ключ группировки для рейтингов
  is_chart_face BOOLEAN NOT NULL DEFAULT FALSE,
  title         TEXT NOT NULL,
  author        TEXT,
  publisher     TEXT,
  series        TEXT,
  year          SMALLINT,
  isbn          TEXT,
  pages         INT,
  cover         TEXT,                    -- hardcover | softcover
  age_rating    TEXT,                    -- 0+ | 6+ | 12+ | 16+ | 18+
  description   TEXT,
  categories    TEXT[] NOT NULL DEFAULT '{}',
  tags          TEXT[] NOT NULL DEFAULT '{}',
  source_image_url TEXT,                 -- внешний Shopify CDN, используется сейчас
  cover_url        TEXT,                 -- своё хранилище, NULL до переноса
  cover_url_sm     TEXT,
  search_vector TSVECTOR
);

CREATE INDEX books_work_key_idx   ON books (work_key);
CREATE INDEX books_search_idx     ON books USING GIN (search_vector);
CREATE INDEX books_title_trgm     ON books USING GIN (title gin_trgm_ops);
CREATE INDEX books_author_trgm    ON books USING GIN (author gin_trgm_ops);
CREATE INDEX books_categories_idx ON books USING GIN (categories);
CREATE UNIQUE INDEX books_one_face ON books (work_key) WHERE is_chart_face;

-- Справочник групп. Нужен рейтингам.
CREATE TABLE works (
  key         TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  author      TEXT,
  books_count SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         CITEXT UNIQUE NOT NULL,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  password_hash TEXT,                    -- NULL у чисто-OAuth аккаунтов
  display_name  TEXT,
  avatar_url    TEXT,
  is_public     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE accounts (
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider            TEXT NOT NULL,     -- google | yandex
  provider_account_id TEXT NOT NULL,
  access_token        TEXT,
  refresh_token       TEXT,
  expires_at          BIGINT,
  PRIMARY KEY (provider, provider_account_id)
);

CREATE TYPE shelf_status AS ENUM ('want', 'reading', 'read', 'dropped');

-- ПОЛКА. Пользователь отмечает издание, голосует за произведение.
CREATE TABLE user_books (
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  book_id     TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  work_key    TEXT NOT NULL,
  status      shelf_status NOT NULL,
  rating      SMALLINT CHECK (rating BETWEEN 1 AND 10),
  note        TEXT,
  note_is_public BOOLEAN NOT NULL DEFAULT FALSE,
  started_at  DATE,
  finished_at DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, book_id),
  CONSTRAINT one_vote_per_work UNIQUE (user_id, work_key)
);

CREATE INDEX user_books_work_status_idx ON user_books (work_key, status);
CREATE INDEX user_books_updated_idx     ON user_books (updated_at DESC);

-- История статусов: рейтинг «сейчас читают» и защита от накрутки.
CREATE TABLE status_events (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL,
  work_key   TEXT NOT NULL,
  status     shelf_status NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX status_events_recent_idx ON status_events (work_key, created_at DESC);

-- Агрегация для рейтингов. Обновляется раз в 10 минут.
CREATE MATERIALIZED VIEW work_stats AS
SELECT
  w.key                                             AS work_key,
  COUNT(*) FILTER (WHERE ub.status = 'reading')     AS reading_now,
  COUNT(*) FILTER (WHERE ub.status = 'read')        AS read_total,
  COUNT(*) FILTER (WHERE ub.status = 'want')        AS want_total,
  COUNT(ub.rating)                                  AS ratings_count,
  AVG(ub.rating)::NUMERIC(4,2)                      AS rating_avg
FROM works w LEFT JOIN user_books ub ON ub.work_key = w.key
GROUP BY w.key;

CREATE UNIQUE INDEX work_stats_key ON work_stats (work_key);  -- нужен для CONCURRENTLY
```

### Почему `work_key` продублирован в `user_books`

Чтобы ограничение `UNIQUE (user_id, work_key)` работало на уровне БД, а не триггером. Триггер на горячей таблице — источник блокировок и гонок.

Плата за это: при смене `book_id` нужно обновить и `work_key`. Закрывается триггером `BEFORE INSERT OR UPDATE`, который подтягивает значение из `books`. Полагаться на то, что приложение не забудет, нельзя.

---

## 5. Правила нормализации и импорта

### Ключ группировки `work_key`

```ts
function normalize(s: string | null): string {
  if (!s) return '';
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^0-9a-zа-я]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

// work_key = normalize(title) + '|' + normalize(author)
// У книг без автора вторая часть пустая — коллизий в данных нет, проверено.
```

Проверочные числа: на файле `data/fiction-books.json` эта функция даёт **ровно 5 314 групп** из 6 234 записей. Если получилось другое число — функция реализована неверно. Без нормализации получается 5 363, это неправильный результат.

### Идентификатор карточки

ISBN, если он есть и не занят. Известен один дубль (`9785604267516`, две записи) и две записи без ISBN — для них `slug(title)-slug(author)-year`, при коллизии числовой суффикс.

### Валидация полей

| Поле | Правило |
|---|---|
| `year` | `parseInt`, диапазон 1000–2100, иначе `NULL` |
| `pages` | `parseInt`, диапазон 1–5000, иначе `NULL`. В данных есть `"3.2x13.5x21"` |
| `age_rating` | белый список `0+ 6+ 12+ 16+ 18+`, иначе `NULL`. В данных есть `"2026"` и `"15+"` |
| `cover` | `hardcover` / `softcover`, иначе `NULL` |
| `description` | пустая строка → `NULL` |

Невалидное значение пишем в `NULL` и в лог. Импорт не должен падать из-за одной битой записи.

### Стоп-лист тегов

Выбросить полностью:

```
sale, sale_10, sale_20, sale_30, sale_adult, hide books,
age2 … age15, Новинка, 50 бестселлеров
```

Правило: убираем всё, что целиком в латинице нижнего регистра, плюс явный список кириллических. Для фасетов и фильтров в интерфейсе использовать **`categories`** (13 чистых значений), а не `tags`.

### Выбор `is_chart_face`

Один представитель на группу, по убыванию приоритета: есть `images[0]` → есть `description` (берётся самое длинное) → больший `year` → заполнен `pages`. Проставляется на импорте, не считается на лету.

### Идемпотентность

Повторный запуск импорта не создаёт дублей и **не трогает `user_books`**. Реализуй через upsert по `id`.

---

## 6. Контракт API

Route Handlers в `src/app/api/`. Все входные данные валидируются zod. Пагинация везде, `limit` ≤ 100.

| Метод и путь | Доступ | Назначение |
|---|---|---|
| `GET /api/books` | публично | Каталог и поиск: `q`, `category`, `author`, `yearFrom`, `yearTo`, `workKey`, `sort`, `page`, `limit` |
| `GET /api/books/:id` | публично | Карточка издания + агрегаты по произведению + свой статус |
| `GET /api/works/:key/books` | публично | Другие издания произведения |
| `GET /api/charts/reading` | публично | «Сейчас читают»: `period`, `category`, `limit` |
| `GET /api/charts/rated` | публично | Топ по оценкам: `period`, `category`, `limit` |
| `POST /api/auth/register` | публично | Регистрация по email |
| `GET/POST /api/auth/[...nextauth]` | публично | Auth.js: Credentials, Google, Yandex |
| `GET /api/me` | авторизован | Профиль и привязанные провайдеры |
| `GET /api/me/shelf` | авторизован | Полка: `status`, `sort`, `page` |
| `PUT /api/me/shelf/:bookId` | авторизован | Upsert записи |
| `DELETE /api/me/shelf/:bookId` | авторизован | Убрать с полки |
| `GET /api/me/stats` | авторизован | Личная статистика |

### Правила `PUT /api/me/shelf/:bookId`

Тело: `{status, rating?, note?, startedAt?, finishedAt?, replace?}`.

- Идемпотентен, делает upsert.
- Каждая смена статуса пишет строку в `status_events`.
- Переход в `reading` проставляет `started_at`, если пусто. Переход в `read` — `finished_at`, если пусто.
- `rating` разрешён только при статусе `read` или `dropped`. Иначе 400.
- `rating` вне 1–10 или дробный — 400.

**Конфликт изданий.** Если запись нарушает `UNIQUE (user_id, work_key)` — на полке уже лежит другое издание той же книги. Возвращаем **409**:

```json
{ "error": "work_already_on_shelf", "bookId": "978...", "title": "Дракула" }
```

`bookId` — то издание, которое уже на полке. Повторный запрос с `replace: true` переносит `book_id` в существующей записи, сохраняя статус, оценку, заметку и даты. Новую строку при этом не создаём.

### Коды ответов

`400` — невалидное тело. `401` — нет сессии на `/api/me/*`. `404` — нет книги. `409` — конфликт изданий. `429` — превышен лимит (60 запросов в минуту на `PUT /api/me/shelf/*`).

---

## 7. Формулы рейтингов

Обе считаются по `work_key`.

**«Сейчас читают»** — события перехода в `reading` за 30 дней с затуханием:

```
score = Σ exp(-Δдней / 14)
```

Считается сырым SQL по `status_events`. Событие вчерашнего дня весит ≈1, тридцатидневной давности ≈0,12.

**«Топ по оценкам»** — байесовская средняя:

```
WR = (v / (v + m)) · R + (m / (v + m)) · C

R — средняя оценка произведения
v — число оценок произведения
C — средняя по всему каталогу
m = 10
```

Произведения с `v < 5` в рейтинг не попадают.

**Отображение строки.** Заголовок и обложка — от книги с `is_chart_face = true`. При `books_count > 1` подпись «ещё N изданий» со ссылкой в каталог, отфильтрованный по `work_key`.

**Антинакрутка.** Один голос на произведение (ограничение БД). Рейт-лимит 60/мин. Аккаунты младше 24 часов не учитываются в агрегатах.

**Пересчёт.** `REFRESH MATERIALIZED VIEW CONCURRENTLY work_stats` раз в 10 минут. Рейтинги не realtime, и делать их такими не нужно.

---

## 8. Обложки

Своего хранилища пока нет. В базе два поля, читать всегда через `COALESCE`:

```ts
const cover = book.coverUrl ?? book.sourceImageUrl;
```

Ни один компонент не обращается к `sourceImageUrl` напрямую — когда обложки переедут, интерфейс переключится сам.

Требуется:

- `remotePatterns` для `cdn.shopify.com` в `next.config.ts`, иначе `next/image` не отдаст картинку;
- заглушка + обработчик `onError` — внешние ссылки могут отвалиться, и пустая сетка выглядит как поломка.

---

## 9. Правила работы над кодом

**Структура.** Роуты в `src/app/`, переиспользуемое в `src/components/`, запросы к БД в `src/lib/db/`, чистая логика в `src/lib/`. Бизнес-логику в компонентах не держим.

**Рендеринг только на клиенте.** Фронтенд — Vite SPA без SSR (см. `docs/adr/0001-frontend-vite-react.md`), всё, включая карточку книги, каталог и рейтинги, рендерится в браузере. Так сервер не нагружен рендерингом HTML, а между API и пользователем нет лишнего слоя.

**Никакого `any`.** TypeScript в strict. Типы Prisma переиспользуем, а не переписываем руками.

**Запросы к БД не в цикле.** Список карточек — один запрос с `IN`, не N запросов.

**Ошибки не глотаем.** `catch` без обработки или с `console.log` не проходит ревью.

**Секреты в `.env.local`.** В коде — только `process.env`. `.env.local` в git не попадает, `.env.example` обновляем при каждом новом ключе.

**Комментарии — на «почему», не на «что».** Код объясняет себя сам; комментарий нужен там, где решение неочевидно.

### После каждого этапа

```bash
npx tsc --noEmit     # типы
npm run lint         # eslint
npm run build        # сборка проходит
npx vitest run       # тесты зелёные
```

Все четыре должны отработать без ошибок. Этап не считается завершённым, пока это не так.

---

## 10. Definition of Done

Общий чек-лист приёмки. Детали по этапам — в `docs/tasks/`.

1. В БД ровно **6 234** книги и **5 314** групп; повторный импорт не меняет количество.
2. Поиск «Дракула» возвращает **12 отдельных карточек** с разными ISBN.
3. В рейтингах «Дракула» — **одна строка** с подписью «ещё 11 изданий».
4. У каждой группы ровно одна книга с `is_chart_face = true`.
5. 117 книг без автора импортированы и находятся поиском.
6. Два издания одной книги у одного пользователя дают **один голос**; попытка добавить второе → 409 с предложением замены.
7. Замена издания сохраняет статус, оценку, заметку и даты.
8. Ни одна карточка не показывает теги из стоп-листа.
9. `pages` без нечисловых значений, `age_rating` только из белого списка либо `NULL`.
10. Обложки читаются через `COALESCE`; при недоступной картинке — заглушка.
11. Вход работает тремя способами; Google с уже зарегистрированным email привязывается к существующему аккаунту.
12. Оценка вне 1–10 или дробная → 400.
13. Смена статуса не перезагружает страницу.
14. «Сейчас читают» не содержит событий старше 30 дней; топ по оценкам — произведений с `v < 5`.
15. Ни один эндпоинт не отдаёт больше 100 записей; `/api/me/*` без сессии → 401.
16. Lighthouse на карточке: Performance ≥ 85, Accessibility ≥ 95, мобильный профиль.

---

## 11. Чего не делать

Явные границы MVP. Не реализуй, даже если кажется уместным:

- рецензии, комментарии, лайки, лента друзей;
- публичные профили и чужие полки (`is_public` есть в схеме, но не используется);
- импорт из Goodreads, LiveLib и подобных;
- рекомендательную систему;
- админку (переимпорт запускается скриптом из консоли);
- перенос обложек в своё хранилище;
- мобильные приложения, PWA, офлайн-режим;
- интернационализацию — интерфейс только на русском.

---

## 12. Открытые вопросы

Не решай сам — спроси.

1. **Конфликт изданий.** Спека предлагает диалог с выбором «перейти или заменить». Альтернатива — молча привязать к существующей записи. Уточнить к этапу 3.
2. **Видимость заметок.** Поле `note_is_public` заведено, но интерфейса для него нет. Пока профили приватные, вопрос отложен.
