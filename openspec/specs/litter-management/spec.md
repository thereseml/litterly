# Litter management

## Purpose

Record and review a breeder's born cat or dog litters.

## Requirements

### Requirement: Create a litter

The app SHALL let an authenticated breeder create a litter with species, name, birth date, and reported litter size. The breeder MAY also provide parent names and notes.

#### Scenario: Valid litter is created

- **WHEN** an authenticated breeder submits valid litter details
- **THEN** the litter is saved under that breeder's account
- **AND** the app shows the created litter

#### Scenario: Invalid litter details are rejected

- **WHEN** a breeder submits an unsupported species, invalid or future date, empty name, or count outside the supported range
- **THEN** the request is rejected with a validation error
- **AND** no litter is created

### Requirement: List and view own litters

The app SHALL show a breeder only their own litters, distinguish active from archived litters, place active litters before archived litters, and allow the breeder to open any listed litter.

#### Scenario: Breeder opens their litter list

- **WHEN** an authenticated breeder requests their litters
- **THEN** the response contains only litters owned by that breeder
- **AND** active litters appear before archived litters
- **AND** litters within each status are ordered by birth date, newest first

#### Scenario: Breeder has more than 100 litters

- **WHEN** a breeder owns more than 100 litters
- **THEN** the breeder can continue through the registry to reach older owned litters
- **AND** no owned litter is permanently omitted because of a fixed first-page limit

#### Scenario: Breeder opens an archived litter

- **WHEN** a breeder selects one of their archived litters
- **THEN** the app opens that litter's details and preserves access to its offspring and weight history

#### Scenario: Breeder requests another user's or a missing litter

- **WHEN** a breeder requests a litter they do not own, or a litter that does not exist
- **THEN** the API returns the same not-found response

### Requirement: Archive an owned litter

The app SHALL let a breeder archive an active litter without deleting the litter or its related offspring and weight records.

#### Scenario: Breeder archives an active litter

- **WHEN** a breeder archives one of their active litters
- **THEN** the litter's status changes to archived
- **AND** the litter no longer appears among active litters on the overview
- **AND** the litter remains available in the Kullar registry

### Requirement: New litters are active

A newly created litter SHALL have active status until its breeder archives it.

#### Scenario: Breeder creates a litter

- **WHEN** a breeder successfully creates a litter
- **THEN** the litter is listed as active
- **AND** it is eligible to appear on the overview

### Requirement: Reactivate an archived litter

The app SHALL let a breeder return an archived litter to active status without changing or deleting its offspring and weight records.

#### Scenario: Breeder reactivates an archived litter

- **WHEN** a breeder reactivates one of their archived litters
- **THEN** the litter's status changes to active
- **AND** the litter appears among active litters on the overview
- **AND** the litter appears before archived litters in the Kullar registry
