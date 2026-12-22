---
trigger: always_on
description: Core project overview, tech stack, local Node environment, and read-only Wiki product principles for AzurPromiliaWiki.
---

# AzurPromiliaWiki — Project Overview & Principles

## Product Scope
- **Project**: Web-based multilingual Wiki for *Azur Promilia* (蓝色星原：旅谣).
- **Read-Only by Design**: Users only browse and search game information. Do **not** add authentication, user accounts, editing forms, CMS panels, or write APIs unless explicitly requested.
- **Languages**: Simplified Chinese (`zh`), Japanese (`ja`), and English (`en`) are first-class citizens with dedicated URL prefixes (`/:locale/...`).
- **Visual Direction**: Fantasy Starlight (奇幻星穹风) — **light mode by default** with a persisted **dark mode** toggle (`class="dark"` on `<html>`).
- **No Backward-Compatibility Shims**: Do not retain legacy fields, duplicate properties, or compatibility wrappers when evolving schemas, types, data formats, or UI. Always refactor cleanly for the best fit with the game data and update all consumers together.
- **No Arbitrary List Truncation (`+N`)**: Do not artificially slice or collapse lists of related entities, tags, drops, or pools into a `+N` overflow badge. Always display all items directly.

## Tech Stack
- **Build & Runtime**: Vite 8 + React 19 + TypeScript 7 (`tsc -b`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: `react-router-dom` v7
- **Icons**: `lucide-react`
- **Linting**: `oxlint` (`npm run lint`)

## Local Development Environment
- Requires **Node.js 22+** and `npm`.
- On Windows PowerShell where script execution policy restricts `.ps1` shims, invoke `npm.cmd` / `npx.cmd` instead of `npm` / `npx`.
