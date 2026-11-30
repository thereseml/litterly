# Pet registration

## Purpose

Register and maintain individual kittens or puppies within a born litter.

## Requirements

### Requirement: Register pets in a litter

The app SHALL let the litter owner register between 1 and 30 pets in one request. Each pet has a name, required sex, and optional notes. The litter's reported count is informational and is not a hard limit on the number of registered pets.

#### Scenario: Valid batch is registered

- **WHEN** the owner submits a valid batch for their litter
- **THEN** all pets in the batch are saved under that litter
- **AND** the API returns the created pets

#### Scenario: Invalid batch is rejected atomically

- **WHEN** a batch is empty, exceeds 30 pets, or contains a pet with invalid fields
- **THEN** the request is rejected
- **AND** no pet in the batch is created

### Requirement: View and edit pets

The app SHALL let the litter owner list, view, and edit pets in that litter. An edit MAY change a pet's name, sex, or notes, but SHALL NOT move it to another litter.

#### Scenario: Owner edits a pet

- **WHEN** the owner submits valid changes to an existing pet in their litter
- **THEN** the editable fields are updated

#### Scenario: Pet is outside the requested litter or is not owned by the requester

- **WHEN** the requester asks for or edits a pet outside their own litter
- **THEN** the API returns the same not-found response used for a missing resource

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

### Requirement: Present weight entry as a dismissible bottom sheet

The litter-level weight-entry dialog SHALL slide up from the bottom of the screen and allow the owner to dismiss it with a downward swipe on its handle without saving unsent weights.

#### Scenario: Owner opens and dismisses weight entry

- **WHEN** the owner opens the weight-entry dialog and swipes down on its handle
- **THEN** the dialog closes
- **AND** no measurements are recorded for the unsent entries

### Requirement: View offspring weight history

The app SHALL show the litter owner all recorded weight measurements for an offspring, including multiple measurements on the same date, in chronological order.

#### Scenario: Owner views an offspring's weight history

- **WHEN** the owner opens an offspring with recorded weight measurements
- **THEN** the app shows each measurement with its date and weight in grams
- **AND** measurements are ordered by date from oldest to newest

#### Scenario: Offspring has no weight measurements

- **WHEN** the owner opens an offspring with no recorded weight measurements
- **THEN** the app indicates that no weights have been recorded

#### Scenario: Requester accesses weight history outside their own litter

- **WHEN** a requester asks to view weight measurements for an offspring in a litter they do not own
- **THEN** the request returns the same not-found behavior used for an inaccessible or missing offspring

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

### Requirement: List offspring oldest-added first

The app SHALL list a litter's offspring in order of when they were added, with the oldest offspring first. Offspring registered in the same batch SHALL retain their submitted order.

#### Scenario: Owner views offspring registered at different times

- **WHEN** the owner views the offspring list for a litter
- **THEN** offspring added earlier appear before offspring added later

#### Scenario: Owner views offspring registered in one batch

- **WHEN** the owner views offspring that were registered together
- **THEN** those offspring appear in the same order in which they were submitted
