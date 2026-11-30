---
name: project-verify
description: Verify Litterly changes and OpenSpec implementations before completion or archiving. Use for project verification, finishing a spec/change, or checking whether the app still works.
---

# Verify Litterly

Use this skill at the end of every implemented OpenSpec change and after substantial behavior changes. Verification must cover the changed behavior, not only whether the project compiles.

## 1. Check behavior and test coverage

- Read the active OpenSpec proposal/specs/tasks and inspect the working diff. Map each changed behavior and completed task to relevant tests.
- Add or update automated tests for every behavior change. Cover normal flows and important boundaries, invalid input, empty/missing data, errors, and authorization/ownership cases where applicable. Test pure functions directly and user-visible flows through UI tests when appropriate.
- Do not mark a behavior task complete if its required tests are missing or failing. If a scenario cannot be automated, record the manual check and why.

## 2. Run focused checks

- API tests use fake Supabase clients and Fastify injection; from `apps/api`, run `npx tsx --test --test-name-pattern='pattern' test/app.test.ts` for a focused case or `npx tsx --test test/app.test.ts` for the full API test file.
- Mobile utility tests use Node's test runner; from `apps/mobile`, run `npx tsx --test test/api.test.ts` or the relevant `test/*.test.ts` file.
- Mobile UI tests use Jest and `jest-expo`; from `apps/mobile`, run `npx jest --runInBand test/<name>.test.tsx` or `npm run test:ui` for all UI tests.
- Root `npm test` runs API tests and all mobile utility and UI tests. These tests do not require hosted Supabase credentials or modify hosted data.

## 3. Run the full CI-equivalent checks

Run from the repository root, in CI order:

```sh
npm run typecheck
npm run lint
npm test
npm run build -w @litterly/api
```

Then run from `apps/mobile`:

```sh
npx expo-doctor
EXPO_PUBLIC_SUPABASE_URL=https://example.supabase.co EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ci-placeholder EXPO_PUBLIC_API_URL=http://localhost:3001 npx expo export --platform all
```

The placeholder values match CI and are only for bundling; never replace them with secrets. The export checks JavaScript bundling, not installed native builds, end-to-end behavior, or visual correctness.

## 4. Check manual and external requirements

- For UI/layout/navigation changes, identify the affected flows and platforms. Run the app and inspect them on web and, when native behavior is affected, iOS/Android. If devices/toolchains are unavailable, report that manual verification remains outstanding instead of claiming it passed.
- API unit tests use fakes and do not verify actual Supabase RLS. SQL checks under `apps/api/test/` may need a populated database and must only be run against a deliberately selected safe environment. Do not apply SQL or access/change the hosted project as part of routine verification.
- Never report a command as passing unless it was run successfully. Summarize commands, results, added/updated test coverage, and outstanding manual or database checks.
