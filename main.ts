import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function swapLine(line: string): string {
  const chars = [...line];
  for (let i = 0; i + 1 < chars.length; i += 2) {
    const t = chars[i];
    chars[i] = chars[i + 1];
    chars[i + 1] = t;
  }
  return chars.join("");
}

function transform(input: string): string {
  // Input ends with a single trailing LF; strip it, split, re-join.
  // "a\n\n" -> body "a\n" -> lines ["a", ""] (trailing empty preserved).
  const body = input.endsWith("\n") ? input.slice(0, -1) : input;
  const lines = body === "" && input === "" ? [] : body.split("\n");
  return lines.map(swapLine).join("\n") + "\n";
}

mkdirSync(outDir, { recursive: true });

let files: string[] = [];
try {
  files = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort();
} catch {
  files = [];
}

if (files.length === 0) {
  const sample = "abcd\nabc\n\nx\n";
  const out = transform(sample);
  writeFileSync(join(outDir, "output.txt"), out, "utf8");
  writeFileSync(join(outDir, "entry.txt"), out, "utf8");
  console.log("no input found; wrote built-in sample result");
} else {
  const name = files[0];
  const id = name.slice(0, -3);
  const input = readFileSync(join(inDir, name), "utf8");
  const out = transform(input);
  writeFileSync(join(outDir, `${id}.out`), out, "utf8");
  writeFileSync(join(outDir, "output.txt"), out, "utf8");
  writeFileSync(join(outDir, "entry.txt"), out, "utf8");
  // Read-back validation: output line count must match input line count.
  const inLines = input.endsWith("\n") ? input.slice(0, -1).split("\n").length : input.split("\n").length;
  const written = readFileSync(join(outDir, `${id}.out`), "utf8");
  if (!written.endsWith("\n") || written.slice(0, -1).split("\n").length !== inLines) {
    throw new Error("output line count mismatch on read-back");
  }
  console.log(`transformed ${name} -> ${id}.out (${inLines} lines, verified)`);
}
