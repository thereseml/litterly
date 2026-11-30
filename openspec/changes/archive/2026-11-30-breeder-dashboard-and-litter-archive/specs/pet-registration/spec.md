# Spec Delta

## MODIFIED Requirements

### Requirement: Record dated offspring weights
The app SHALL let a litter owner add positive whole-number weight measurements in grams for any subset of offspring in a litter, using one shared date for each bulk entry. Each supplied weight SHALL be recorded as a separate measurement; offspring without a supplied weight SHALL remain unchanged. The shared measurement date SHALL be on or after the litter's birth date and SHALL NOT be in the future.

#### Scenario: Owner records weights for a subset of offspring
- **WHEN** the owner submits weights for some offspring using a shared date
- **THEN** a dated measurement in grams is added for each offspring with a supplied weight
- **AND** no measurement is added for offspring with blank weights

#### Scenario: Owner records multiple measurements for one offspring on one date
- **WHEN** the owner submits another weight for an offspring on a date that already has a measurement
- **THEN** the new measurement is recorded separately without replacing the earlier measurement

#### Scenario: Owner records a valid weight on the litter's birth date
- **WHEN** the owner submits a positive whole-number weight dated on or after the litter's birth date and not in the future
- **THEN** the dated measurement is recorded for the selected offspring

#### Scenario: Owner submits a pre-birth or future measurement date
- **WHEN** the owner submits a weight with a date before the litter's birth or after the current date
- **THEN** the entry is rejected
- **AND** no measurement is recorded

#### Scenario: Invalid weight is rejected
- **WHEN** the owner submits a supplied weight that is not a positive whole number of grams
- **THEN** the weight entry is rejected
- **AND** no invalid measurement is recorded

## ADDED Requirements

### Requirement: Present individual offspring weight trends
The app SHALL present weight trends per offspring in the detailed view of a litter, without combining different offspring into a single weight trend.

#### Scenario: Breeder views trends for a litter with multiple measured offspring
- **WHEN** a breeder opens the detailed weight view for a litter with measurements for multiple offspring
- **THEN** each offspring's measurements are distinguishable as that offspring's own trend
- **AND** the breeder can identify the offspring associated with a trend

#### Scenario: Breeder views weight trends for a litter younger than one week
- **WHEN** the litter is less than seven days old
- **THEN** the weight trend's age scale is labeled in days

#### Scenario: Breeder views weight trends for a litter at least one week old
- **WHEN** the litter is seven or more days old
- **THEN** the weight trend's age scale is labeled in weeks
- **AND** exact measurement dates remain available in the detailed weight history
