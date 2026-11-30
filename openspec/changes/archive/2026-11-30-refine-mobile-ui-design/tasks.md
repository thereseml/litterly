# Tasks

## 1. Shared Visual System

- [x] 1.1 Consolidate recurring headings, section spacing, metadata, and selectable-control states into app-owned Gluestack patterns; verify theme and component tests cover Litterly colors, Inter, and selected/disabled states.
- [x] 1.2 Apply Gluestack components consistently to user-facing text, controls, and surfaces across all current routes while retaining platform-native layout containers; verify UI/navigation tests pass and audit remaining React Native imports for platform-only use.
- [x] 1.3 Document the shared visual patterns and component ownership in the mobile setup documentation; verify the guidance matches the implementation.

## 2. Litter Overview

- [x] 2.1 Refine litter cards to prioritize species, name, date, and count, and integrate a clear create action into the empty state; verify route tests cover each field, accessible card navigation, and the empty-state action.
- [x] 2.2 Check the overview at narrow widths and larger text settings; verify content wraps without clipping and controls remain operable.
- iOS simulator check: the sample overview and litter form rendered on iPhone SE at `accessibility-large`; the card summary wrapped without clipping and remained vertically scrollable to the create action. Web sample and empty overview states were also rendered at 390 CSS pixels; card content wrapped without horizontal overflow.

## 3. Forms and Detail Screens

- [x] 3.1 Group required and optional litter fields and strengthen the batch-pet form hierarchy without hiding fields or changing validation; verify form tests preserve payloads and error behavior.
- [x] 3.2 Apply consistent section and metadata patterns to sign-in, litter detail, pet detail/edit, profile, and weight entry/history; verify existing UI and navigation tests pass with all flows unchanged.

## 4. Integration Verification

- [x] 4.1 Run `npm run typecheck`, `npm run lint`, `npm test`, `npx expo-doctor`, and `npx expo export --platform all`; verify every command succeeds for the updated app.
- [x] 4.2 Patch `react-native-css` so Babel and the web resolver leave React Native Web-origin imports unchanged, apply web theme without a client-rendered script warning, and normalize native numeric text line heights; verify regression tests and a clean, correctly spaced web render.
- [x] 4.3 Add explicitly gated `sample` and `empty` development preview fixtures for auth and all route API operations; verify CRUD stays in memory, resets on reload, and invokes neither Supabase nor HTTP.
- [x] 4.4 Manually inspect sign-in, litter list/empty state, forms, detail, profile, and weight screens on web, iOS, and Android using preview fixtures; record narrow-width, large-text, keyboard, accessibility, and platform findings.
- Manual findings: Chrome at 390 CSS px rendered sample/empty litter lists, sign-in, litter and batch-pet forms, litter/pet detail and edit, profile, and the weight sheet. No preview requests reached external hosts and no web console errors were observed. On iPhone SE (iOS 18.2), the overview and litter form were inspected at accessibility-large; Maestro flows at the standard content size inspected litter/pet detail and edit, profile, and the weight sheet, and exercised sign-in, litter, and numeric-weight input plus a local-only weight save reflected in history. Pixel 7 (Android API 36) rendered sample/empty lists and the same protected routes; keyboard input and the numeric weight sheet were exercised. In-memory fixture changes reset with app reload and no hosted records were changed. The Android debug build displayed Expo's development warning toast at the bottom of the screen; dismissing it exposed the underlying controls. The iOS/Android accessibility hierarchy exposed the expected labels and selectable states, with component-level tests covering checked/disabled semantics.
