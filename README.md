# Litterly

A small iPhone and Android app for cat and dog breeders. The app supports account creation and login with an eight-digit email code, managing a private breeder profile, registering and viewing born litters, and adding, viewing, and editing their puppies or kittens.

The interface is Swedish. All product text lives in `apps/mobile/src/locales/sv.json`, using i18next and react-i18next. Add another JSON resource and register it in `src/lib/i18n.ts` to introduce a language later.

## Architecture

```text
Expo / React Native app
  |-- Authentication ----------------> Supabase Auth
  |-- Bearer-token API requests ------> Fastify API
                                         |-- User-scoped queries --> Supabase Postgres
```

- `apps/mobile`: Expo SDK 58, TypeScript, Expo Router, Gluestack UI v5, NativeWind v5, Tailwind CSS v4, and Swedish translations. Gluestack components are copied into `apps/mobile/components/ui` and themed with Litterly's palette and Inter typography.
- `apps/api`: a small Fastify TypeScript API. Verifies access tokens with Supabase Auth, validates requests, derives ownership from the authenticated user, and accesses the database with that user's token.
- The hosted Supabase project provides authentication and Postgres. Its schema, Row Level Security policies, and email templates are managed in the Supabase dashboard rather than in this repository.

Normal app/API operations use only publishable keys. The API does **not** bypass RLS. No service-role key is needed by the app or API.

The app sends all litter operations through the API. The Supabase Data API remains reachable under RLS, so fundamental data rules also live in database constraints. This is defense in depth, not a backend-only database connection. If a later workflow must only be callable by our server, introduce an explicitly restricted database interface for that operation.

## Requirements

- Node.js 22.13+ and npm. Node 24 LTS is recommended.
- For native builds: Xcode on macOS for iOS, or Android Studio and an Android SDK for Android. Alternatively, configure Expo's cloud builds later.

The app uses the dedicated hosted Litterly project `blnxhqyweeutxqmggoph`. This project uses hosted Supabase only; no local Supabase database, Auth server, Studio, or Mailpit is needed. The unrelated project attached to some editor tools has not been modified.

## Development Setup

Run from the repository root:

```sh
npm install
```

The Gluestack UI v5/NativeWind v5 release-candidate peer ranges currently require the root `.npmrc` setting `legacy-peer-deps=true`. NativeWind and React Native CSS versions are pinned in `apps/mobile/package.json`; do not remove the setting or change those pins until the upstream peer ranges are compatible and clean installs have been verified.

The app uses Tailwind classes through NativeWind v5. Theme color tokens are defined in `apps/mobile/global.css`, while copied component source is owned and customized in `apps/mobile/components/ui`. Use the Gluestack CLI to add additional components; review its generated Metro, Babel, CSS, and entry changes rather than rerunning initialization over existing configuration.

### Mobile UI Patterns

Shared screen composition belongs in `apps/mobile/src/components/ui.tsx`: `Page` provides safe-area, keyboard, and scrolling behavior; `SectionHeading` and `Metadata` establish content hierarchy; `ChoiceGroup` owns selectable radio styling and accessible checked/disabled states; and `Button`, `Field`, `Notice`, and `Loading` wrap common interactions. Signed-in navigation keeps **Översikt** and **Kullar** in persistent bottom tabs. The overview shows active litters and compact individual weight trends; Kullar shows paginated active litters before archived litters. Keep chart summaries and labels accessible, and use the detailed litter screen for named individual trends and exact history. Use app-owned Gluestack components from `apps/mobile/components/ui` for visible text, controls, and cards. React Native `View` and platform containers remain appropriate for layout, safe areas, scrolling, keyboard avoidance, animation, and the accessible weight sheet. Keep theme colors and Inter typography in `apps/mobile/global.css` and `apps/mobile/src/components/ui.tsx`, and keep Swedish product copy in `apps/mobile/src/locales/sv.json`.

#### Local Visual Preview

For visual checks without signing in or changing hosted data, set `EXPO_PUBLIC_UI_PREVIEW=sample` (or `empty`) in `apps/mobile/.env`, then restart Expo. The preview is honored only in development: `sample` supplies in-memory litters, pets, profile, and weight history; `empty` starts with no litters. Route mutations stay in memory and reset on reload. Preview mode bypasses Supabase auth and the network API; remove the flag to verify normal auth/API behavior.

The root `postinstall` applies the temporary `react-native-css` React Native Web origin-guard patch in `patches/`. Keep the installed dependency version aligned with the patch filename; remove the patch and `patch-package` hook after an upstream release includes both guards.

