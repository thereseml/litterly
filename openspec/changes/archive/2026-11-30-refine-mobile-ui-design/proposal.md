# Proposal

## Why

The Gluestack migration established reusable controls but largely retained the previous screen composition, leaving screens visually uneven and the litter list less scannable than it could be. A focused design pass can make the app feel cohesive while preserving the product flows; a confirmed React Native Web import cycle currently blocks browser verification, and safe visual review needs local fixtures rather than hosted records.

## What Changes

- Use app-owned Gluestack components consistently for user-facing text, surfaces, buttons, fields, and selectable controls across all current screens.
- Retain React Native primitives only where they provide platform behavior such as safe areas, scrolling, keyboard avoidance, animation, or the accessible weight-entry sheet.
- Improve litter-list cards so species, litter name, birth date, and reported count are easy to scan; give the empty state a clearer visual hierarchy and retain its direct create-litter action.
- Apply consistent section hierarchy, spacing, form grouping, and interaction states across sign-in, litter, pet, profile, and weight screens.
- Patch the NativeWind/React Native CSS web import cycle so Expo Router loads in browsers.
- Add an opt-in, development-only visual preview backed by in-memory auth and API fixtures for empty and populated screens.
- Preserve all existing colors, Inter font, Swedish localization, navigation, validation, accessibility, and API behavior.

## Capabilities

### New Capabilities

- `mobile-interface-design`: A cohesive, accessible Gluestack-based visual system and screen composition for the existing mobile app.

### Modified Capabilities

- None.

## Impact

- Mobile shared UI components, theme tokens, current Expo Router screens, auth/API client selection, and package patching for `react-native-css`.
- Mobile UI and navigation tests, preview isolation tests, and manual visual checks on web, iOS, and Android.
- No server, database, hosted Supabase, production authentication, or production API behavior changes are intended; preview data remains local and ephemeral.

## Scope Notes

- Confirmed: use Gluestack throughout the user-facing app UI while retaining Litterly's existing colors and fonts.
- Assumption: "throughout" means Gluestack for visual and interactive components; React Native layout/platform primitives may remain where needed for correct native behavior.
- The visual preview is a local verification tool, not a shipped user-facing capability. It is enabled only in development by an explicit flag, uses no hosted records, performs no network writes, and resets when the app reloads.
- The styling compatibility patch is temporary maintenance for the installed `react-native-css` release and must be removable when an upstream release includes the same React Native Web origin guards.
