# Design

## Context

See `proposal.md` for motivation and the delta specs for observable behavior. The signed-in app currently uses one Expo Router stack whose index is the 100-item litter list. The API also caps `GET /litters` at 100 and exposes weight history one offspring at a time. Litter and weight SQL scripts are manually applied to the hosted project; normal API access uses the breeder's Supabase token and owner-scoped RLS.

## Goals / Non-Goals

**Goals:**
- Make the overview and complete litter registry distinct, persistent top-level destinations.
- Support active/archive status without deleting litter or weight data.
- Supply compact and detailed per-offspring weight trends without per-animal request fan-out.
- Enforce the no-pre-birth measurement rule for both API and direct Data API writes.

**Non-Goals:**
- Buyer access, sharing, or notifications.
- Expected-weight guidance, health judgments, or comparisons between different litters.
- Deleting litters or their history when archiving.

## Decisions

### Keep bottom navigation in the existing signed-in stack

Use an accessible bottom bar for Overview and Kullar within the existing signed-in stack, showing it on those two root routes and hiding it on nested detail/profile routes. Switch between the root routes without adding tab-history entries; retain the existing stack header, profile control, and nested litter/offspring back navigation. The Expo Router JavaScript Tabs navigator was tested but caused a web runtime failure while loading React Native Web's `FlatList` export, so the custom bar avoids adding that import path without changing the user-facing navigation. A single scrolling page with dashboard and registry sections was also considered, but it would make the all-litter list and repeat weigh-ins compete for space.

### Persist status on each litter and make archive reversible

Add an `active`/`archived` status with new litters defaulting to active. Status changes must be owner-scoped and must not delete or move litter, offspring, or weight records. Reactivation sets the litter back to active. The overview requests active litters only; Kullar presents active before archived, with newest birth date first within each status.

The Kullar UI loads each status in pages so breeders can reach records beyond the current 100-item API limit. Keep filtering and ordering owner-scoped in the API; do not fetch another owner's rows and filter in the client.

### Batch weight data for charts

Add owner-scoped aggregate reads for the overview and a selected litter rather than calling the existing per-offspring history endpoint once per animal. Batch-load active litters and offspring using the authenticated request client. A `security_invoker` view over weight measurements limits the overview to the six most recent measurements per offspring; the selected-litter endpoint reads complete histories in one batch. Group measurements by litter and offspring in the API response. Keep the existing per-offspring endpoint for its current history screen unless it becomes redundant during implementation.

The overview uses a compact, unlabeled-per-point multi-series preview for each litter, with each offspring kept as a separate series and a separate latest-weigh-in/coverage summary. The selected litter view provides readable offspring labels and access to full chronological measurements. Use age-relative horizontal labels: days for litter ages below seven days, weeks from seven days onward. Exact dates remain in the detailed history. Use existing chart-capable dependencies where practical; any dense-series limitations must be checked with both small and large litters.

### Enforce measurement dates at both API and database boundaries

The API must load the owned litter's birth date and reject a batch dated before it, while preserving the current future-date and positive-whole-gram checks. Because authenticated users can also reach the Supabase Data API, add a database-level insert guard for the cross-table birth-date rule; API validation alone is insufficient. Keep table grants and RLS owner-scoped, and do not introduce service-role access.

### Extend the manually applied SQL workflow additively

Add numbered SQL scripts after the current `005` scripts. Before applying them, verify the existing `public.litters` schema, grants, and owner policies in the dedicated Litterly project. The scripts should default existing rows to active, add the status and weight-date protections, and expose the chart view only to authenticated users. The view must run with invoker security so underlying owner RLS remains effective. Do not apply SQL to a hosted project as part of implementation without explicit confirmation.

## Risks / Trade-offs

- [Many offspring make a compact multi-series chart hard to read] -> Show only a compact preview on Overview, provide readable series identification and full history on the litter screen, and manually verify maximum-size litters on narrow screens.
- [Dashboard history payload grows as measurements accumulate] -> Keep dashboard data batched and limited to points needed for the compact preview; load complete history only for a selected litter/offspring.
- [Adding owner-scoped update access can weaken litter RLS if too broad] -> Grant/update only the status field, retain verified-owner checks in the API, and add owner-isolation tests; review the SQL against deployed policies before manual application.
- [Offset pagination can shift as litters are archived or reactivated] -> Use deterministic ordering with a stable ID tie-breaker and refresh the relevant status list after a status change.
- [A manual database script can be applied to the wrong project] -> Document the dedicated project reference and require an explicit project check before applying; leave hosted SQL application as a manual release step.

## Migration Plan

1. Review the deployed `public.litters` definition and RLS/grants in the dedicated project; prepare and review the additive SQL script without applying it automatically.
2. Apply the SQL script to the dedicated project before deploying API code that reads or writes status and validates direct measurement inserts.
3. Deploy API support for status, pagination, batched dashboard/chart reads, and birth-date validation.
4. Deploy the mobile tabs, dashboard, registry, and charts. Existing litters default to active and remain visible.
5. If application rollback is needed, roll back the app/API while retaining the additive status data and database protections. Do not drop the status column or constraints if archived records exist; prefer a forward fix or explicitly preserve status data before any destructive rollback.

## Open Questions

None for the agreed behavior. Exact chart spacing and line styling can be tuned during implementation without changing the requirements.
