# Proposal

## Why

Breeders return to Litterly as litters grow, especially to record and review offspring weights. A dashboard focused on active litters, quick weigh-ins, and individual growth trends would make repeat tasks easier while keeping every litter accessible in one organized registry.

## What Changes

- Add an overview dashboard and persistent bottom navigation between the overview and the all-litters page.
- Show compact individual weight trends and a litter-specific weight-entry shortcut for active litters on the overview.
- Add breeder-managed active and archived litter statuses; keep active litters before archived litters on the all-litters page.
- Allow breeders to reactivate archived litters.
- Provide a detailed individual weight chart from a selected litter, using days for histories under one week and weeks thereafter.
- Reject weight measurements dated before the litter's birth.
- Ensure the all-litters page can present every owned litter, beyond the current 100-litter response limit.

## Capabilities

### New Capabilities

- `breeder-dashboard`: Overview dashboard and top-level navigation for recurring breeder tasks.

### Modified Capabilities

- `litter-management`: Add active/archive lifecycle and status-ordered listing of all owned litters.
- `pet-registration`: Add pre-birth weight-date validation and individual weight-trend presentation.

## Impact

- Mobile navigation, overview, litter list and detail screens, and Swedish product copy.
- API and persistence behavior for litter status, listing all litters, and retrieving weight data for charts.
- Mobile and API tests for status transitions, chart data presentation, and weight-date boundaries.
- Preserve authenticated owner-scoped access and existing Row Level Security guarantees.
