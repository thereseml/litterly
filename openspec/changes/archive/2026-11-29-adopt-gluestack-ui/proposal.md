# Proposal

## Why

Litterly currently builds its screens and shared controls from React Native primitives, so common interface patterns must be assembled and styled by the app. Adopting Gluestack UI will provide reusable, customizable building blocks across native and web while keeping Litterly's existing visual identity.

## What Changes

- Adopt Gluestack UI v5 with NativeWind v5 and Tailwind CSS v4 for this Expo app.
- Use the root npm legacy-peer resolution setting required by Gluestack's current NativeWind v5 RC dependency graph, with explicit styling-engine peer pins.
- Map the existing Litterly color palette and Inter typography into shared Gluestack theme tokens.
- Migrate all currently implemented mobile screens and shared controls to Gluestack components where suitable, preserving navigation, localization, validation, loading/error states, accessibility, and data behavior.
- Start with a sign-in screen pilot to verify Expo SDK 58, React Native 0.88, and native/web rendering before continuing the full migration.
- Keep the current product visual identity and responsive layouts; this is a component/tooling migration, not a product redesign.

## Capabilities

### New Capabilities
- `mobile-ui-components`: Existing app screens use consistent, accessible, reusable UI components while retaining Litterly's theme and behavior across supported platforms.

### Modified Capabilities
- None.

## Impact

- Mobile dependencies, root npm peer-resolution configuration, and styling/bundler configuration for the chosen Gluestack styling engine.
- Shared UI components and all existing Expo Router screens, plus component/route tests and mobile documentation.
- No API, database, authentication, or data-access behavior changes.

## Scope Notes

- Confirmed: Gluestack UI is the selected library; adopting its Tailwind-based styling approach is acceptable; preserve Litterly's colors and Inter typography; migrate the existing implemented UI.
- Updated engine choice: use NativeWind v5 / Tailwind v4 because the Gluestack CLI falls back to this engine for Expo. Pin `react-native-css@3.1.0-rc.1` to satisfy NativeWind v5's peer requirement, then verify Expo SDK 58 / React Native 0.88 and web compatibility during the sign-in pilot.
- Confirmed: use a root `.npmrc` with `legacy-peer-deps=true` so clean workspace installs can reproduce Gluestack's documented RC dependency workaround; keep package versions pinned and validate Expo compatibility explicitly.
- The earlier `adopt-react-native-paper` proposal is superseded by this change; Paper was removed and the original custom UI restored before this proposal.
