import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as api from "../index.js";

test("programmatic entrypoint exports public API", () => {
  assert.ok("fetchHolders" in api, "missing export fetchHolders");
  assert.ok("buildClusters" in api, "missing export buildClusters");
  assert.ok("summarize" in api, "missing export summarize");
  assert.ok("renderHtml" in api, "missing export renderHtml");
  assert.ok("mapToken" in api, "missing export mapToken");
});

test("CLI --version and -v print package version", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const bin = fileURLToPath(new URL("../bin/bubble-map.js", import.meta.url));
  for (const flag of ["--version", "-v"]) {
    const r = spawnSync(process.execPath, [bin, flag], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), version);
  }
});

test("toCsv exports holder ranks, clusters, and funders cleanly", async () => {
  const { toCsv } = await import("../lib/holders.js");
  const csv = toCsv([{ rank: 1, owner: "Wallet1", label: 'LP, "Pool"', pct: 12.3456, kind: "AMM", cluster: 2, insider: true, funder: "Funder1" }]);
  const lines = csv.split("\n");
  assert.equal(lines.length, 2);
  assert.equal(lines[0], "rank,owner,label,pct,kind,cluster,insider,funder");
  assert.ok(lines[1].includes('"LP, ""Pool"""'));
  assert.ok(lines[1].includes("12.3456,AMM,2,true,Funder1"));
});