Create `apps/api/.env` and `apps/mobile/.env` using their `.env.example` files. These files are ignored by Git. Set the Supabase URL to `https://blnxhqyweeutxqmggoph.supabase.co` and use that project's publishable key. The Fastify API runs locally at `http://localhost:3001` during development:

```dotenv
# apps/api/.env
SUPABASE_URL=https://blnxhqyweeutxqmggoph.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-project-publishable-key
HOST=0.0.0.0
PORT=3001
CORS_ORIGINS=http://localhost:8082
```

```dotenv
# apps/mobile/.env
EXPO_PUBLIC_SUPABASE_URL=https://blnxhqyweeutxqmggoph.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-project-publishable-key
EXPO_PUBLIC_API_URL=http://localhost:3001
```

Never put a secret or service-role key in an `EXPO_PUBLIC_` variable. These values are bundled into the client. The publishable key is intended for client use; RLS enforces data access.

Start the API and the app in separate terminals:

```sh
npm run api
```

```sh
npm run web
```

Open `http://localhost:8082`. The web target is a convenient first way to test the same app code while native builds are being set up. Native entry point:

```sh
npm run mobile
```

### Test the First Flow

1. Enter an email and choose **Skicka inloggningskod**. A new email automatically creates an account.
2. Enter the eight-digit code sent to your inbox and choose **Logga in**.
3. Choose **Registrera kull**, select **Katt** or **Hund**, and enter a name, birth date (`YYYY-MM-DD`), and animal count (1–30).
4. Open the litter and choose **Lägg till kattungar/valpar**. Suggested identifiers are editable; choose a required sex for each animal. The litter count suggests how many to start with but is not a hard cap.
5. Save the batch, open an animal to view its details, and edit its name, sex, or notes.
6. Open the profile from the signed-in header on any screen to optionally save a kennel name; the sign-in email is shown there as read-only information. Personal names are not collected. Nested screens keep their title and back button.
7. Log out from the profile screen, then sign in again using the same email and a fresh code to confirm saved kennel name and litter records remain available.

Codes are sent by the hosted Supabase project's configured SMTP provider. There are no pre-created accounts or demo records. Configure the hosted Auth email templates to include the eight-digit `{{ .Token }}` value.

### iPhone and Android

From `apps/mobile`, run `npx expo run:ios` or `npx expo run:android` after installing the native toolchains. Native directories are generated by Expo and are not hand-maintained. Email-code sign-in works without a deep-link callback.

For an Android emulator, use `http://10.0.2.2:3001` for the API. The hosted Supabase URL remains unchanged. The iOS simulator can use `http://localhost:3001` for the API.

For a physical device, set `EXPO_PUBLIC_API_URL` to your computer's LAN IP and keep the device on the same network, or deploy the API and use its HTTPS URL. The hosted Supabase URL remains unchanged. Restart Metro after editing environment variables.

Expo Go can preview screens and test email-code login using the hosted Supabase project.

## API

| Method | Path | Authentication | Result |
| --- | --- | --- | --- |
| GET | `/health` | None | `{ "status": "ok" }` |
| GET | `/profile` | Bearer access token | `200 { "profile": { ... } }` |
| PATCH | `/profile` | Bearer access token | `200 { "profile": { ... } }` |
| GET | `/dashboard?offset=0&limit=50` | Bearer access token | Active litters with offspring trend previews and `nextOffset` |
| GET | `/litters?status=active&offset=0&limit=50` | Bearer access token | `{ "litters": [...], "nextOffset": number \| null }` |
| POST | `/litters` | Bearer access token | `201 { "litter": ... }` |
| GET | `/litters/:id` | Bearer access token | `{ "litter": ... }` |
| PATCH | `/litters/:id` | Bearer access token | `{ "litter": ... }` (status only: `active` / `archived`) |
| GET | `/litters/:litterId/pets` | Bearer access token | `{ "pets": [...] }` |
| POST | `/litters/:litterId/pets` | Bearer access token | `201 { "pets": [...] }` (1–30 pets per batch) |
| GET | `/litters/:litterId/weight-measurements` | Bearer access token | `{ "measurements": [...] }` for the whole litter |
| GET | `/litters/:litterId/pets/:petId` | Bearer access token | `{ "pet": ... }` |
| PATCH | `/litters/:litterId/pets/:petId` | Bearer access token | `{ "pet": ... }` |
| POST | `/litters/:litterId/weight-measurements` | Bearer access token | `201 { "measurements": [...] }` |
| GET | `/litters/:litterId/pets/:petId/weight-measurements` | Bearer access token | `{ "measurements": [...] }` |

