import assert from "node:assert/strict";
import { readTextFile } from "../../server/files";

const [file, baseline, startLine = "2"] = process.argv.slice(2);
assert(file);
const read: typeof readTextFile = baseline ? (await import(baseline)).readTextFile : readTextFile;
const start = performance.now();
const lineNumber = Number(startLine);
const result = await read(file, lineNumber, 4);
const elapsedMs = performance.now() - start;
const updates = result.split("\n").map((line) => JSON.parse(line).params.update.messageId);
assert.deepEqual(updates, Array.from({ length: 4 }, (_, index) => String((lineNumber - 1 + index) % 1_000_000)));
console.log(JSON.stringify({ baseline: Boolean(baseline), elapsedMs }));
