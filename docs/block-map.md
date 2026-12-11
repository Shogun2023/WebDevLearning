```
body
├── header.site-header
│   ├── a.site-header__logo         — «🎮 Game Backlog»
│   └── button.btn.btn--primary     — «+ Добавить игру»
│
├── section.stats
│   └── div.stat × 4
│       ├── svg.stat__icon          — иконка статуса
│       ├── span.stat__label        — «Всего» / «Прохожу» / …
│       └── span.stat__value        — число (42 / 3 / 28 / 11)
│
├── section.filters
│   ├── div.search
│   │   ├── svg.search__icon        — лупа
│   │   └── input[type=search]      — «Поиск по названию…»
│   ├── div.chips
│   │   └── button.chip × 6         — Все / Backlog / Playing / …
│   └── div.sort
│       ├── label                   — «Сортировка:»
│       └── select                  — по дате / по названию / по рейтингу
│
├── main
│   ├── section.games-grid
│   │   └── article.game-card × 8
│   │       ├── div.game-card__cover
│   │       │   └── span.game-card__badge.game-card__badge--{status}
│   │       ├── div.game-card__body
│   │       │   ├── h3.game-card__title
│   │       │   ├── p.game-card__meta          — «PC • 2015»
│   │       │   └── div.game-card__rating      — «★★★★☆ 9/10»
│   │       └── div.game-card__actions
│   │           ├── button.game-card__action   — «Изменить статус»
│   │           └── button.game-card__action   — «Удалить»
│   │
│   └── section.empty-state                    — показывается, когда игр нет
│       ├── svg
│       ├── p                                  — «Пока пусто…»
│       └── button.btn.btn--primary
│
└── footer.site-footer
    └── p                                      — «Учебный проект · WebDevLearning · 2025»
```

## Правила именования

- Классы в `kebab-case`: `game-card`, `site-header`.
- Элемент внутри блока — через `__`: `game-card__title`, `stat__value`.
- Модификатор (вариант блока) — через `--`: `game-card__badge--playing`, `btn--primary`.
- Состояние элемента (активен, выбран, открыт) — префикс `is-`: `chip.is-active`, `game-card.is-hidden`.
- Не используем «презентационные» имена (`red-button`, `big-title`) — только смысловые (`btn--danger`, `game-card__title`).

## Что где живёт в HTML

- `<header>`, `<footer>` — один раз на странице, вне `<main>`.
- `<main>` — один раз, содержит весь основной контент.
- `<section>` — для смысловых групп внутри `<main>` (stats, filters, games-grid).
- `<article>` — для карточки игры: это самостоятельная единица контента.
- `<button>` — для кликабельных действий (всегда, не `<div>`).
- `<a>` — для переходов на другие страницы (сейчас не используется).
