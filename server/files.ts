import { createReadStream } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { READ_TEXT_LIMIT } from "./constants";

export async function readTextFile(path: string, line?: number, limit?: number): Promise<string> {
  const start = Math.max(0, (line ?? 1) - 1);
  const stream = () => createReadStream(path, { encoding: "utf8" });
  const chunks: string[] = [];
  if (line === undefined && limit === undefined) {
    let remaining = READ_TEXT_LIMIT;
    for await (const chunk of stream() as AsyncIterable<string>) {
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

  let skip = start;
  let take = limit ?? Infinity;
  for await (const chunk of stream() as AsyncIterable<string>) {
    if (take === 0) return "";
    let offset = 0;
    while (skip > 0) {
      const newline = chunk.indexOf("\n", offset);
      if (newline === -1) break;
      offset = newline + 1;
      skip--;
    }
    if (skip > 0) continue;
    if (take !== Infinity) {
      for (let newline = chunk.indexOf("\n", offset); newline !== -1; newline = chunk.indexOf("\n", newline + 1)) {
        if (--take === 0) {
          chunks.push(chunk.slice(offset, newline));
          return chunks.join("");
        }
      }
    }
    chunks.push(chunk.slice(offset));
  }
  return chunks.join("");
}

export async function writeTextFile(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, "utf8");
}
