# Разработка

Стек и настройки проекта. Постановка задачи — в [README.md](README.md).

## Что здесь

```
TypeSpec → OpenAPI → ┌─ takibi-hono        → Hono 5 (сервер)
                     └─ @hey-api/openapi-ts → SDK + Vue Query (клиент)
```

Единственный источник правды — контракт `contract/main.tsp`. Из него компилируется
`contract/openapi/openapi.yaml`, а из этого документа генерируется и сервер, и
клиент. Поэтому сервер и клиент не могут разойтись: оба видят один и тот же документ.

| Пакет | Где | Что делает |
| --- | --- | --- |
| `@calendar/contract` | `contract/` | TypeSpec-контракт, `tsp compile` → OpenAPI |
| `@calendar/server` | `apps/server/` | Hono 5, данные в памяти процесса |
| `@calendar/client` | `apps/client/` | Vue 3, Vite, shadcn-vue, Vue Router, Vue Query |

## Требования

- Node 24 и pnpm 12 — версии заданы в `mise.toml`.
- В этом проекте `mise` не активирован в shell, поэтому команды запускаются через
  `mise exec -- …`.

## Команды

Из корня репозитория:

```sh
mise exec -- pnpm install        # зависимости
mise exec -- pnpm dev            # сервер (:3000) и клиент (:5173) вместе
mise exec -- pnpm generate       # OpenAPI + код сервера и клиента
mise exec -- pnpm typecheck      # типы всего проекта
mise exec -- pnpm test           # тесты сервера и клиента
mise exec -- pnpm lint           # ESLint, Stylelint и форматирование (Prettier)
mise exec -- pnpm lint:fix       # то же самое с автоматическими правками
mise exec -- pnpm build:release  # сборка → apps/server/dist
mise exec -- pnpm start          # запуск собранного приложения
```

В разработке клиент обслуживает Vite на `http://localhost:5173`, а запросы к `/api`
он проксирует на сервер. Приложение открывается на `http://localhost:5173`.

## Что генерируется, а что пишется руками

**Генерируется, не редактируется** (пересоздаётся при `pnpm generate`):

- `contract/openapi/openapi.yaml`
- `apps/server/src/routes.ts`, `apps/server/src/components/`, `apps/server/src/index.ts`
- `apps/client/src/client/generated/`

**Пишется руками:**

- `contract/main.tsp` — контракт. Любое изменение API начинается здесь.
- `apps/server/src/handlers/` — логика обработчиков. `takibi-hono` при
  перегенерации сохраняет написанный код и добавленные импорты.
- `apps/server/src/store.ts`, `apps/server/src/main.ts`
- тесты: `apps/server/src/__tests__/`, `apps/client/src/__tests__/`
- всё остальное в `apps/client/src/`, кроме `client/generated/`.

Сгенерированный код коммитится, чтобы проект собирался без этапа генерации
и изменения контракта были видны в diff.

## Тесты

Программа запуска тестов — Vitest, в сервере и в клиенте по одной настройке. Он
собран на Vite, поэтому клиент тестируется тем же сборщиком, что и собирается
(плагин Vue, алиас `@`), а серверу не нужен второй инструмент.

Тесты лежат рядом с кодом в папках `__tests__`. Запускать можно как весь набор
(`mise exec -- pnpm test`), так и один пакет:

```sh
mise exec -- pnpm --filter @calendar/server test
mise exec -- pnpm --filter @calendar/client test
```

| Где | Что проверяют |
| --- | --- |
| `apps/server/src/__tests__/api.test.ts` | маршруты API и валидацию запросов |
| `apps/server/src/__tests__/spa.test.ts` | раздачу собранного клиента |
| `apps/server/src/__tests__/smoke.test.ts` | запуск приложения |
| `apps/client/src/__tests__/` | страницы и сгенерированный клиент |

### Дымовой тест

`smoke.test.ts` — единственный тест, который запускает приложение по-настоящему.
Остальные вызывают `app.request()` внутри процесса теста и не проходят через
точку входа: они остаются зелёными, даже если приложение не запускается.

Тест запускает приложение отдельным процессом так же, как `pnpm dev`
(`node --import tsx src/main.ts`), ждёт ответа и запрашивает `/api/event-types`.
Код приложения в тест не импортируется: тест знает только точку входа,
переменную `PORT` и адрес запроса. Код приложения можно свободно перестраивать,
пока команда запуска остаётся той же.

Порт тест берёт у системы и передаёт через `PORT`, поэтому он не зависит от
того, свободен ли 3000, и не мешает запущенному рядом `pnpm dev`. Передавать
`PORT=0` нельзя: приложение считает его отсутствующим и берёт 3000.

Если приложение упало или не ответило за 10 секунд, тест падает сразу и
печатает вывод процесса. Изменение сообщения `Server is listening` на тест не
влияет: он ждёт ответа на запрос, а не строку в логе.

## Линтеры

Линтеры стоят в корне репозитория и проверяют весь проект сразу.

