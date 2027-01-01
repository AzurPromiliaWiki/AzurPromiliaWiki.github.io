---
trigger: always_on
description: Directory structure, file placement conventions, and module extension guidelines for AzurPromiliaWiki.
---

# Directory Structure & File Placement

```text
AzurPromiliaWiki/
├── public/                        # Site-level static files (favicon.svg, icons.svg; game images live in AzurPromiliaWikiAssets)
├── src/
│   ├── components/
│   │   ├── layout/                # App shell: WikiLayout, Header, Sidebar, SearchModal, LanguageSwitcher, ThemeToggle
│   │   └── wiki/                  # Reusable Wiki primitives: PageHeader, FilterBar, EmptyContentState, DetailPageShell, ModuleIcon
│   ├── contexts/                  # React contexts: I18nContext, ThemeContext
│   ├── data/                      # Typed game data registries & WIKI_MODULES manifest (no UI logic)
│   ├── i18n/                      # Locale config, fallback helpers, and trilingual message catalogs
│   │   └── messages/              # zh.ts (schema source of truth), ja.ts, en.ts
│   ├── pages/                     # Route-level page components (HomePage, ModuleListPage, ModuleDetailPage, NotFoundPage)
│   ├── types/                     # Shared TypeScript interfaces & domain schemas (wiki.ts)
│   ├── App.tsx                    # Top-level router and LocaleGate
│   ├── index.css                  # Tailwind v4 entry, @theme palette tokens, and light/dark CSS variables
│   └── main.tsx                   # React root bootstrap
├── index.html                     # HTML entry with anti-flash theme init script
├── vite.config.ts                 # Vite + React + Tailwind v4 + @/* alias
└── tsconfig.app.json              # Strict TS 7 compiler options
```

## Placement Rules
- **Path Alias**: Always import internal modules using `@/` (mapped to `src/`), e.g., `@/components/wiki/PageHeader`. Avoid deep relative paths like `../../../`.
- **Separation of Concerns**:
  - Keep raw/structured game data strictly under `src/data/` and types under `src/types/`.
  - Keep layout chrome in `src/components/layout/` and reusable domain-agnostic Wiki UI blocks in `src/components/wiki/`.
  - Keep route views thin in `src/pages/` — compose reusable components rather than duplicating layout or filtering logic.
- **Adding a New Wiki Module**:
  1. Add the module key and entry interface in `src/types/wiki.ts`.
  2. Register the module and its data collection in `WIKI_MODULES` inside `src/data/index.ts`.
  3. Add its icon mapping in `src/components/wiki/ModuleIcon.tsx`.
  4. Add its trilingual labels and descriptions in `src/i18n/messages/{zh,ja,en}.ts`.
  5. Routes in `src/App.tsx`, sidebar links, home cards, and global search categories update automatically from `WIKI_MODULES`.
