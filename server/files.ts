import { createReadStream } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { READ_TEXT_LIMIT } from "./constants";

export async function readTextFile(path: string, line?: number, limit?: number): Promise<string> {
  const start = Math.max(0, (line ?? 1) - 1);
  if (line === undefined && limit === undefined) {
    const chunks: string[] = [];
    let remaining = READ_TEXT_LIMIT;
    for await (const chunk of createReadStream(path, { encoding: "utf8" }) as AsyncIterable<string>) {
      if (chunk.length > remaining) {
        chunks.push(chunk.slice(0, remaining), "\n[truncated]");
        return chunks.join("");
      }
      chunks.push(chunk);
      remaining -= chunk.length;
    }
    return chunks.join("");
  }

  // Preserve Array.slice semantics for nonstandard numeric arguments.
  if (!Number.isSafeInteger(start) || (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 0))) {
    const lines = (await readFile(path, "utf8")).split("\n");
    return lines.slice(start, limit === undefined ? lines.length : start + limit).join("\n");
  }

  const chunks: Buffer[] = [];
  let skip = start;
  let take = limit ?? Infinity;
  for await (const chunk of createReadStream(path, { highWaterMark: 256 * 1024 }) as AsyncIterable<Buffer>) {
    if (take === 0) return "";
    let offset = 0;
    while (skip > 0) {
      const newline = chunk.indexOf(10, offset);
      if (newline === -1) break;
      offset = newline + 1;
      skip--;
    }
    if (skip > 0) continue;
    if (take !== Infinity) {
      for (let newline = chunk.indexOf(10, offset); newline !== -1; newline = chunk.indexOf(10, newline + 1)) {
        if (--take === 0) {
          chunks.push(chunk.subarray(offset, newline));
          return Buffer.concat(chunks).toString("utf8");
        }
      }
    }
    chunks.push(chunk.subarray(offset));
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function writeTextFile(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, "utf8");
}
