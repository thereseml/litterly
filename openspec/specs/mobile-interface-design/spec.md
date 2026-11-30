# Mobile Interface Design Specification

## Purpose

Provides a cohesive, accessible visual language for Litterly's existing screens and an isolated local preview for verifying that design consistently across supported platforms.

## Requirements

### Requirement: Existing screens use a consistent visual hierarchy
The app SHALL present shared controls, headings, surfaces, spacing, and interaction states consistently across all existing screens while preserving Litterly's colors and Inter typography.

#### Scenario: Breeder moves between existing screens
- **WHEN** a breeder navigates between sign-in, litter, pet, profile, and weight screens
- **THEN** the screens retain the same Litterly palette and typography
- **AND** shared controls and content sections use a consistent visual hierarchy

#### Scenario: Breeder views a disabled, selected, busy, or invalid control
- **WHEN** a control is disabled, selected, busy, or invalid
- **THEN** its state is visually distinguishable and remains available to assistive technology

### Requirement: Litter list cards summarize each litter
Each litter card SHALL make the species, litter name, birth date, and reported animal count easy to identify at a glance.

#### Scenario: Breeder scans a non-empty litter list
- **WHEN** the breeder views one or more litters
- **THEN** each card presents its species, name, birth date, and reported count in a clear hierarchy
- **AND** the card remains an accessible action for opening litter details

#### Scenario: Breeder has no litters
- **WHEN** the breeder opens an empty litter list
- **THEN** the empty state explains that no litters are registered
- **AND** a clear action to register a litter is available from that state

### Requirement: Data-entry screens group related information
Existing data-entry screens SHALL visually distinguish required core information from related optional details without changing validation or submission behavior.

#### Scenario: Breeder completes a litter or pet form
- **WHEN** the breeder enters required and optional information
- **THEN** related fields are visually grouped and required fields remain identifiable
- **AND** selected options, validation errors, and submission progress remain clear

### Requirement: Web routes load without styling import cycles
The web application SHALL load its routes without a runtime failure caused by styling compatibility rewriting imports internal to React Native Web.

#### Scenario: Breeder opens the web app
- **WHEN** the web bundle loads the application
- **THEN** the sign-in or signed-in route renders without an import-time exception

### Requirement: Local visual preview is isolated from live services
An explicitly enabled development preview SHALL use ephemeral in-memory identity and data without contacting Supabase or the API, and SHALL remain unavailable in production builds.

#### Scenario: Developer previews populated and empty screens
- **WHEN** local preview is explicitly enabled in development
- **THEN** the app presents deterministic sample or empty data through the normal routes
- **AND** preview mutations exist only in memory and reset on reload

#### Scenario: Preview is disabled
- **WHEN** the preview flag is absent or the app is a production build
- **THEN** the app uses its normal Supabase authentication and API behavior

#### Scenario: Developer changes preview data
- **WHEN** a developer creates or edits a litter, pet, profile, or weight in preview mode
- **THEN** the change is handled by the in-memory fixture
- **AND** no request is sent to Supabase or the API
