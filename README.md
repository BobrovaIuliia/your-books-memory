# BooksApp — фронтенд

Фронтенд личного кабинета читателя BooksApp: Vite + React + TypeScript SPA,
без SSR — рендеринг только на клиенте. Причины и альтернативы — в
[`docs/adr/0001-frontend-vite-react.md`](docs/adr/0001-frontend-vite-react.md).

Обращается к бэкенду (`books-app-backend`, отдельный репозиторий) по HTTP.
Модель данных и контракт API — источник правды
[`docs/SPEC.md`](docs/SPEC.md).

## Требования

- **Node.js ≥ 20.**

## Установка и запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local` задаёт `VITE_API_BASE_URL` — базовый URL бэкенда. По умолчанию
(`.env.example`) — `http://localhost:3001`, где по умолчанию поднимается
`books-app-backend` (NestJS). Бэкенд должен быть запущен отдельно, до старта
фронтенда.

## Проверка перед коммитом

```bash
npx tsc --noEmit && npm run lint && npm run build
```
