# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

General conventions (layout, core commands, code style, naming, commits, secrets) are in AGENTS.md:

@AGENTS.md

The sections below add what AGENTS.md does not cover.

## Apps

There are four independent npm packages, not a workspace. Run `npm install` and scripts in each one separately.

| Path       | What                                                              | Dev port |
| ---------- | ----------------------------------------------------------------- | -------- |
| `/`        | Citizen-facing Zalo Mini App (React, `zmp-ui`, `zmp-sdk`, Zustand) | 3000     |
| `backend/` | Express, Prisma and PostgreSQL API used by all three frontends    | 3001     |
| `admin/`   | Staff admin UI                                                    | 3100     |
| `cau-hoi/` | Public "special topic" quiz website, with no Zalo dependency      | 3200     |

The backend falls back to port 3000 when `PORT` is unset, which collides with the frontend. Copy `backend/.env.example` (`PORT=3001`), since the frontends default to `http://localhost:3001` in dev.

## Additional commands

Single tests:

```bash
npx vitest run src/__tests__/store/quizStore.test.ts            # root; same form in admin/ and cau-hoi/
npx vitest run -t "test name"
cd backend && npx jest src/__tests__/services/quiz.service.test.ts --forceExit
cd backend && npx jest -t "test name" --forceExit
```

Backend database:

```bash
cd backend
npm run db:generate               # after changing prisma/schema.prisma
npm run db:migrate                # prisma migrate dev
npm run db:bootstrap-super-admin  # create or promote the first SUPER_ADMIN from SUPER_ADMIN_* env vars
```

To run `cau-hoi/` against its mock API, set `VITE_API_URL=http://localhost:3202`; otherwise it calls the backend on port 3001.

There is no linter. `npm run format` runs Prettier on root `src/` only.

Production-mode builds fail without `VITE_API_URL`. The root app also needs `VITE_ZALO_OA_ID`.

## Backend architecture

Requests go through `routes/` (Zod schemas, middleware chain), then `controllers/` (thin, forwarding errors with `next(error)`), then `services/` (business logic and Prisma).

- **Responses**: use `sendSuccess`, `sendPaginated` and `sendError` from `utils/apiResponse.ts`. Every client depends on the `{ success, data }` / `{ success, error: { code, message } }` envelope. Throw `AppError(code, message, status)` for expected failures; `message` is Vietnamese and shown to users.
- **Prisma client**: the shared instance is exported from `src/server.ts`, and importing that file connects to the database and starts the server. Standalone scripts must create their own `PrismaClient`, as `bootstrapSuperAdmin.ts` does.
- **Middleware order in `app.ts` matters**: the Zalo webhook is mounted before `express.json()` because signature verification needs the raw body.

### Three separate auth mechanisms

1. **Citizens**: a Zalo access token is exchanged at `/api/auth/login` for a Bearer JWT, checked by `authenticateToken`.
2. **Admins**: email and password login sets an httpOnly `admin_session` cookie, checked by `authenticateAdmin`. Admin routers apply `authenticateAdmin, requireAdmin, verifyAdminOrigin, auditAdminMutation` together. `verifyAdminOrigin` is the CSRF defence and checks `ADMIN_APP_URL`.
3. **Special-topic participants**: an opaque random token, stored only as a SHA-256 hash and checked by `authenticateSpecialTopicParticipant`. It is not a JWT and not linked to a `User`.

For 1 and 2, user role, status and `sessionVersion` are re-read from the database on each request, so incrementing `sessionVersion` revokes existing sessions.

### Rate limiting

Many legitimate users share one IP (event halls, office networks), so the limits in `rateLimit.middleware.ts` are deliberate. The generic limiter keys by verified JWT user and falls back to IP. Public `/api/special-topics` traffic skips it and uses dedicated entry and submit limiters, while a global per-IP limiter still applies to everything. Limits come from `RATE_LIMIT_*` variables, and production values are set in `backend/ecosystem.config.js`.

