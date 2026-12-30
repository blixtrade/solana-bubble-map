import test from "node:test";
import assert from "node:assert/strict";
import { renderHtml } from "../lib/render.js";

test("holder rows have visible keyboard focus and Enter activation", () => {
  const html = renderHtml({ holders: [{ owner: "Alice", rank: 1, pct: 5 }], links: [], summary: {} });
  assert.match(html, /tr\.tabIndex = 0/);
  assert.match(html, /tr\.row:focus-visible\s*{[^}]*outline:/);
  assert.match(html, /tr\.addEventListener\("focus".*highlight\(n\.h\.owner, true\)/);
  assert.match(html, /tr\.addEventListener\("blur".*highlight\(n\.h\.owner, false\)/);
  assert.match(html, /tr\.addEventListener\("keydown"[^]*?ev\.key === "Enter"[^]*?open\(n\.h\.owner\)/);
});
