import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its two beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string:
// - the price beat: a bold, checkable call — Bitcoin closes 2027 above
//   $150,000, a number the end of 2027 can prove right or wrong;
// - the agent beat: what the AI agent does with it — it buys the dip,
//   sells the top, and still blames you for the fees.
// The turn is the blame: the agent is better at trading than you, and
// it knows it. Both anchors are concrete (Bitcoin, the price; the AI
// agent, its trades), the call is honestly hedged by being a falsifiable
// number rather than hype, and the joke lands in one image per beat.
const PRICE_BEAT = "Bitcoin closes 2027 above $150,000,";
const AGENT_BEAT =
  "and your AI agent will have bought the dip, sold the top, and still blamed you for the fees.";

function buildLine(): string {
  return `${PRICE_BEAT} ${AGENT_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, not only white space. This line is 128 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The two beats must join cleanly: exactly one space between them,
  // no double space and no missing space from the composition.
  if (!line.startsWith(`${PRICE_BEAT} ${AGENT_BEAT}`)) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  if (!line.includes("Bitcoin")) {
    fail("entry must hold the concrete anchor: Bitcoin");
  }
  if (!line.includes("$150,000")) {
    fail("entry must hold the concrete anchor: the checkable price call");
  }
  if (!line.includes("AI agent")) {
    fail("entry must hold the concrete anchor: the AI agent");
  }
  if (!line.includes("dip")) {
    fail("entry must hold the concrete anchor: the agent trading");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