### Single-instance assumption

Rate-limit counters, the special-topic scoring-key cache and the booking reminder cron (`jobs/reminderJob.ts`) all live in the API process. Do not raise PM2 `instances` above 1 without moving them out first.

### Two quiz systems

- **Quiz** (`Quiz*` models, `/api/quiz`): used inside the Mini App by Zalo users, one attempt per user per set.
- **Special topics** (`SpecialTopic*` and `Department` models, `/api/special-topics`): used by `cau-hoi/`, where participants register with a name and department.

In both, scoring happens on the server, answers store snapshots of question and option text, and submission is idempotent: resubmitting returns the saved result. Special-topic questions can be edited only while the topic is `DRAFT`; to change a published topic, clone it into a new version. Code that changes special-topic questions must call `clearSpecialTopicScoringCache`.

Content is generally archived through `archivedAt` rather than deleted, so public queries must filter on it.

### Zalo Official Account integration

`zaloOA.service.ts` keeps the OA token pair in the `oa_tokens` table. The `ZALO_OA_*` env tokens only seed it once; after that the database copy is refreshed and is authoritative. News articles are not stored locally: `/api/articles` proxies the OA article API.

## Frontend architecture (root)

- `src/services/api.ts` is the only API layer. `apiCall` logs in through Zalo on demand, caches the JWT in localStorage and retries once on a 401. Article calls are public and skip auth.
- Wrap `zmp-sdk` calls in `src/utils/zaloHelper.ts`, which handles running outside Zalo. Open external sites with `openExternalUrl`.
- Routes are declared in `src/app.tsx`. `BottomNav.tsx` has its own list of routes on which it is hidden.
- Heritage content is hard-coded in `heritageStore.ts`. Events and quizzes come from the API.
- Shared UI primitives are in `src/components/ui`, and all styles are in `src/css/app.css`. Read `docs/design-system.md` before UI work: it sets the tokens and rules out new UI frameworks. When restyling a screen that has logic, leave handlers, payloads and navigation unchanged.

## Admin architecture

Nearly the whole admin UI is in `admin/src/main.tsx` (about 4,800 lines), with views switched by a `ViewMode` config rather than a router. Special-topic management is split out into `SpecialTopicManagement.tsx`. Requests use `credentials: 'include'` for the session cookie.

`admin/dist` is committed to git, unlike the other build outputs.

## Testing notes

- Backend tests never touch a database. `src/__tests__/setup.ts` mocks `../server` with a deep Prisma mock and provides `prismaMock`, `createMock*` factories and token generators. Authenticated route tests must mock `prisma.user.findUnique`, because auth re-reads the user.
- Backend coverage thresholds are enforced by `npm run test:ci`.
- Root tests mock `zmp-ui` and `zmp-sdk/apis` in `src/__tests__/setup.ts`. A newly used component or SDK function must be added there or mocked in the test.
- `npm run check:vi-encoding` also asserts that specific Vietnamese strings exist on the home page, in `NewsSection.tsx` and in `app-config.json`. Update `scripts/check-vietnamese-encoding.mjs` when changing that copy.
- `npm run check:env-examples` checks required keys and placeholder values. Update `scripts/check-env-examples.mjs` when adding required env vars.

## CI and deployment

- CI covers root, `admin` (build only, no tests) and `backend`. `cau-hoi/` has no CI or deploy job, so run its checks locally. The two `check:*` scripts do read `cau-hoi/` files and fail if they are missing.
- A push to `main` deploys whichever apps changed to production, and a backend deploy runs `prisma migrate deploy`.
- Deploying the root build to `phuongtungthien.vn` does not update the Mini App inside Zalo. That is released through the Zalo Mini App Extension or the GitLab pipeline (`.gitlab-ci.yml`).
- For manual VPS updates follow `docs/manual-vps-update-runbook.md`. Special-topic status and load-test rules are in `docs/cau-hoi-chuyen-de/`.
