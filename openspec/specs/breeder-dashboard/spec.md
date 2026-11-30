# breeder-dashboard Specification

## Purpose

Give breeders a focused overview of active litters and quick access to recurring weight-recording tasks, while keeping the complete litter registry easy to reach.

## Requirements

### Requirement: Show active litters on the overview
The overview SHALL show active litters with a compact trend of individual offspring weights and indicate the recency and coverage of weight recording for each litter.

#### Scenario: Breeder reviews active litter trends
- **WHEN** a breeder opens the overview with active litters that have weight measurements
- **THEN** each active litter is represented separately with individual offspring weight trends
- **AND** the overview does not combine measurements from different litters into one trend

#### Scenario: Active litter has no weight measurements
- **WHEN** an active litter has no recorded weights
- **THEN** its overview entry indicates that weights have not yet been recorded
- **AND** provides a clear action to record weights for that litter

#### Scenario: Breeder opens a litter from its overview trend
- **WHEN** a breeder selects an active litter's trend on the overview
- **THEN** the app opens that litter's detailed view with access to its individual weight history

### Requirement: Start a litter weigh-in from the overview
The overview SHALL provide a weight-entry shortcut for each active litter that opens weight entry for that litter.

#### Scenario: Breeder starts a weigh-in for an active litter
- **WHEN** a breeder selects the weight-entry shortcut on an active litter
- **THEN** weight entry opens for the selected litter with its offspring available to weigh
- **AND** the breeder can record weights for the whole litter or leave some offspring blank

### Requirement: Navigate between overview and litter registry
The app SHALL provide persistent bottom navigation between the overview and the page listing all litters.

#### Scenario: Breeder switches between primary pages
- **WHEN** a breeder is on either the overview or the litter registry
- **THEN** both destinations remain available through the bottom navigation