Registration accepts `species` (`cat` / `dog`), `name`, `born_on`, `count`, and optional `mother_name`, `father_name`, and `notes`. Unknown fields, including a client-provided `owner_id`, are rejected. Dates must be real, positive-year calendar dates on or before today in UTC. Parent names are plain text, not separate animal records.

Profile reads return a null `kennel_name` when none has been saved. Profile updates accept only `kennel_name`, which is trimmed, may be null or empty to clear it, and is limited to 100 characters. Personal display names are not collected or stored. The API derives ownership from the verified access token. Profile email is read from the Auth session by the app and is not editable through the profile API.

Litter listing is paginated separately by `status` (`active` or `archived`), with `offset` defaulting to 0 and `limit` defaulting to 50 (maximum 100). Pages are ordered by birth date, newest first, with a stable ID tie-breaker. New litters are active; `PATCH /litters/:id` accepts only a status and lets the owner archive or reactivate a litter without deleting its history. The dashboard returns active litters and the six most recent weight measurements per offspring; the selected-litter weight-history endpoint returns all measurements in chronological order. Pet batch inserts are one atomic database statement. Pet sex is required; the litter's reported count is not changed or treated as a hard cap. Offspring lists are ordered oldest-added first; offspring registered in the same batch retain their submitted order. Errors use `{ "error": { "code": "..." } }`; the mobile app translates error codes, not raw server messages. An unowned litter or pet returns the same 404 as a missing resource. Pet updates cannot change litter assignment, and DELETE is not granted.

Weight entry accepts a shared `measured_on` date and a non-empty `measurements` array of `{ pet_id, weight_grams }` entries. Weights are positive whole grams no greater than 2,147,483,647, and dates must be real calendar dates on or after the litter's birth date and on or before today in UTC. Both the API and the database reject pre-birth measurements. Each submitted entry is appended independently, including multiple measurements for the same offspring on the same date. Blank offspring fields are omitted by the app and create no measurement. Batch inserts are atomic; history reads are ordered oldest first, with creation time breaking ties for measurements on the same date. Only the owner of the litter can create or read its offspring weights.

CORS only permits the configured browser origins. Native apps do not depend on CORS for security. Rate limits are per API process/IP; configure trusted proxies and shared limits deliberately when deploying multiple instances. HTTPS is required for production API and Auth URLs.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build -w @litterly/api
```

`npm test` runs API unit tests and mobile form-validation tests without making requests to Supabase or changing hosted data.

Check Expo compatibility and export all three JavaScript targets from `apps/mobile`:

```sh
npx expo-doctor
npx expo export --platform all
```

An export validates JavaScript bundling; it is not an installed iOS/Android binary or an end-to-end UI test. Device navigation, keyboard behavior, deep-link delivery, and visual layout still need manual device testing before release.

## Hosted Supabase Project

1. The dedicated hosted project `blnxhqyweeutxqmggoph` must have the `public.litters` table, its required constraints and grants, and owner-only SELECT/INSERT Row Level Security policies. Review and apply `apps/api/sql/001_create_pets.sql` for pet functionality, `apps/api/sql/002_create_breeder_profiles.sql` for private kennel-name profile storage, `apps/api/sql/004_create_pet_weight_measurements.sql` for dated offspring weights, `apps/api/sql/005_add_pet_insertion_order.sql` for stable oldest-added-first offspring ordering, `apps/api/sql/006_add_litter_status_and_weight_birth_date_guard.sql` for active/archive status and the pre-birth weight guard, and `apps/api/sql/007_create_recent_weight_chart_view.sql` for owner-scoped dashboard chart data. Scripts `004`, `005`, `006`, and `007` require the pet/weight tables created by `001`. Existing deployments must also apply `apps/api/sql/003_remove_profile_display_name.sql`, which deletes the obsolete personal display-name column and values. Verify the project reference and review each script before manually applying it. Ensure the `public` schema is exposed to the Data API for the authenticated API's user-token queries, with grants and RLS still limiting access to each owner's data. Do not apply these scripts to the unrelated project attached to general-purpose Supabase tooling.
2. The **Magic Link** and **Confirm signup** templates should both use the eight-digit `{{ .Token }}` value. Set the hosted OTP length to 8 and configure SMTP for delivery.
3. Before sharing the app, deploy `apps/api` as a Node service (`npm run build -w @litterly/api`, then its `start` script), update `EXPO_PUBLIC_API_URL` to its HTTPS URL, and rebuild the mobile app. Register app identifiers with your Apple/Google developer accounts before store publishing.

Photos, planned litters, pedigrees, shared breeder access, and store distribution remain outside this milestone.
