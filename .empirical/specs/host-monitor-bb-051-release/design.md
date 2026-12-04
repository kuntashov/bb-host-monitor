# Implementation design

Start from the fork's current main on the dedicated release branch. Restore only plugins/host-monitor from deployed revision 25c5f74. Apply the upstream 0.1.6 to 0.1.7 scoped diff, retaining both sides where modal refresh and read-only process registration overlap. Keep the existing RPC identity and the native Windows/Linux data collectors.

Pin only Host Monitor's SDK and build tool to BB 0.51.0. Use the existing monorepo npm lock and a dedicated workflow that works inside plugins/host-monitor. The job checks types, existing tests, SDK/identity metadata and the packed prebuilt bundles. The same verified artifact and SHA-256 go into a GitHub draft release. Standalone daemon and desktop checks belong to the separately approved deployment window.
