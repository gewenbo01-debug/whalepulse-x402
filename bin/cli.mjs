#!/usr/bin/env node
/**
 * WhalePulse x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL, DEFAULT_WALLET } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";
import {
  getSampleConsensus,
  getSampleLeaderboard,
  getSampleWalletDossier,
  runLeaderboardQuery,
  runWalletDossier,
  runWhaleConsensus,
} from "../src/whaleEngine.js";

function runStdioMcp() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const res = await handleMcpRequest(rpc, { baseUrl: CANONICAL_URL, headers: {} });
      if (res !== null) process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--stdio")) {
    runStdioMcp();
    return;
  }

  if (args.includes("--sample")) {
    console.log(
      JSON.stringify(
        {
          leaderboard: getSampleLeaderboard(),
          wallet: getSampleWalletDossier(),
          consensus: getSampleConsensus(),
        },
        null,
        2
      )
    );
    return;
  }

  const lbIdx = args.indexOf("--leaderboard");
  if (lbIdx >= 0) {
    const timePeriod = args[lbIdx + 1] && !args[lbIdx + 1].startsWith("--") ? args[lbIdx + 1] : "week";
    const category = args[lbIdx + 2] && !args[lbIdx + 2].startsWith("--") ? args[lbIdx + 2] : "OVERALL";
    console.log(JSON.stringify(await runLeaderboardQuery({ timePeriod, category, limit: 10 }), null, 2));
    return;
  }

  const wIdx = args.indexOf("--wallet");
  if (wIdx >= 0) {
    const wallet = args[wIdx + 1] && !args[wIdx + 1].startsWith("--") ? args[wIdx + 1] : DEFAULT_WALLET;
    console.log(JSON.stringify(await runWalletDossier({ wallet, limit: 10 }), null, 2));
    return;
  }

  const cIdx = args.indexOf("--consensus");
  if (cIdx >= 0) {
    const topN = Number(args[cIdx + 1]) || 5;
    const category = args[cIdx + 2] && !args[cIdx + 2].startsWith("--") ? args[cIdx + 2] : "OVERALL";
    console.log(JSON.stringify(await runWhaleConsensus({ topN, timePeriod: "week", category }), null, 2));
    return;
  }

  console.log(`WhalePulse x402 CLI (${CANONICAL_URL})
Usage:
  whalepulse-x402 --sample
  whalepulse-x402 --leaderboard [week|day|month|all] [OVERALL|CRYPTO|POLITICS|SPORTS]
  whalepulse-x402 --wallet ${DEFAULT_WALLET}
  whalepulse-x402 --consensus 5 [OVERALL|CRYPTO|POLITICS]
  whalepulse-x402 --stdio`);
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
});
