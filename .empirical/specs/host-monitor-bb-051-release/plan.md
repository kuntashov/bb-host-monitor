# Host Monitor release plan

- [ ] Apply the upstream 0.1.7 modal changes to the deployed read-only source and preserve process RPC. [AC-2]
- [ ] Pin the target server and SDK in the plugin workspace, then run typecheck, tests and packaging in GitHub Actions. [AC-1]
- [ ] Verify checksums and create the draft release from the successful run. [AC-3]

## Affected tests

- plugins/host-monitor/test/app-registration.test.ts
- plugins/host-monitor/test/sidebar-modal.test.ts
- plugins/host-monitor/test/server-registration.test.ts
- plugins/host-monitor/test/process-server.test.ts
- plugins/host-monitor/test/processes.test.ts
