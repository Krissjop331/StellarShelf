# StellarShelf (Звёздная Полка)

Мультимедийная библиотека с красивым 3D‑оформлением: книги, комиксы, аниме и фильмы — с заметками, тегами/категориями, статусами и прогрессом чтения. Проект состоит из **Frontend (Next.js 15 + Tailwind 4 + React‑Query 5 + three.js)** и **Backend (NestJS + Prisma + PostgreSQL)**.

> Короткое описание для GitHub: **«StellarShelf — персональная 3D‑библиотека для книг, комиксов, аниме и фильмов с заметками и тегами»**.

---

## ✨ Основные возможности

- **Лента библиотеки** с бесконечной подгрузкой, быстрым поиском и сортировками
- **Разные типы медиа**: `BOOK`, `COMIC`, `ANIME`, `MOVIE`
- **Фильтры**: статус (например, «Запланировано», «В процессе», «Завершено»), категории, теги, режим совпадения `любой/все`
- **Карточки тайтлов** с обложкой, годом, рейтингом, статусом и тегами
- **Страница тайтла**: описание, заметки (rich‑text), прогресс по томам/главам (для комиксов), история изменений
- **Заметки** на Tiptap (вставка изображений); превью картинок генерируются через `sharp`
- **Справочник терминов** (taxonomy): статусы, категории и теги с иерархией (родитель/потомок)
- **3D‑фон на three.js** с темами под тип медиа; уважает системную настройку «уменьшить анимации»
- **Приятная анимация интерфейса** (framer‑motion), палитра в тёмной теме
- **Загрузка файлов** через `POST /files/upload` (до 5 МБ, авто‑превью `.webp`)
- **Надёжная валидация DTO** (class‑validator), глобальные фильтры ошибок и единый формат ответа

---

## 🧱 Технологический стек

**Frontend**

- Next.js 15 (app router, Turbopack), React 19
- Tailwind CSS v4
- @tanstack/react‑query 5 (кэш и запросы)
- three.js (+ @react-three/fiber, @react-three/drei) — 3D фон
- Tiptap — rich‑text редактор для заметок
- Framer Motion — анимации
- Axios — HTTP‑клиент

**Backend**

- NestJS
- Prisma ORM + PostgreSQL
- Multer + Sharp — загрузка файлов и генерация превью
- class‑validator / class‑transformer
- Swagger (готовность к авто‑документации)

---

## 📁 Структура проекта

```
.
├─ backend/                  # NestJS API (порт по умолчанию 5001)
│  ├─ prisma/                # схема и миграции БД
│  └─ src/
│     ├─ items/              # CRUD тайтлов (книги/комиксы/аниме/фильмы)
│     ├─ notes/              # заметки к тайтлам (rich‑text)
│     ├─ taxonomy/           # статусы, категории, теги (+ иерархия)
│     ├─ comic-progress/     # прогресс чтения (том/глава)
│     ├─ files/              # загрузка изображений
│     └─ common/             # фильтры, интерсепторы, утилиты (slug и т.п.)
│
└─ frontend/                 # Next.js клиент (порт 3000)
   ├─ src/app/               # страницы (app router)
   │  ├─ library/            # главная лента библиотеки + фильтры
   │  ├─ items/[id]/         # страница тайтла
   │  ├─ notes/              # отдельная лента заметок
   │  ├─ terms/              # управление терминами (статусы/категории/теги)
   │  └─ new/                # добавление тайтла
   ├─ src/components/        # UI‑компоненты (в т.ч. 3D фон)
   └─ src/lib/               # api.ts, типы и утилиты
```

---

## 🚀 Быстрый старт (локально)

### 1) Подготовка окружения

- Node.js 20+
- PostgreSQL 14+
- npm или pnpm/yarn

Создайте `.env` файлы на основе примеров ниже.

**`backend/.env`**

```env
DATABASE_URL="postgresql://USER:PASS@localhost:5432/ai_library?schema=public"
PORT=5001
NODE_ENV=development
```

**`frontend/.env`**

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

> В репозитории уже предусмотрены примеры: `backend/.env.example`, `frontend/.env.example`.

### 2) Бэкенд

```bash
cd backend
npm i
npx prisma migrate dev
npx prisma db seed     # при наличии скрипта seed.ts
npm run start:dev      # запустит API на http://localhost:5001
```

