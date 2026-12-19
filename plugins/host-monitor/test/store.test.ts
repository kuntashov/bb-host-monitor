import assert from "node:assert/strict";
import test from "node:test";
import Database from "better-sqlite3";

import type { DashboardConfig, MachineSnapshot } from "../contract.ts";
import { defaultDashboardConfig } from "../dashboard-config.ts";
import { HostMonitorStore, hostMonitorMigrations, MAX_RENDER_POINTS } from "../store.ts";

function snapshot(sampledAtMs: number, cpuPercent: number): MachineSnapshot {
  const capacity = { totalBytes: 100, usedBytes: 50, availableBytes: 50, usagePercent: 50 };
  return {
    sampledAtMs,
    durationMs: 300,
    system: {
      hostname: "fixture",
      osName: "Fixture Linux",
      platform: "linux",
      arch: "x64",
      kernelRelease: "6.0",
      kernelVersion: "fixture",
      uptimeSeconds: 100,
      bootedAtMs: Math.max(0, sampledAtMs - 100_000),
    },
    network: { receiveBytesPerSecond: 1000, sendBytesPerSecond: 500 },
    cpu: { model: "Fixture CPU", logicalCores: 8, usagePercent: cpuPercent, loadAverage: [1, 2, 3] },
    memory: capacity,
    swap: null,
    disk: { path: "/", ...capacity },
    issues: [],
  };
}

test("append-only migrations upgrade the prior single-machine schema", () => {
  const db = new Database(":memory:");
  try {
    for (const migration of hostMonitorMigrations.slice(0, 9)) db.exec(migration);
    for (const migration of hostMonitorMigrations.slice(9)) db.exec(migration);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as Array<{ name: string }>;
    assert.ok(tables.some((table) => table.name === "machine_samples"));
    assert.ok(tables.some((table) => table.name === "fleet_samples"));
    assert.ok(tables.some((table) => table.name === "host_dashboard_configs"));
  } finally {
    db.close();
  }
});

test("dashboard configuration persists independently per host and corrupt rows fall back", () => {
  const db = new Database(":memory:");
  try {
    for (const migration of hostMonitorMigrations) db.exec(migration);
    const store = new HostMonitorStore(db);
    const alpha: DashboardConfig = defaultDashboardConfig();
    alpha.panels.reverse();
    alpha.panels[0]!.visible = false;
    const bravo: DashboardConfig = defaultDashboardConfig();
    bravo.panels[0]!.visible = false;
    assert.deepEqual(store.dashboardConfig("host-alpha"), defaultDashboardConfig());
    store.saveDashboardConfig("host-alpha", alpha, 1);
    store.saveDashboardConfig("host-bravo", bravo, 2);
    assert.deepEqual(new HostMonitorStore(db).dashboardConfig("host-alpha"), alpha);
    assert.deepEqual(store.dashboardConfig("host-bravo"), bravo);

    db.prepare("UPDATE host_dashboard_configs SET config_json = ? WHERE host_id = ?").run(
      JSON.stringify({ version: 1, panels: [{ metric: "network", visualization: "timeseries" }] }),
      "host-bravo",
    );
    const migrated = store.dashboardConfig("host-bravo");
    assert.equal(migrated.version, 2);
    assert.equal(migrated.panels[0]?.metric, "network");
    assert.equal(migrated.panels[0]?.visible, true);

    db.prepare("UPDATE host_dashboard_configs SET config_json = ? WHERE host_id = ?").run("not json", "host-alpha");
    assert.deepEqual(store.dashboardConfig("host-alpha"), defaultDashboardConfig());
  } finally {
    db.close();
  }
});

test("history is isolated per host and never exceeds 720 relative buckets", () => {
  const db = new Database(":memory:");
  try {
    for (const migration of hostMonitorMigrations) db.exec(migration);
    const store = new HostMonitorStore(db);
    const since = 1_001;
    const until = since + 30 * 24 * 60 * 60_000;
    for (let index = 0; index <= 900; index += 1) {
      const at = Math.round(since + (until - since) * index / 900);
      store.insert("host-alpha", snapshot(0, index % 100), at);
    }
    store.insert("host-bravo", snapshot(0, 99), until);

    const alpha = store.history("host-alpha", since, until);
    const bravo = store.history("host-bravo", since, until);
    assert.ok(alpha.length > 0);
    assert.ok(alpha.length <= MAX_RENDER_POINTS);
    assert.ok(alpha.every((point) => point.collectedAtMs >= since));
    assert.deepEqual(bravo.map((point) => point.cpuPercent), [99]);
    assert.equal(bravo[0]?.collectedAtMs, until);
  } finally {
    db.close();
  }
});

test("retention upgrade preserves measurements and indexes both query patterns", () => {
  const db = new Database(":memory:");
  try {
    const previous = hostMonitorMigrations.findIndex((sql) => sql.includes("CREATE TABLE IF NOT EXISTS host_dashboard_configs")) + 1;
    assert.ok(previous > 0);
    for (const migration of hostMonitorMigrations.slice(0, previous)) db.exec(migration);
    const store = new HostMonitorStore(db);
    store.insert("a", snapshot(100, 25), 100);
    store.insert("b", snapshot(100, 50), 100);
    for (const migration of hostMonitorMigrations.slice(previous)) db.exec(migration);
    assert.equal(store.history("a", 0, 200)[0]?.cpuPercent, 25);
    assert.equal(store.history("b", 0, 200)[0]?.cpuPercent, 50);
    const details = (sql: string) => (db.prepare("EXPLAIN QUERY PLAN " + sql).all() as { detail: string }[]).map((r) => r.detail).join(" ");
    assert.match(details("DELETE FROM fleet_samples WHERE collected_at < 10"), /SEARCH .*fleet_samples_collected_at/);
    assert.match(details("SELECT * FROM fleet_samples WHERE host_id='a' AND collected_at >= 10"), /SEARCH .*sqlite_autoindex_fleet_samples/);
  } finally {
    db.close();
  }
});

test("pruning keeps the cutoff, skips intervening samples and retries after failure", () => {
  const db = new Database(":memory:");
  try {
    for (const migration of hostMonitorMigrations) db.exec(migration);
    const store = new HostMonitorStore(db);
    const hour = 3_600_000;
    const now = 30 * 24 * hour + 100;
    for (const t of [99, 100, 100 + hour]) store.insert("a", snapshot(t, 25), t);
    const times = () => db.prepare("SELECT collected_at FROM fleet_samples ORDER BY collected_at").pluck().all();
    store.pruneIfDue(now);
    assert.deepEqual(times(), [100, 100 + hour]);
    store.pruneIfDue(now + hour - 1);
    assert.deepEqual(times(), [100, 100 + hour]);
    db.pragma("query_only = ON");
    assert.throws(() => store.pruneIfDue(now + hour), /readonly/);
    db.pragma("query_only = OFF");
    store.pruneIfDue(now + hour);
    assert.deepEqual(times(), [100 + hour]);
  } finally {
    db.close();
  }
});
