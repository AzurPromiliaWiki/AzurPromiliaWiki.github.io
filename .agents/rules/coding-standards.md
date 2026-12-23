---
trigger: always_on
description: TypeScript, React, material/react MD3 styling, and verification coding standards for AzurPromiliaWiki.
---

# Coding Standards

## TypeScript (Strict TS 7)
- Respect `verbatimModuleSyntax: true`: always use `import type { ... }` (or inline `type` specifiers) for type-only imports.
- Respect `erasableSyntaxOnly: true`: **do not** use TypeScript `enum` or parameter properties. Use `as const` objects and string literal union types instead.
- Respect `noUnusedLocals` and `noUnusedParameters`: remove unused variables, imports, and parameters cleanly.
- Do not add `baseUrl` to `tsconfig*.json` (removed in TypeScript 7).

## React & Linting (`oxlint`)
- Use function components with explicit `interface <Name>Props`.
- Never call `setState` synchronously inside `useEffect` (triggers `react/set-state-in-effect`). Reset transient modal/dialog state by conditionally mounting the inner dialog component or handling resets in event callbacks.
- Avoid `any`; narrow unknown values properly or type them via `src/types/wiki.ts`.
- Keep components focused and composable; extract shared UI patterns into `src/components/wiki/`.

## Styling (`material/react` & MD3 `src/styles/layout.css`)
- Use `material/react` MD3 components and semantic system tokens (`--mtrl-sys-color-*`, `--mtrl-sys-typescale-*`) defined via `material/styles/base` and `src/styles/layout.css`.
- Follow the MD3 layout primitives and hierarchy in `src/components/wiki/`:
  - Place section headings outside containers with `WikiSection` (`h2`, `t-title-md` / `t-title-lg`), and item headings inside `SectionCard` (`h3`, `t-title-sm`).
  - Keep surface layering forward-ordered (`surface` → L1 `.wiki-card` / `.wiki-interactive-card` → L2 `.wiki-subcard`) — never nest L1 inside L2.
  - Use `DataTable` directly inside `WikiSection` (or `embedded` inside a single-entity `SectionCard`) — do not wrap section tables in a card with a title.
  - Use `.static-list` / `.static-row` for non-interactive read-only rows (no hover state), and `InteractiveCard` / `.list-row` only for clickable items.
  - Prefer MD3 typography classes (`.t-display-sm` ~ `.t-label-sm`), `.num` (`tabular-nums`), and `--wiki-space-*` tokens over inline `fontSize` / `fontWeight` / hardcoded dark colors (use `--wiki-media-backdrop` / `--wiki-media-stage` for media frames).
- Every new UI surface, border, and text color must look clean in **both light mode (default) and dark mode (`:root[data-theme-mode='dark']`)**.
- Preserve responsive behavior across mobile (`<600px`), tablet (`600px–1023px`), and desktop (`>=1024px`).
- Ensure interactive controls include accessible `aria-label` or visible text and keyboard support (e.g., `Escape` to dismiss overlays).

## Naming Conventions
- Components & pages: `PascalCase.tsx` (named exports preferred).
- Hooks & contexts: `use*.ts` / `*Context.tsx`.
- Utilities, types, i18n, data files: `camelCase.ts` or `kebab-case.ts` consistent with sibling files.

## Portability & Paths
- Never hardcode machine-specific absolute paths (e.g., drive-letter paths or user home directories) in source code, config files, docs, or agent rules. Always use project-relative paths or `@/` aliases.

## Verification Before Completion
- After modifying code, run `npm run build` (runs `tsc -b && vite build`) and `npm run lint` (`oxlint`) and resolve all errors before reporting done.
