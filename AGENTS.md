# Repository Guidelines

## Project Structure & Module Organization

This repository contains three TypeScript apps. Root `src/` is the user-facing React/Vite Zalo Mini App; assets live in `src/assets/`, `images/`, and styles in `src/css/`. Root tests are in `src/__tests__/`. `backend/` contains the Express API, Prisma schema/migrations, services, routes, controllers, middleware, jobs, and Jest tests. `admin/` is a separate Vite React admin UI. Deployment notes are in `docs/`, and utility scripts are in `scripts/`.

## Build, Test, and Development Commands

- `npm run dev`: start the root Zalo Mini App frontend.
- `npm run build`: build the root frontend to `www/`.
- `npm run typecheck`: run TypeScript checks.
- `npm run test` / `npm run test:coverage`: run root Vitest tests.
- `npm run check:env-examples`: verify safe env examples.
- `npm run check:vi-encoding`: check Vietnamese encoding.
- `cd backend && npm run dev`: start the backend API.
- `cd backend && npm run build`: compile backend TypeScript to `dist/`.
- `cd backend && npm run test:ci`: run backend Jest coverage.
- `cd admin && npm run dev`: start the admin UI on port `3100`.
- `cd admin && npm run build`: type-check and build the admin UI.

## Coding Style & Naming Conventions

Use TypeScript and React functional components. Follow `.prettierrc`: 2-space indentation, semicolons, single quotes in TS, trailing commas, and `printWidth` 100. Keep files UTF-8 with final newlines per `.editorconfig`. Name components in `PascalCase`, hooks as `useSomething`, stores as `*Store.ts`, services as `*.service.ts`, routes as `*.routes.ts`, and tests as `*.test.ts` or `*.test.tsx`.

## Testing Guidelines

Root tests use Vitest, Testing Library, JSDOM, and mocks in `src/__mocks__/`. Backend tests use Jest, ts-jest, Supertest, and mocked Prisma clients. Place tests under `src/__tests__/` or `backend/src/__tests__/`, grouped by `store`, `services`, `middleware`, `integration`, or `utils`. Run the relevant suite before a PR, and use coverage for shared logic.

## Commit & Pull Request Guidelines

Recent history uses short imperative commits, often with prefixes such as `fix:` and `chore:`; keep messages scoped, for example `fix: update environment variables for testing setup`. PRs should include a summary, linked issue or deployment context, screenshots for UI changes, and validation commands. Note environment, migration, or topology changes explicitly.

## Security & Configuration Tips

Do not commit real secrets in `.env`, `.env.example`, `backend/.env.example`, or `admin/.env.example`. Production builds must set required API and Zalo values, and public environments must keep dev-auth flags disabled. Review `README.md` and `docs/deploy-vps.md` before deployment changes.
