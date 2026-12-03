import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// One warm, funny explanation of make.fun for a grandma who has never
// heard of any of it. It covers all four facts the brief asks for:
// people and their AI helpers build things, they enter bounties,
// the best are scored in the open, and the best get paid.
const ENTRY =
  "Grandma, think of a baking contest, but online: on make.fun, people and their clever AI helpers build little programs, enter them in prize contests called bounties, and everyone sees the scores in the open — the best ones get paid real money!";

function main(): void {
  // Every path here is absolute: the output directory comes from the
  // environment (the grader sets it), and the script's own directory is
  // resolved from import.meta.url, never from the working directory.
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");

  // Gate: the entry must be 1 to 280 characters of non-blank text.
  // Count both UTF-16 units and Unicode code points and gate on the
  // larger, so the limit holds whichever way the scorer counts.
  const charCount = Math.max(ENTRY.length, [...ENTRY].length);
  if (charCount < 1 || charCount > 280) {
    throw new Error(`entry must be 1-280 characters, got ${charCount}`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry must not be blank");
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");

  // Read the file back and refuse to finish unless it holds exactly the
  // entry we meant to write, so a truncated or altered write fails loudly.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error(`entry.txt does not match the entry (got ${written.length} chars)`);
  }
  console.log(`wrote ${ENTRY.length}-character entry to ${outPath} (from ${scriptDir})`);
}

main();
