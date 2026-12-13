// SPDX-License-Identifier: MIT
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const LINE =
  "Congrats on presenting my idea at all-hands as yours — between that and your nephew's promotion, I've learned talent here is hereditary and theft counts as leadership.";

function validate(line: string): void {
  if (!line || line.trim() !== line) throw new Error("Line must be non-empty without surrounding whitespace.");
  if (line.includes("\n") || line.includes("\r")) throw new Error("Line must be a single line.");
  if (line.length > 200) throw new Error(`Line exceeds 200 characters: ${line.length}`);
  if (/https?:\/\/|www\./i.test(line)) throw new Error("Line must not contain a URL.");
  // Reject control characters (except none expected in a single line).
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) throw new Error("Line must not contain control characters.");
  }
}

async function main(): Promise<void> {
  validate(LINE);
  console.log(LINE);
  console.log(`Characters: ${LINE.length}/200`);

  const candidates = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
  let written: string | null = null;
  let lastError: unknown = null;
  for (const target of candidates) {
    try {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, LINE + "\n", "utf8");
      written = target;
      break;
    } catch (err) {
      lastError = err;
    }
  }
  if (!written) throw lastError instanceof Error ? lastError : new Error("Could not write entry.txt");

  const readBack = await readFile(written, "utf8");
  if (readBack !== LINE + "\n") throw new Error("Read-back verification failed.");
  console.log(`Wrote and verified: ${written}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
