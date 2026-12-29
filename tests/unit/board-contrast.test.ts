import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../../src");

// `board` is dark in both themes while `paper` flips to near-black in dark mode,
// so text on a board panel must use `board-ink`.
describe("board panels", () => {
  it("never pair the board background with theme-flipping paper text", () => {
    const offenders = readdirSync(SRC, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .flatMap((file) =>
        readFileSync(path.join(SRC, file), "utf8")
          .split("\n")
          .map((line, i) => ({ line, at: `${file}:${i + 1}` })),
      )
      .filter(({ line }) => /\bbg-board(?![\w-])/.test(line) && /\btext-paper\b/.test(line))
      .map(({ at }) => at);
    expect(offenders).toEqual([]);
  });
});
