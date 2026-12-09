import assert from "node:assert/strict";
import { replayFile } from "../../server/transcript";

const file = process.argv[2]!;
const baseline = process.argv[3];
const replay: typeof replayFile = baseline ? (await import(baseline)).replayFile : replayFile;
const start = performance.now();
const items = await replay(file);
const elapsedMs = performance.now() - start;
assert.equal(items.length, 601);
assert.equal(items[0]?.type, "notification");
assert.equal(items[1]?.id, "assistant_message:1");
assert.equal(items.at(-1)?.id, "assistant_message:600");
console.log(JSON.stringify({ baseline: Boolean(baseline), elapsedMs }));
