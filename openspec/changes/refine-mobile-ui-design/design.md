# Design

## Context

The app already has Gluestack UI v5 copy-in components, NativeWind v5 theme tokens, shared button/field/notice/loading wrappers, and migrated routes. Screens still compose many headings and sections directly. Manual web review exposed a confirmed `react-native-css` circular import when React Native Web's own imports are rewritten; manual review also needs an isolated data source. See `proposal.md` and `specs/mobile-interface-design/spec.md` for scope and user-visible requirements.

## Goals / Non-Goals

**Goals:**
- Make Gluestack components the consistent source for all user-facing controls, text, and surfaces.
- Establish reusable screen/section/card patterns while preserving current responsive and native behavior.
- Improve litter-list scanability, empty-state direction, and grouping of required versus optional form details.
- Keep Litterly's existing palette, Inter typography, localized copy, accessibility semantics, and flows.
- Restore browser rendering and provide local-only fixtures to inspect routes without hosted records or network writes.

**Non-Goals:**
- Replace React Native platform primitives for safe-area handling, scrolling, keyboard avoidance, animation, or the custom accessible weight sheet.
- Add new routes, shipped product capabilities, persistent data, icons/fonts, or runtime dependencies; a pinned development-only patch tool may be added if needed to apply the package workaround reproducibly.
- Change navigation, validation, API calls, or server behavior.
- Change production auth/API behavior, persist preview data, or access hosted Supabase for visual review.

## Decisions

### Use Gluestack for the visible UI layer, not every layout primitive

Use the app-owned Gluestack `Text`, `Card`, `Button`, `Input`, `Textarea`, `Pressable`, and other needed copied components for visible text and interactive/surface elements. Consolidate recurring page titles, section headings, metadata, and selectable options into small shared variants where reuse improves consistency. Keep React Native `View` and platform containers for composition and native capabilities; replacing those with library wrappers would add little user value and risk keyboard, scroll, and bottom-sheet behavior.

Alternative considered: replace every React Native `View`/`ScrollView` with a Gluestack wrapper. Rejected because it treats implementation purity as a design goal, adds abstraction without visible benefit, and could regress the existing accessible weight-entry sheet.

### Make litter cards scannable with existing data

Present the species as a compact label, the litter name as the primary text, and birth date/count as secondary metadata with clear grouping. Keep the whole card as one accessible action and retain the same details route. In the empty state, combine its explanation and create-litter action in one visually distinct surface. Do not add imagery or infer additional status from the reported count.

Alternative considered: add species illustrations or decorative icons. Rejected for this pass because the project has no established icon set and the existing species text already communicates the data without adding assets or visual noise.

### Group form content without hiding existing fields

Keep required litter fields together as the primary group and move parent names/notes into a clearly labeled optional-details group. Preserve form order where it supports data entry, validation, keyboard traversal, and existing screen-reader labels. For batch pet registration, retain one card per pet and make each pet heading and sex selection state more prominent rather than introducing collapsible sections.

Alternative considered: hide optional fields behind an accordion. Rejected because it adds interaction and can make existing breeder data less discoverable; no user requirement asks to reduce form length.

### Keep the theme source and shared component ownership

Use existing CSS theme tokens and Inter font loading. Centralize reusable variants in the existing shared UI layer or copied Gluestack component source rather than adding route-specific arbitrary colors and spacing. Keep Swedish product copy in the existing locale resource.

Alternative considered: introduce a new design-token or icon dependency. Rejected because current tokens cover the needed palette/type and this refinement does not require new runtime dependencies.

### Keep web styling imports and native text metrics compatible

The installed `react-native-css` transformer rewrites imports originating inside React Native Web, causing a circular `FlatList` import before the web app renders. Add a reproducible package patch that excludes React Native Web origin files in both the Babel import plugin and web Metro resolver. Keep userland component rewriting enabled. Remove the patch when an upstream release includes both guards. In the app-owned web UI, apply theme classes from a layout effect instead of rendering an executable `<script>` child, and normalize numeric React Native `lineHeight` values to pixel lengths in the DOM `span` text primitive.

Alternative considered: disable NativeWind's global component handling or replace Expo Router's web renderer. Rejected because it risks breaking app-owned Gluestack styling and is broader than the targeted origin guard. Keeping a script child for pre-paint theming is rejected because React Native Web reports it as an unsupported client-rendered script. Letting numeric line heights pass through unchanged is rejected because it creates multi-hundred-pixel text lines in browsers.

### Use an explicitly gated in-memory preview

When `EXPO_PUBLIC_UI_PREVIEW` selects `sample` or `empty`, and only while `__DEV__` is true, provide a preview identity and route-complete fixture API. Keep the normal screens and route handlers so layout and interactions are realistic; route API operations to mutable in-memory fixtures that reset on reload. The preview must not create a Supabase session, request a token, call `fetch`, or persist data. Production builds always use normal auth/API paths.

Alternative considered: create a hosted test account and records. Rejected because data persists in the dedicated hosted project and is unnecessary for a visual check.

## Risks / Trade-offs

- [A full shared-component pass could subtly change native control sizing or accessibility] -> Keep platform containers and semantics intact, add focused component/route tests, and inspect all supported targets manually.
- [Denser list cards may feel cramped on narrow screens or with larger text] -> Use wrapping/flexible layout, preserve content order, and verify small-screen and enlarged-text layouts.
- [Optional-field grouping may shift error messages away from the relevant field] -> Keep validation behavior unchanged and ensure errors remain visible in the form context.
- [The migrated app's prior manual visual gate is still outstanding] -> Treat device/browser inspection as required before claiming the final UI pass is verified.
- [A development preview could accidentally leak into a production build] -> Gate it with both an explicit environment flag and the compile-time `__DEV__` constant; test the disabled path and make preview service calls structurally bypass network clients.
- [The upstream package may change its built file layout] -> Keep the patch small, verify its paths during clean install, and remove it once upstream guards are released.

## Migration Plan

1. Refine shared text, section, selection, and surface patterns; add component-level tests before applying them broadly.
2. Update the litter list and empty state, then add route tests for all litter-card content and the create action.
3. Group required and optional form content and apply shared patterns to pet, profile, sign-in, litter-detail, and weight screens without changing their flows.
4. Add and test the narrow React Native Web origin guards, then add a `__DEV__`-only in-memory preview with explicit sample/empty modes and no network access.
5. Run the full test suite, Expo Doctor, and all-platform exports; start the web app and verify routes render from fixtures.
6. Inspect web and available iOS/Android targets at narrow and enlarged text settings. Record any target that remains unavailable; never use hosted user data as a substitute for preview fixtures.

## Open Questions

- None. The preview mode is explicitly development-only and uses no persisted or hosted data.
