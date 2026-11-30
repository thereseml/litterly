# Repository Guidance

- npm workspaces are `apps/*`: `@litterly/api` is the Fastify API and `@litterly/mobile` is the Expo Router app. Read the root README and relevant workspace README before behavior changes; mobile-specific rules are in `apps/mobile/AGENTS.md`.
- Keep `.npmrc`'s `legacy-peer-deps=true`; the Gluestack UI v5/NativeWind v5 prerelease peer ranges need it for clean installs.
- Root commands: `npm run api`, `npm run web` (port 8082), and `npm run mobile` start development servers. Full verification order: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w @litterly/api`; root lint covers mobile only.
- Focused tests: API, from `apps/api`: `npx tsx --test --test-name-pattern='pattern' test/app.test.ts` or `npx tsx --test test/app.test.ts`. Mobile utility tests, from `apps/mobile`: `npx tsx --test test/api.test.ts`; UI tests: `npx jest --runInBand test/navigation.test.tsx`. API tests use fake Supabase clients and need no credentials or database.
- OpenSpec is required for features and substantial behavior changes; keep `openspec/specs/` aligned with shipped behavior. See `openspec/README.md` and `openspec/config.yaml`. For OpenSpec implementation verification and archiving, follow `.opencode/skills/project-verify/SKILL.md`. Narrow maintenance changes do not need a proposal.
- Supabase is hosted, not local. SQL under `apps/api/sql/` is manually applied; confirm the dedicated Litterly project before applying anything. Preserve user-token-scoped API access, owner checks, and RLS; no service-role access without an explicitly reviewed requirement. API unit tests do not verify live RLS.
- Mobile product copy is Swedish-first: update `apps/mobile/src/locales/sv.json` and register additional locales in `apps/mobile/src/lib/i18n.ts`.
