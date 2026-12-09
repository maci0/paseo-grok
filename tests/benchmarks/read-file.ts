import assert from "node:assert/strict";
import { readTextFile } from "../../server/files";

const [file, baseline] = process.argv.slice(2);
assert(file);
const read: typeof readTextFile = baseline ? (await import(baseline)).readTextFile : readTextFile;
const start = performance.now();
const result = await read(file, 2, 4);
const elapsedMs = performance.now() - start;
const updates = result.split("\n").map((line) => JSON.parse(line).params.update.messageId);
assert.deepEqual(updates, ["1", "2", "3", "4"]);
console.log(JSON.stringify({ baseline: Boolean(baseline), elapsedMs }));
