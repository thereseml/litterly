# Tasks

## 1. Litter Status and Weight Data

- [x] 1.1 Add a numbered additive SQL script for active/archived litter status, default existing and new litters to active, owner-scoped status updates, and the database-level pre-birth weight guard; review its assumptions against the deployed `public.litters` schema and verify the script diff without applying it to a hosted project.
- [x] 1.2 Add owner-scoped API support for status updates/reactivation and paginated litter listing with active status first; add API tests for defaults, ordering, pagination beyond 100, owner isolation, and inaccessible litter behavior, then run `npx tsx --test test/app.test.ts` from `apps/api`.
- [x] 1.3 Add a `security_invoker` view for the six latest measurements per offspring, reject pre-birth weight batches in the API, and add batched owner-scoped chart-data reads for the overview and selected litter; test birth-date boundaries, grouped individual histories, empty histories, and owner isolation with `npx tsx --test test/app.test.ts` from `apps/api`.
- [x] 1.4 Update the README with the new API behavior, SQL script review/application order, and dedicated-project warning; verify the documented route and SQL references match the implementation and run `git diff --check`.

## 2. Mobile Navigation and Breeder Screens

- [x] 2.1 Add persistent Overview/Kullar bottom navigation while preserving nested litter, offspring, and profile navigation; update navigation tests and verify them with `npx jest --runInBand test/navigation.test.tsx` from `apps/mobile`.
- [x] 2.2 Turn Kullar into a paginated all-litter registry with active litters before archived litters and archive/reactivate actions; add UI tests for status ordering, loading further pages, and status changes, then run `npx jest --runInBand test/navigation.test.tsx` from `apps/mobile`.
- [x] 2.3 Build the Overview with a compact separate weight trend for each active litter, latest weigh-in coverage, empty states, and a litter-specific shortcut to the existing whole-litter/subset entry flow; add UI tests for measured and unmeasured litters and shortcut targeting, then run the relevant mobile Jest tests.
- [x] 2.4 Add detailed individual weight trends to the litter view with day labels before seven days and week labels from seven days onward; validate dates against litter birth in the mobile form, retain exact dated history, add boundary/accessibility tests, and run the relevant mobile Jest tests.
- [x] 2.5 Add Swedish-first copy for navigation, statuses, archive/reactivate actions, chart summaries, and empty/loading/error states; update mobile UI documentation and verify locale keys, screen-reader labels, and `npm run lint -w @litterly/mobile`.

## 3. Integration Verification

- [x] 3.1 Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build -w @litterly/api`; resolve any regressions across workspaces.
- [x] 3.2 Run `npx expo export --platform all` from `apps/mobile` and manually verify the dashboard, dense and empty charts, pagination, archive/reactivate flow, profile navigation, and weigh-in keyboard/modal behavior on web and native layouts.
- [x] 3.3 Before release, review and explicitly apply the SQL only to the dedicated Litterly Supabase project, then verify status updates, pre-birth write rejection, and owner isolation against deployed RLS; record these manual database checks because API unit tests use fake Supabase clients.
