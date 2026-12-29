import test from "node:test";
import assert from "node:assert/strict";
import { pad } from "../lib/core.js";
import { holderCell } from "../lib/format.js";

const owner = "Abcde1234567890vwxyz";

test("labelled insider retains its terminal marker", () => {
  assert.equal(holderCell({ label: "Creator", owner, insider: true }), "Creator *");
});

test("unlabelled insider retains its terminal marker", () => {
  assert.equal(holderCell({ owner, insider: true }), "Abcde…vwxyz *");
});

test("plain holder has no marker", () => {
  assert.equal(holderCell({ label: "Pool", owner, insider: false }), "Pool");
  assert.equal(holderCell({ owner, insider: false }), "Abcde…vwxyz");
});

test("long insider labels cannot hide the marker when the table truncates them", () => {
  const cell = pad(holderCell({ label: "A".repeat(40), owner, insider: true }), 24);
  assert.equal(cell.length, 24);
  assert.equal(cell, "A".repeat(21) + "… *");
});
