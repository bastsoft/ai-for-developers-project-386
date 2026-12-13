# Трекер задач: GitHub

Задачи и спецификации этого репозитория живут в GitHub Issues. Все операции — через CLI `gh`.

## Соглашения

- **Создать задачу**: `gh issue create --title "..." --body "..."`. Для многострочного тела используйте heredoc.
- **Прочитать задачу**: `gh issue view <number> --json number,title,body,labels,comments`.
- **Список задач**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` с подходящими фильтрами `--label` и `--state`.
- **Сделать задачу подзадачей родителя**: `gh issue create --parent <parent> ...` или позже `gh issue edit <parent> --add-sub-issue <child>` (`gh` 2.94+). Старый `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (числовой database id, как в пункте «Блокировки»). Без sub-issues — строка `Part of #<parent>` в начале тела дочерней задачи.
- **Блокировки**: нативные зависимости задач GitHub (**native issue dependencies**) — каноническое представление, видимое в интерфейсе. Связь добавляется через `gh issue create --blocked-by <n>,<n> ...` или `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Старый `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, где `<blocker-db-id>` — числовой **database id** блокирующей задачи (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, а не `#number` и не `node_id`). Где зависимости недоступны — строка `Blocked by: #<n>, #<n>` в начале тела дочерней задачи. Задача разблокирована, когда все её блокеры закрыты.
- **Число открытых блокеров**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (только открытые; `0` — можно начинать). `gh issue view <n> --json blockedBy` показывает и закрытые блокеры, поэтому отфильтруйте их: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Комментарий к задаче**: `gh issue comment <number> --body "..."`.
- **Поставить / снять метку**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`.
- **Закрыть**: сначала объяснение — `gh issue comment <number> --body "..."`, затем `gh issue close <number>`. На уже закрытой задаче `gh issue close --comment` отбрасывает комментарий, но завершается с кодом 0.

Репозиторий определяется по `git remote -v`; внутри клона `gh` делает это сам.

Заводите задачи только в репозиторий самого пользователя. Никогда — в `mattpocock/skills` (репозиторий, откуда взяты эти навыки), если только пользователь им не владеет. В форке `gh` может по умолчанию выбрать родительский репозиторий, поэтому перед первым `gh issue create` в сессии сверьте цель через `gh repo view --json nameWithOwner`; если это не репозиторий пользователя — подтвердите у него.

## Pull request'ы как поверхность запросов

**PRs as a request surface: no.** _(Поставьте `yes`, если репозиторий считает внешние pull request'ы запросами на новые возможности; этот флаг читает `/triage`.)_

При `yes` PR проходят через те же метки и состояния, что и задачи, с эквивалентами `gh pr`:

- **Прочитать PR**: `gh pr view <number>`, затем `gh pr view <number> --comments` (вне TTY `--comments` печатает только комментарии, без тела) и `gh pr diff <number>` для диффа.
- **Список внешних PR для триажа**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Комментарий / метка / закрытие**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

У GitHub общая нумерация задач и PR, поэтому голое `#42` может оказаться любым из них: разрешайте через `gh pr view 42`, а при неудаче — `gh issue view 42`.

## Когда навык говорит «опубликовать в трекере задач»

Создайте задачу в GitHub.

## Когда навык говорит «получить нужную задачу»

Прочитайте её, как описано в пункте **«Прочитать задачу»**.

## Операции wayfinding

Используются навыком `/wayfinder`. **Карта** — одна задача, её **дочерние** задачи — тикеты.

- **Карта**: одна задача с меткой `wayfinder:map`, в теле — Notes / Decisions-so-far / Fog. `gh issue create --label wayfinder:map`.
- **Дочерний тикет**: задача, связанная с картой как GitHub sub-issue (см. **«Сделать задачу подзадачей родителя»**). Если sub-issues недоступны, добавьте задачу в task list в теле карты и строку `Part of #<map>` в начало её тела. Метки: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Взятый тикет назначается ведущему разработчику.
- **Блокировки**: см. **«Блокировки»** в Соглашениях.
- **Запрос фронтира**: список открытых подзадач карты без исполнителя и без открытых блокеров в порядке карты; побеждает первая. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Без sub-issues читайте дочерние задачи из task list карты и отбрасывайте те, у которых есть исполнитель или открытая задача в строке `Blocked by`.
- **Взять тикет**: `gh issue edit <n> --add-assignee @me` — первая запись в сессии.
- **Разрешить тикет**: `gh issue comment <n> --body "<answer>"`, затем `gh issue close <n>`, затем добавить в карту указатель на контекст (gist + ссылка) под заголовком `## Decisions so far`.
