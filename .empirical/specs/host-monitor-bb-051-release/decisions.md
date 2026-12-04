# Decisions

## D-001: Port only Host Monitor onto the release branch

Status: Accepted

### Evidence

The deployed 25c5f74 provides Fleet Dashboard's process RPC and UTF-8 PowerShell output. Upstream b4f9ded adds threshold colors and configurable refresh. The deployed branch is 320 commits behind the fork's main.

### Options

Merge the complete upstream branch, or apply the upstream delta only to the installed Host Monitor source.

### Chosen approach

Restore the deployed subtree on a release branch based on the fork main and apply the scoped upstream delta. Use GitHub Actions to typecheck, test and build the plugin with SDK 0.6.216.

### Trade-offs and risks

A scoped port keeps unrelated plugins out of the release, at the cost of resolving overlaps in server registration. Process telemetry remains read-only. The build workflow and draft release will not deploy the plugin to any live BB instance.

### Verification

Run the existing process and modal tests, assert all three bundle SDK markers, and check the package and SHA-256 from the successful run.
