# Decisions: Host Monitor Bb 051 Release

Record concise, externally reviewable evidence and choices here. Do not store
private chain-of-thought, prompts, credentials, secrets, or scratchpad text.

## D-001: Select the implementation approach

Status: Proposed

### Evidence

<!-- Repository facts, user constraints, or measured behavior. -->

### Options

<!-- Two or more viable approaches. -->

### Chosen approach

<!-- Change Status to Accepted and state the chosen approach. -->

### Trade-offs and risks

<!-- Costs, limitations, failure modes, and mitigations. -->

### Verification

<!-- Checks that will prove the decision was implemented correctly. -->

## Release baseline and testing

- The comparison of refs found the deployed branch hundreds of unrelated commits behind the fork's main. Use a scoped source restore and a three-way merge of the host plugin subtree, with the branch based on main.
- Keep process RPC unchanged for Fleet Dashboard. The upstream 0.1.7 diff covers threshold colors and refresh cadence, not process telemetry.
- Use GitHub Actions for builds and tests. The requested boundary is a draft artifact with no installation or deployment.