### 3) Фронтенд

```bash
cd ../frontend
npm i
npm run dev            # откройте http://localhost:3000
```

### Сборка продакшн

```bash
# backend
cd backend
npm run build && npm run start:prod

# frontend
cd frontend
npm run build && npm start
```

---

## 🔌 Основные REST‑эндпоинты (Backend)

### Items — тайтлы

- `GET /items` — список с пагинацией и фильтрамиПримеры параметров:
  - `type=BOOK|COMIC|ANIME|MOVIE`
  - `q=строка` (поиск по названию/описанию)
  - `statusTermId=<uuid>`
  - `termIds=<id,id,...>` (теги/категории)
  - `filterMode=any|all` (режим сопоставления termIds)
  - `sort=updatedAt:desc|title:asc|year:desc|rating:desc`
  - `page` и `limit`
- `GET /items/:id`
- `POST /items`
- `PATCH /items/:id`
- `DELETE /items/:id`

### Notes — заметки

- `GET /notes?itemId=<uuid>&q=<строка>`
- `POST /notes`
- `PATCH /notes/:id`
- `DELETE /notes/:id`

### Taxonomy — статусы/категории/теги

- `GET /taxonomy?type=STATUS|CATEGORY|TAG&q=&parentId=`
- `GET /taxonomy/:id`
- `POST /taxonomy`
- `PATCH /taxonomy/:id`
- `DELETE /taxonomy/:id`

### Comic progress — прогресс чтения (для COMIC)

- `GET /comic-progress?itemId=<uuid>`
- `POST /comic-progress`

### Files — загрузка изображений

- `POST /files/upload` (`multipart/form-data`, поле `file`)
  Возвращает `{{ url, preview }}`; размер до **5 МБ**. Превью генерируется как `.webp` через `sharp`.

> На бэкенде включены глобальные фильтры и интерсепторы для единообразных ответов.

---

## 🗃️ Модели БД (Prisma, упрощённо)

- **LibraryItem**: `id`, `type`, `title`, `originalTitle?`, `description?`, `coverUrl?`, `year?`, `rating?`, `statusTermId?`, связи: `terms[]`, `notes[]`, `comicProgress[]`, `createdAt`, `updatedAt`
- **TaxonomyTerm**: `id`, `name`, `type (STATUS|CATEGORY|TAG)`, `slug`, `media[]`, `parentId?`, иерархия (родитель/дети)
- **Note**: `id`, `itemId`, `title?`, `content (rich‑text)`, `images[]`, `createdAt`, `updatedAt`
- **ComicProgress**: `id`, `itemId`, `volume?`, `chapter?`, `at`
- **ItemTerm** (m:n): связь `item` ↔ `term`

_(Названия и поля сверены с кодом; допускаются незначительные отличия от итоговой схемы в миграциях.)_

---

## 🧭 Навигация по клиенту

- `/library` — библиотека с фильтрами и 3D‑фоном (темы: _books/comics/anime/movies/auto_)
- `/new` — добавление нового тайтла
- `/items/[id]` — страница тайтла (описание, заметки, прогресс)
- `/terms` — управление статусами, категориями и тегами
- `/notes` — список заметок с поиском и фильтрацией по типу медиа

---

## 🛡️ Качество кода и стиль

- ESLint + Prettier
- Чистая модульная архитектура NestJS
- Типизированные DTO и строгая валидация
- React‑Query: аккуратные инвалидации и кеширование
- Компоненты разбиты по назначению; 3D — в отдельной папке

---

## 🗺️ Roadmap (идеи для улучшений)

- Авторизация и роли (публичная/приватная библиотека)
- Импорт/экспорт данных (CSV/JSON/Notion/Anilist)
- Поддержка «серий» и «авторов» как отдельных сущностей
- Веб‑хуки и предпросмотры ссылок в заметках
- Темизация (светлая/тёмная, настраиваемые темы)
- Docker‑compose для dev/production

---

## 📛 Лицензия

MIT (при необходимости можно изменить).

---

### 📌 Название проекта

Рекомендации:

- **StellarShelf** (_основной вариант_, RU: «Звёздная Полка»)
- **NebulaLibrary** (RU: «Туманная Библиотека»)
- **AstroLibrary** (RU: «Астро‑Библиотека»)

> В README использован вариант **StellarShelf**.
