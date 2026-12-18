# Host Monitor Windows Network

## Request

> Fix Windows network statistics collection in Host Monitor using Get-NetAdapterStatistics directly, preserving loopback exclusion and unavailable counters without fallback or timeout changes.

## Goal

Fix Windows network statistics collection in Host Monitor using Get-NetAdapterStatistics directly, preserving loopback exclusion and unavailable counters without fallback or timeout changes.

## Acceptance Criteria

- [ ] [AC-1] Fix Windows network statistics collection in Host Monitor using Get-NetAdapterStatistics directly, preserving loopback exclusion and unavailable counters without fallback or timeout changes.

## Scope

Small, localized, and reversible changes required by the request.

## Non-goals

Unrequested behavior or broader architectural changes.

## Verification

Verification is skipped in Fast. No test authoring, test execution, formal review,
or repository Context maintenance is required. Record the implementation outcome
honestly; promote this same spec to Complex for verified assurance.
