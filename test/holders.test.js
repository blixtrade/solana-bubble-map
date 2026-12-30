import test from "node:test";
import assert from "node:assert/strict";

process.env.SOLANA_RPC_GAP_MS = "0";
const { fetchHolders } = await import("../lib/holders.js");

function stub(t, topHolders, accounts) {
  const methods = [];
  const knownAccounts = { Alice: { name: "Pool", type: "AMM" }, b: { name: "Team", type: "CREATOR" } };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "https://api.rugcheck.xyz/v1/tokens/M/report") {
      return Response.json({ topHolders, knownAccounts, token: { supply: 1000 } });
    }
    const { method } = JSON.parse(options.body);
    methods.push(method);
    if (!accounts && method === "getTokenSupply") return Response.json({ error: { code: -1, message: "unavailable" } });
    const value = method === "getMultipleAccounts" ? accounts : { uiAmountString: "200" };
    return Response.json({ result: { value } });
  });
  return methods;
}

const live = (owner, amount, mint = "M") => ({
  data: { parsed: { info: { owner, mint, tokenAmount: { uiAmountString: String(amount) } } } },
});

test("live balances and supply replace stale data, excluding closed, foreign and empty accounts", async t => {
  const methods = stub(t, ["a", "b", "c", "d", "e"].map(address => ({ address, pct: 99 })),
    [live("Alice", 20), live("Bob", 10), null, live("Carol", 100, "other"), live("Dan", 0)]);
  const { holders } = await fetchHolders("M");
  assert.deepEqual(methods, ["getMultipleAccounts", "getTokenSupply"]);
  assert.deepEqual(holders.map(h => [h.owner, h.amount, h.pct, h.label, h.kind]), [
    ["Alice", 20, 10, "Pool", "AMM"], ["Bob", 10, 5, "Team", "CREATOR"],
  ]);
});

test("RPC error retains the report without system placeholders", async t => {
  const methods = stub(t, [
    { address: "a", owner: "Alice", uiAmount: 13, pct: 4 },
    { address: "b", owner: "1".repeat(32), uiAmount: 99, pct: 40 },
  ]);
  const { holders } = await fetchHolders("M");
  assert.deepEqual(methods, ["getMultipleAccounts", "getTokenSupply"]);
  assert.deepEqual(holders.map(h => [h.owner, h.amount, h.pct]), [["Alice", 13, 4]]);
});

test("no reported holders fails before RPC", async t => {
  const methods = stub(t, []);
  await assert.rejects(fetchHolders("M"), /No holder data/);
  assert.deepEqual(methods, []);
});

test("all reported accounts closed", async t => {
  stub(t, [{ address: "a" }], [null]);
  await assert.rejects(fetchHolders("M"), /No live holder accounts/);
});
