# Host Monitor on BB 0.51.0

## Outcome

Ship a draft GitHub release for the deployed Host Monitor variant, built in GitHub Actions for BB 0.51.0 and Plugin SDK 0.6.216.

## Scope

Carry upstream Host Monitor 0.1.7 modal thresholds and refresh behavior onto the installed read-only source at 25c5f74. Preserve process telemetry RPC inputs and outputs used by Fleet Dashboard, including Windows UTF-8 output. Keep other packages unchanged.

## Risks

The server and host bundles both depend on the target SDK and daemon protocol. Conflicting upstream modal and read-only server edits must both survive. Installed telemetry must never be treated as a build target.

## Acceptance and verification

GitHub Actions runs the plugin's typecheck, current tests and app/server/host builds, and verifies SDK metadata and the packed artifact. A draft release holds the verified package and SHA-256 checksum. Live Windows and Linux integration remains an explicitly separate pre-deployment check. No deployment, service changes, provider updates, merge or publication to npm.
