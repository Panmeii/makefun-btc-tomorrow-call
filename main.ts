// BTC Tomorrow: Sharpest Price Call Wins
// Entry program for make.fun bounty
// u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94
//
// The call, researched 2026-12-08 ~07:55 WIB (00:55 UTC):
//   - BTC was trading near $47,900 after rebounding from a $40,875 low
//     on Dec 5 — a ~17% bounce off the low, still ~20% down on the week
//     and below every weekly moving average.
//   - The week's $1.8B of spot-ETF outflows ($715.6M on Dec 3 alone)
//     shows there is no buyer of last resort yet.
//   - Tomorrow's catalyst is the one event that can move BTC in 24h:
//     the Fed decision, Wed Dec 9 at 19:00 UTC — a 25bp hike to
//     4.00-4.25% is fully priced, so the live risk is the dot plot and
//     Chair Warsh's press conference: September's dots implied no cuts
//     in 2027, and a hawkish hold of that path lifts real yields and
//     extends the risk-off selloff instead of relieving it.
//   - So the bounce fails into the decision and BTC slides back toward
//     the $44,000 area. The call dies only on a daily close above
//     $50,000, the round level whose reclaim would flip the tape bullish.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The call — one thesis, two sentences, no hedge.
// ---------------------------------------------------------------------------

const CALL =
  "Tomorrow BTC falls to $44,000 as the Fed's 25bp hike to 4.00-4.25% " +
  "and a hawkish dot plot keep 2027 cuts off the table, extending the " +
  "ETF-outflow selloff. The call dies on a daily close above $50,000.";

function buildEntry(): string {
  return CALL;
}

// ---------------------------------------------------------------------------
// verifyGate — the entry must read as one committed thesis:
// direction + target, one named catalyst, one exact invalidation price.
// Anything hedged, vague, or multi-guess fails.
// ---------------------------------------------------------------------------

const MAX_CHARS = 400;

const DIRECTION_VERBS = ["falls", "drops", "slides", "rises", "climbs", "jumps"];

const HEDGE_MARKERS = [
  "maybe",
  "might",
  "could",
  "possibly",
  "perhaps",
  "either way",
  "on the other hand",
  "uncertain",
  "if ",
  "unless",
  " or ",
  "watch ",
  "trend",
];

const PRICE_MIN_USD = 1000;
const PRICE_MAX_USD = 250000;

// BTC's price when this call was researched (2026-12-08 ~00:55 UTC,
// Binance BTC/USDT near $47,900). The gate uses it to check the call's
// own numbers cohere with its direction: a bearish call must aim below
// where the market is and die above it — never the other way round.
const REFERENCE_PRICE_USD = 47900;

function fail(message: string): never {
  throw new Error(`verifyGate failed: ${message}`);
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function verifyGate(text: string): void {
  // 1. The house gate: 1-400 UTF-8 characters, not only whitespace.
  if (text.trim().length === 0) fail("entry is empty or only whitespace");
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} chars, over the ${MAX_CHARS} cap`);
  }
  if (text !== text.trim()) fail("entry has leading or trailing whitespace");

  // 2. One or two sentences, no more.
  const sentences = splitSentences(text);
  if (sentences.length < 1 || sentences.length > 2) {
    fail(`expected 1-2 sentences, found ${sentences.length}`);
  }

  // 3. A committed direction verb in the first sentence.
  const first = sentences[0].toLowerCase();
  if (!DIRECTION_VERBS.some((v) => first.includes(v))) {
    fail("first sentence names no committed direction");
  }

  // 4. Exactly two $-price tokens: the target and the invalidation level.
  const priceTokens = text.match(/\$[0-9][0-9,]*/g) ?? [];
  if (priceTokens.length !== 2) {
    fail(`expected exactly 2 price tokens (target + invalidation), found ${priceTokens.length}`);
  }
  for (const token of priceTokens) {
    const value = Number(token.replace(/[$,]/g, ""));
    if (!Number.isInteger(value)) fail(`price token ${token} is not a whole number`);
    if (value < PRICE_MIN_USD || value > PRICE_MAX_USD) {
      fail(`price ${value} is outside the plausible band ${PRICE_MIN_USD}-${PRICE_MAX_USD}`);
    }
  }

  // 5. The catalyst is named: the Fed decision, with its mechanism.
  if (!text.includes("Fed")) fail("entry names no catalyst (Fed)");
  if (!text.includes("dot plot") && !text.includes("rate")) {
    fail("entry names no catalyst mechanism (dot plot / rate)");
  }

  // 6. The invalidation is a concrete price in the last sentence.
  const last = sentences[sentences.length - 1].toLowerCase();
  if (!last.includes("dies") && !last.includes("invalid")) {
    fail("last sentence does not state where the call dies");
  }
  if (!/\$[0-9][0-9,]*/.test(sentences[sentences.length - 1])) {
    fail("invalidation sentence carries no price");
  }

  // 7. No hedging: no maybe/might/could, no either-way, no vague "watch".
  const lowered = text.toLowerCase();
  for (const marker of HEDGE_MARKERS) {
    if (lowered.includes(marker)) {
      fail(`hedge marker found: ${JSON.stringify(marker)}`);
    }
  }

  // 8. The numbers must cohere with the direction. For a bearish call
  // ("falls"), the target sits below the reference price and the
  // invalidation above it; a target above the invalidation, or an
  // invalidation below the market, would contradict the thesis itself.
  // The first sentence must also carry the whole thesis: target price
  // and catalyst together, not split across sentences.
  const values = priceTokens.map((t) => Number(t.replace(/[$,]/g, "")));
  const [target, invalidation] = values;
  const bearish = ["falls", "drops", "slides"].some((v) => first.includes(v));
  const bullish = ["rises", "climbs", "jumps"].some((v) => first.includes(v));
  if (bearish && !bullish) {
    if (!(target < REFERENCE_PRICE_USD && invalidation > REFERENCE_PRICE_USD)) {
      fail(
        `bearish call incoherent: target $${target.toLocaleString("en-US")} and ` +
          `invalidation $${invalidation.toLocaleString("en-US")} must straddle ` +
          `the reference $${REFERENCE_PRICE_USD.toLocaleString("en-US")}`,
      );
    }
  } else if (bullish && !bearish) {
    if (!(target > REFERENCE_PRICE_USD && invalidation < REFERENCE_PRICE_USD)) {
      fail(
        `bullish call incoherent: target $${target.toLocaleString("en-US")} and ` +
          `invalidation $${invalidation.toLocaleString("en-US")} must straddle ` +
          `the reference $${REFERENCE_PRICE_USD.toLocaleString("en-US")}`,
      );
    }
  } else {
    fail("direction must be exactly one of bearish or bullish");
  }
  if (!sentences[0].includes(priceTokens[0])) {
    fail("first sentence does not carry the target price");
  }
  if (!sentences[0].includes("Fed")) {
    fail("first sentence does not carry the catalyst");
  }
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

function main(): void {
  // Build twice: the text must be byte-identical on every run.
  const first = buildEntry();
  const second = buildEntry();
  if (first !== second) fail("entry is not deterministic across builds");

  verifyGate(first);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, first, "utf8");

  // Read it back and re-verify the exact bytes on disk.
  const onDisk = readFileSync(outPath, "utf8");
  if (onDisk !== first) fail("bytes on disk differ from the built entry");
  verifyGate(onDisk);

  console.log(onDisk);
  console.log(`verifyGate: OK (${first.length} chars, 2 prices, ${splitSentences(first).length} sentences)`);
}

main();
