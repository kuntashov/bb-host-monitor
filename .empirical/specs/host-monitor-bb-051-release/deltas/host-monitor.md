# Host Monitor

## Purpose

Host Monitor provides live host telemetry and read-only snapshots for Fleet Dashboard.

## ADDED Requirements

### Requirement: Monitor a connected host in BB 0.51.0

Host Monitor shall provide the upstream modal threshold display and refresh options, and keep the read-only process RPC used by Fleet Dashboard.

#### Scenario: a compatible release is built
- WHEN GitHub Actions builds the plugin for BB 0.51.0
- THEN its app, server and host bundles identify SDK 0.6.216 and ship with checksums.

#### Scenario: existing dashboards query process telemetry
- WHEN Fleet Dashboard requests the current host process snapshot
- THEN Host Monitor continues to serve the same read-only process result.
