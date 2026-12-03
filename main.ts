import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SPIDER_WEB = 0x1f578; // U+1F578 SPIDER WEB
const VARIATION_SELECTOR_16 = 0xfe0f; // U+FE0F, requests emoji presentation
const DEFAULT_OUTPUT_DIR = "/output";
const ENTRY_FILENAME = "entry.txt";

// Independent literal on purpose: comparing against SPIDER_WEB and
// VARIATION_SELECTOR_16 would always pass, even if one of them had a typo.
const EXPECTED_CODE_POINTS: readonly number[] = [0x1f578, 0xfe0f];

const spiderWeb: string = String.fromCodePoint(SPIDER_WEB, VARIATION_SELECTOR_16);

// Guard 1: the entry must be exactly one grapheme cluster.
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const graphemeCount: number = Array.from(segmenter.segment(spiderWeb)).length;
if (graphemeCount !== 1) {
  throw new Error(`Expected exactly one grapheme cluster, got ${graphemeCount}`);
}

// Guard 2: the entry must be exactly the spider web code points, in order.
const codePoints: number[] = Array.from(spiderWeb, (ch) => ch.codePointAt(0) as number);
if (
  codePoints.length !== EXPECTED_CODE_POINTS.length ||
  codePoints.some((cp, i) => cp !== EXPECTED_CODE_POINTS[i])
) {
  const hex = codePoints.map((cp) => "U+" + cp.toString(16).toUpperCase()).join(" ");
  throw new Error(`Unexpected code points: ${hex}`);
}

const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, ENTRY_FILENAME), spiderWeb, { encoding: "utf8" });