| Инструмент | Что проверяет | Настройки |
| --- | --- | --- |
| ESLint | JavaScript, TypeScript и Vue | `eslint.config.js` |
| Stylelint | CSS и блоки `<style>` компонентов | `stylelint.config.mjs` |
| Prettier | форматирование кода, JSON, CSS и HTML | `.prettierrc.json` |

`pnpm lint` ничего не меняет: он запускает все три проверки по очереди и
останавливается на первой, которая нашла ошибку. Предупреждения ESLint и
неотформатированные файлы тоже считаются ошибкой, поэтому `pnpm lint` либо
полностью зелёный, либо не пройден. То, что исправляется автоматически, чинит
`pnpm lint:fix`. Только форматирование — `pnpm format`.

ESLint собран из рекомендуемых наборов `@eslint/js`, `typescript-eslint` и
`eslint-plugin-vue`. Правила, которые спорят с Prettier, отключены, поэтому
форматирование проверяет только Prettier. Необъявленные имена ESLint в
TypeScript-коде не ищет — за это отвечает `pnpm typecheck`.

Сгенерированный код линтеры пропускают: руками его не исправить, а следующая
`pnpm generate` сотрёт правки. Список сгенерированного продублирован в
`eslint.config.js` и `.prettierignore`. Когда появляется новый генератор, его
вывод нужно внести в оба файла.

Prettier не трогает Markdown и YAML (`.prettierignore`): `README.md` — это
условие задания, а `.github/workflows/hexlet-check.yml` редактировать нельзя.

Ширина строки — 100 (`printWidth`), как в коде, написанном до подключения
Prettier. Остальное — настройки по умолчанию, кроме кавычек и точек с запятой.

Под Tailwind CSS и shadcn-vue в конфигах сделаны исключения, каждое подписано
комментарием. Директивы Tailwind (`@apply`, `@theme`) для Stylelint — неизвестные
at-правила, их список перечислен в конфиге. Цвета в `index.css` приходят из
реестра shadcn-vue в виде `oklch(0.985 0 0)`, а стандартный набор Stylelint
требует `oklch(98.5% 0deg 0)`, поэтому правила нотации отключены. Компоненты
shadcn-vue называются одним словом (`Button`, `Card`), поэтому для папки
`apps/client/src/components/ui/` в ESLint отключено правило о составных именах.

## Как изменить API

1. Поправить `contract/main.tsp`.
2. `mise exec -- pnpm generate`.
3. Заполнить новые обработчики в `apps/server/src/handlers/`, использовать новые
   функции в `apps/client/src/client/`.
4. Проверить всё: `mise exec -- pnpm typecheck`, затем `pnpm lint` и `pnpm test`.

## Известные особенности

### `takibi-hono` и импорт `defineHandler`

`takibi-hono` 0.11.2 генерирует `import { defineHandler } from 'hono/factory'`,
но в Hono 5.0.0 `defineHandler` экспортируется из `hono/handler`. Сгенерированный
код из-за этого не запускается, при этом TypeScript замечает проблему
(`TS2305`). Скрипт `generate` сервера после генерации исправляет импорт —
`apps/server/scripts/fix-define-handler-import.mjs`. Если `pnpm typecheck`
упал с `TS2305`, значит импорт снова неверный.

Скрипт нужно удалить, когда `takibi-hono` начнёт импортировать из `hono/handler`.

### `defineHandler` — экспериментальный API Hono 5

Запрос и ответ проверяются схемами Valibot, сгенерированными из контракта.
Невалидный запрос даёт `400`, невалидный ответ обработчика — `500` с телом
`{"error":"Response validation failed"}`.

### Адрес API на клиенте

Сгенерированный клиент по умолчанию ходит на адрес из контракта
(`http://localhost:3000`). `apps/client/src/client/index.ts` заменяет его на
относительный путь, чтобы запросы шли на тот же origin. Другой адрес задаётся
через `VITE_API_URL`.

### Шрифт

`apps/client/src/assets/index.css` — шаблон shadcn-vue. Он загружает шрифт Geist
с `fonts.googleapis.com`. Для работы без внешних запросов эту строку нужно
убрать.

## Docker

```sh
docker build -t call-calendar .
docker run --rm -p 3000:3000 call-calendar
```

Образ многоэтапный: итоговый слой содержит только Node 24 и `main.js` с
собранным клиентом рядом, без `node_modules`. Порт задаётся через `PORT`
(по умолчанию `3000`).

> Сборка образа не была запущена: демон Docker на машине, где настраивался
> проект, был выключен. Проверено по частям: базовый образ `node:24-slim`,
> установка pnpm нужной версии через corepack, `pnpm install --frozen-lockfile`
> по одним манифестам, а также запуск `apps/server/dist` голым `node` без
> `node_modules`. Первую настоящую сборку стоит проверить командами выше.

## Сборка сервера

Сервер собирается в один файл `vite build` (`ssr.noExternal: true`), поэтому
ему не нужны `node_modules` в рантайме. Запуск сгенерированного кода напрямую
через `node` невозможен: `takibi-hono` генерирует импорты без расширений,
которые Node не разрешает. В разработке используется `tsx`.
