---
trigger: model_decision
description: Trilingual (zh, ja, en) i18n rules, locale-aware routing, and multilingual Wiki content data conventions.
---

# Internationalization (i18n) & Content Data Rules

## UI Translations (`src/i18n/`)
- **No Hardcoded UI Copy**: All user-facing interface text (headings, buttons, placeholders, aria labels, empty states, breadcrumbs, footer notices) must live in `src/i18n/messages/{zh,ja,en}.ts`.
- **Schema Consistency**: `src/i18n/messages/zh.ts` defines `TranslationSchema`. Whenever adding or renaming a key in `zh.ts`, update `ja.ts` and `en.ts` in the same change so TypeScript enforces 100% key parity.
- **Interpolation**: Use `{param}` placeholders with `formatMessage(template, params)` from `@/i18n` instead of string concatenation across languages.

## Locale-Aware Routing
- All internal `<Link>` targets and `navigate(...)` calls must use `localePath(subpath)` from `useI18n()` so the active `/:locale` prefix (`zh` | `ja` | `en`) is preserved.
- Switching languages via `switchLocale(nextLocale)` must keep the user on the same sub-route, query string, and hash.

## Multilingual Content Entries (`src/data/` & `src/types/wiki.ts`)
- Store translatable game fields (names, summaries, lore, section headings/bodies) using the `LocalizedText` type (`{ zh?: string; ja?: string; en?: string }`).
- Always render `LocalizedText` through `resolveLocalizedText(value, locale)` so missing translations fall back cleanly without rendering blank UI.
- Keep `slug` values stable, lowercase, ASCII kebab-case identifiers shared across all three locales (e.g., `/:locale/characters/<slug>`).
