# AGENTS.md

Правила для AI-агентов в этом репозитории. Здесь только то, что нужно знать до
первой команды; подробности — по ссылкам.

## С чего начать

- [README.md](README.md) — постановка задачи: сценарий, экраны 0–5, правила записи,
  ограничения приложения. Это условие задания, его не переписывают. Документацию по
  разработке добавляйте в [DEVELOPMENT.md](DEVELOPMENT.md).
- [DEVELOPMENT.md](DEVELOPMENT.md) — стек, что генерируется, тесты, линтеры, CI,
  dev-серверы, известные особенности.

## Команды

Из корня репозитория:

```sh
mise exec -- pnpm install   # зависимости
mise run check              # typecheck → lint → test: всё, что должно проходить
mise exec -- pnpm generate  # OpenAPI + код сервера и клиента из контракта
mise exec -- pnpm lint:fix  # автоматические правки линтеров
mise run dev                # сервер :3000 и клиент :5173 в фоне
mise daemons stop           # остановить оба dev-сервера
```

- Версии инструментов заданы в `mise.toml`, но `mise` в shell не активирован.
  `node` и `pnpm` запускайте через `mise exec -- …`: иначе возьмётся `node` из PATH,
  а не из `mise.toml` (там и в CI — Node 24).
- `mise run check` — та же команда, что в CI и в git-хуке. Запускайте её в конце
  работы: хук `pre-commit` в репозиторий не входит и может быть не установлен.
- `check` начинается с генерации кода. После правки `contract/main.tsp` результат
  генерации появляется в `git status` и уходит в коммит вместе с контрактом.
- Приложение в разработке открывается на `http://localhost:5173`, а не на
  `127.0.0.1`: Vite слушает `::1`. Ctrl-C в `mise run dev` только прекращает вывод,
  серверы остаются в фоне до `mise daemons stop`.

## Правила

- **Контракт первый.** Единственный источник правды для API — `contract/main.tsp`.
  Любое изменение API начинается с него: правка контракта → `pnpm generate` →
  обработчики в `apps/server/src/handlers/` и данные в `apps/server/src/store.ts` →
  клиент через `@/client`. Подробно — [Как изменить API](DEVELOPMENT.md#как-изменить-api).
- **Сгенерированное не редактировать.** `contract/openapi/openapi.yaml`,
  `apps/server/src/routes.ts`, `apps/server/src/components/`, `apps/server/src/index.ts`
  и `apps/client/src/client/generated/` пересоздаёт `pnpm generate`. Правки в них
  пропадут.
- **Маршруты API — только под префиксом `/api`.** `apps/server/src/main.ts` отличает
  API от клиентских маршрутов по префиксу: маршрут вне `/api` SPA-fallback отдаст
  как HTML-страницу приложения вместо 404 (закреплено в `spa.test.ts`).
- **Данные — в памяти процесса** (`apps/server/src/store.ts`), перезапуск их
  сбрасывает. Авторизация, база данных и внешние календари в задание не входят.
- **Файлы Hexlet не трогать.** `.github/workflows/hexlet-check.yml` генерируется
  Hexlet: его не удаляют и не редактируют. Репозиторий не переименовывать.
- **Язык.** Тексты интерфейса, документация и описания коммитов — на русском;
  комментарии в коде и идентификаторы — на английском.

## Тесты

- Сервер: запросы через `app.request()` внутри процесса теста, образец —
  `apps/server/src/__tests__/api.test.ts`. Границы валидации берите из контракта
  (`@minValue`, `@maxValue`) и проверяйте ответ `400`. Приложение по-настоящему
  запускает только `smoke.test.ts`.
- Клиент: страница монтируется с memory-роутером и `VueQueryPlugin`, образец —
  `apps/client/src/__tests__/home.test.ts`. SDK там вызывается через мок `fetch`,
  который читает `input.url`; в Node нужен абсолютный `baseUrl`.
- В коде клиента импортируйте `@/client`, а не `@/client/generated/…` напрямую:
  только `@/client` заменяет адрес API из контракта на относительный.

## Ветки и коммиты

- Ветка — `stepN`, по шагу Hexlet. Изменения попадают в `main` через pull request.
- Сообщение коммита: `feat: stepN - что сделано` или `fix: stepN - что сделано`,
  описание на русском.
- Не коммитьте сами: оставьте изменения в рабочем дереве, коммитит пользователь.

## Agent skills

### Issue tracker

Задачи и спецификации — в GitHub Issues этого репозитория, через `gh` (навыки
`to-tickets`, `to-spec`, `triage`, `wayfinder`). См. `docs/agents/issue-tracker.md`.

### Triage labels

Пять стандартных меток: `needs-triage`, `needs-info`, `ready-for-agent`,
`ready-for-human`, `wontfix`; имя каждой совпадает с ролью.
См. `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` в корне и ADR в `docs/adr/`, создаёт их лениво навык
`domain-modeling`. См. `docs/agents/domain.md`.
