---
trigger: always_on
description: TypeScript, React, Tailwind CSS, and verification coding standards for AzurPromiliaWiki.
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

## Styling (Tailwind CSS v4)
- Use Tailwind utility classes with semantic palette tokens defined in `src/index.css` (`celestial-*`, `astral-*`, `slate-*`).
- Every new UI surface, border, and text color must look clean in **both light mode (default) and dark mode (`dark:`)**.
- Preserve responsive behavior across mobile (`<640px`), tablet (`640px–1024px`), and desktop (`>=1024px`).
- Ensure interactive controls include accessible `aria-label` or visible text and keyboard support (e.g., `Escape` to dismiss overlays).

## Naming Conventions
- Components & pages: `PascalCase.tsx` (named exports preferred).
- Hooks & contexts: `use*.ts` / `*Context.tsx`.
- Utilities, types, i18n, data files: `camelCase.ts` or `kebab-case.ts` consistent with sibling files.

## Portability & Paths
- Never hardcode machine-specific absolute paths (e.g., drive-letter paths or user home directories) in source code, config files, docs, or agent rules. Always use project-relative paths or `@/` aliases.

## Verification Before Completion
- After modifying code, run `npm run build` (runs `tsc -b && vite build`) and `npm run lint` (`oxlint`) and resolve all errors before reporting done.
