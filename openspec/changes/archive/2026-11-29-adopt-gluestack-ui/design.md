# Design

## Context

The mobile app is Expo SDK 58 / React Native 0.88 with Expo Router and a web target. It currently centralizes colors, typography, page layout, buttons, fields, notices, and loading UI in `src/components/ui.tsx`; route screens use React Native primitives. No Tailwind, NativeWind, UniWind, or global CSS configuration is present. See `proposal.md` for motivation and scope.

## Goals / Non-Goals

**Goals:**
- Provide reusable components for every existing route while preserving Litterly's warm palette, Inter typography, responsive composition, and existing interactions.
- Use one shared token/theme source for native and web.
- Make component source app-owned so Litterly can customize it without vendor-specific runtime coupling.
- Verify the toolchain on a small route before migrating the rest of the app.

**Non-Goals:**
- Change Expo Router navigation, authentication, localization, validation rules, API calls, or server behavior.
- Redesign the product, introduce dark mode, or add new screens/features.
- Keep the old shared UI as a permanent second component system after migration.

## Decisions

### Use Gluestack UI v5's copy-in components

Use the Gluestack CLI to scaffold and add only the components needed by existing screens, then keep their source in the mobile app for direct customization. Gluestack v5 is a component source workflow rather than a conventional pre-styled runtime package; its configuration and copied source become part of this repository.

Alternative considered: React Native Paper. Paper was removed after its default component styling did not preserve the visual character the user preferred.

### Use NativeWind v5 as the styling engine

Use NativeWind v5 with Tailwind CSS v4 for this Expo app. Gluestack's CLI rejects its NativeWind v4 mode for Expo and falls back to NativeWind v5. Pin `react-native-css@3.1.0-rc.1` explicitly because the CLI's broader `^3.0.4` range resolves to a release that does not satisfy NativeWind v5's peer requirement. Keep the generated configuration minimal and centralize existing colors, font family, and recurring dimensions in shared tokens/utilities.

Alternative considered: UniWind. Although it supports Expo and web, its dependency graph conflicts with Gluestack's current `@legendapp/motion` peer dependency. NativeWind v4 is stable but the Gluestack CLI does not support its v4 setup mode for Expo.

### Use the documented npm peer-resolution workaround

Gluestack's current NativeWind v5 RC declares a prerelease peer graph that npm rejects against `@legendapp/motion`'s stable `nativewind >=4` range. Keep exact NativeWind and React Native CSS RC pins and set `legacy-peer-deps=true` in the root `.npmrc`, as Gluestack's installation guidance recommends for peer-resolution failures, so root/workspace installs and CI use the same resolution behavior.

Alternative considered: leave standard npm peer enforcement enabled. That makes clean installs fail on the current Gluestack RC peer ranges before the app can be built. Revisit and remove the workaround when upstream peer ranges no longer require it.

### Preserve Litterly's theme through tokens, not library defaults

Map the existing palette and Inter typography into UniWind/Gluestack tokens before migrating controls. Customize copied components to match the current neutral surfaces, restrained borders, spacing, and rounded corners. The migration replaces implementation primitives, not the established visual design.

### Pilot before migrating all existing routes

Set up the styling engine and theme, then migrate sign-in as the pilot. Verify font loading, focused/disabled/loading inputs and buttons, and the exported web/native bundles. If that works, migrate litter list/create/detail, pet add/detail/edit, profile, and weight entry/history in route groups, with tests alongside each group. Preserve the accessible React Native modal/gesture shell for the weight sheet if a Gluestack overlay cannot retain its current dismissal and accessibility behavior; use Gluestack components for its content and controls.

## Risks / Trade-offs

- [CLI setup may rewrite Expo Router, Metro, Babel, CSS, or entry configuration] -> Inspect generated diffs and retain existing router/font/auth providers; avoid replacing project configuration wholesale.
- [NativeWind v5 and its React Native CSS release candidate may not work with the exact SDK 58 / RN 0.88 workspace or web bundler] -> Validate the sign-in pilot with typecheck, Expo Doctor, and exports for web, iOS, and Android before continuing; stop if web compatibility fails.
- [The root legacy-peer setting suppresses peer validation for all workspace installs] -> Pin the affected RC dependencies, verify the installed tree and Expo Doctor, and remove the setting when upstream peer ranges are corrected.
- [Tailwind classes can make existing one-off styling harder to understand] -> Keep shared tokens and component variants centralized; avoid duplicating arbitrary classes across screens.
- [Gluestack defaults may still shift the UI away from the original design] -> Treat the sign-in pilot's visual comparison as a checkpoint and tune theme/component source before route-wide migration.
- [Copied components increase local maintenance responsibility] -> Add only used components, keep custom changes small, and document how to update or replace them.

## Migration Plan

1. Replace NativeWind v4/Tailwind v3 with NativeWind v5/Tailwind v4, pin the required React Native CSS RC, add the approved root npm peer-resolution setting, then initialize Gluestack using its NativeWind v5 Expo path without altering unrelated Expo Router/auth setup.
2. Map existing palette and Inter typography to shared theme tokens; migrate sign-in as a pilot and add component/theme tests.
3. If the pilot passes compatibility and visual checks, migrate remaining routes in groups and add route tests for each group's existing flows.
4. Run typecheck, lint, tests, Expo Doctor, and all-platform export; manually inspect iOS, Android, and web screens.
5. Document setup and tokens. If the pilot fails and a supported NativeWind alternative is not a practical fit, remove the tooling/configuration and retain the original custom UI.

## Open Questions

- None that block implementation. NativeWind v5 is selected because it is the Gluestack CLI's Expo path; peer compatibility and web support remain gated by the sign-in pilot and Expo checks.
