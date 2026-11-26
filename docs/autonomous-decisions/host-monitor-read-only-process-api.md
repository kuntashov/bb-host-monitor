# Host Monitor read-only process API decisions

- Base the fork on `host-monitor/v0.1.6` (`f9836254c0286296d36f2b2af4c03cd7160823b8`), matching the installed server version.
- Keep package name `bb-plugin-host-monitor`, so the BB plugin id remains `host-monitor`.
- Add a separate server and host RPC instead of changing `listProcesses`; the existing UI and termination path therefore retain their owner, lifetime, confirmation, and identity checks.
- Give Windows read-only collection its own PowerShell script with two CIM samples and no owner APIs. Sort complete sampled rows before applying the caller's limit.
- Build with `bb-app` 0.48.1 and Plugin SDK 0.6.104. Publish a commit-addressed Actions artifact and use an exact Git commit as the verified installation source.
- Leave upstream `.empirical` state unchanged because its unrelated active features prevent starting a new Empirical feature in a clean clone.
