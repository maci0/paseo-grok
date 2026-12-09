import assert from "node:assert/strict";
import { listGrokSessions } from "../../server/sessions";

const [home, baseline] = process.argv.slice(2);
assert(home);
const list: typeof listGrokSessions = baseline ? (await import(baseline)).listGrokSessions : listGrokSessions;
for (let sample = 0; sample < 5; sample++) {
  const start = performance.now();
  const rows = await list(home, { limit: 100, query: "fixture" });
  const elapsedMs = performance.now() - start;
  assert.equal(rows.length, 100);
  assert.equal(rows[0]?.title, "fixture 9999");
  assert.equal(rows.at(-1)?.title, "fixture 9900");
  console.log(JSON.stringify({ baseline: Boolean(baseline), elapsedMs }));
}
