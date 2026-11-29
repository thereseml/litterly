# Tasks

## 1. Toolchain Compatibility and Setup

- [x] 1.1 Verify Gluestack UI v5 and NativeWind v5 / Tailwind v4 support against Expo SDK 58 / React Native 0.88, pin `react-native-css@3.1.0-rc.1`, and verify the resolved styling packages with `npm ls --depth=0` and `npx expo-doctor`.
- [x] 1.2 Add root `.npmrc` with `legacy-peer-deps=true` for the documented Gluestack RC peer workaround, then initialize Gluestack through its NativeWind v5 Expo path while preserving Expo Router, font, safe-area, and auth setup; verify `npm ci`, typecheck, and `npx expo export --platform all`.

## 2. Theme and Sign-In Pilot

- [x] 2.1 Map Litterly's existing color palette and Inter typography into shared Gluestack/NativeWind v5 tokens and provider setup; verify focused tests cover token mapping and a themed component renders.
- [x] 2.2 Migrate shared controls and the sign-in screen to Gluestack components while preserving email-code validation, autofill, busy/disabled states, and localized feedback; verify focused component and sign-in interaction tests.
- [x] 2.3 Manually inspect the sign-in pilot on iOS, Android, and web for font loading, keyboard/autofill behavior, accessibility states, and visual match to the prior Litterly UI; proceed to full migration only if the pilot meets these checks.

## 3. Migrate Existing Routes

- [x] 3.1 Migrate litter list, create, and detail screens to Gluestack components while preserving navigation, species selection, validation, and loading/error states; verify focused litter route tests.
- [x] 3.2 Migrate pet add, detail, and edit screens while preserving batch editing, sex selection, validation, save behavior, and navigation; verify focused pet route tests.
- [x] 3.3 Migrate profile, weight entry, and weight history UI while preserving profile updates, measurement payloads, accessibility, keyboard handling, and the current accessible weight-sheet dismissal behavior; verify focused profile and weight-flow tests.

## 4. Documentation

- [x] 4.1 Document Gluestack UI, NativeWind v5/Tailwind v4 setup, Litterly theme tokens, component ownership/update approach, and any development-build requirements in the mobile setup docs; verify the commands and configuration descriptions match the implemented project.

## 5. Final Verification

- [x] 5.1 Run `npm run typecheck`, `npm run lint`, `npm test`, `npx expo-doctor`, and `npx expo export --platform all`; verify all complete successfully.
- [x] 5.2 Manually inspect sign-in, form, list, detail, profile, and weight screens on iOS, Android, and web for theme consistency, keyboard behavior, accessibility, and layout regressions; record platform-specific findings before completion.
