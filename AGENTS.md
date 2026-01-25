# Repository Guidelines

## Project Structure & Module Organization
This repo is a thin wrapper around two git submodules:
- `backend/`: Node/Express API with Prisma. Main entry is `backend/index.ts`, routes in `backend/src/routes`, controllers in `backend/src/controller`, Prisma schema/migrations in `backend/prisma`.
- `frontend/`: Vue 3 + Vite + Capacitor app. Source lives in `frontend/src` (components, views, composables, router), static assets in `frontend/src/assets` and `frontend/public`, native Android project in `frontend/android`.

## Build, Test, and Development Commands
Run commands inside the relevant submodule.

Backend (`backend/`):
- `npm install` installs dependencies.
- `npm run dev` starts the API with nodemon and TS sources.
- `npm run build` generates Prisma client and compiles TypeScript to `dist/`.
- `npm start` runs the compiled server from `dist/index.js`.
- Prisma workflows: `npx prisma migrate dev`, `npx prisma db push`, `npx prisma generate`.

Frontend (`frontend/`):
- `npm install` installs dependencies.
- `npm run dev` runs the Vite dev server.
- `npm run build` builds production assets into `dist/`.
- `npm run preview` serves the production build locally.
- `npm run server:json` runs the local `db.json` mock API on port 5000.
- Capacitor: `npx cap sync|copy|run <ios|android>` after a build.

## Coding Style & Naming Conventions
- Indentation: follow the existing 4-space indentation used across TS/JS/Vue files.
- Quotes: default to single quotes in TS/JS, but keep local file conventions.
- Naming: Vue components use `PascalCase.vue` (e.g., `Home.vue`), composables are lowerCamelCase (e.g., `getAllProduct.js`), backend routes/controllers are lowerCamelCase (e.g., `dailySales.ts`).
- No formatter or linter is configured; keep changes consistent with the surrounding file.

## Testing Guidelines
- No automated JS/TS test framework is configured (`backend`’s `npm test` exits). Do manual smoke tests:
  - API endpoints via `backend/TestAPI.http` or a REST client.
  - UI flows via `npm run dev` and the mock API (`npm run server:json`) when needed.
- If you add a test framework, document it here and keep tests colocated or under a clear `tests/` directory.

## Commit & Pull Request Guidelines
- Commit messages in this repo are short, imperative, and capitalized (e.g., “Update readme file.”). Keep them single-line and focused.
- When changing submodule code, commit/push in the submodule first, then update the submodule pointer in this repo.
- PRs should include a brief summary, testing notes, and screenshots for UI changes. Call out Prisma schema/migration updates and any new environment variables.

## Configuration & Secrets
- Create `.env` files in `backend/`, `backend/prisma/`, and `frontend/` (see root `README.md` for keys). Do not commit secrets.
