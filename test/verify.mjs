import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { PAY_TO_ADDRESS } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { buildSampleZipBuffer, buildZipBuffer, inspectStablecoinLogs, issueKitToken, verifyKitToken } from "../src/txVerifier.js";
import {
  aggregateWhaleConsensus,
  computeWalletAnalytics,
  scoreLeaderboardRow,
  validateLeaderboardParams,
  validateWalletParams,
} from "../src/whaleEngine.js";

async function runTests() {
  console.log("1) Unit test: Parameter validation & leaderboard scoring...");
  assert.equal(validateLeaderboardParams({ timePeriod: "week", category: "crypto", limit: 10 }).category, "CRYPTO");
  assert.equal(validateLeaderboardParams({ timePeriod: "hourly" }).ok, false);
  assert.equal(validateWalletParams({ wallet: "http://127.0.0.1" }).ok, false);
  assert.equal(validateWalletParams({ wallet: "0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e" }).ok, true);

  const sniper = scoreLeaderboardRow({ rank: 1, user_id: "0x1111111111111111111111111111111111111111", pnl: 50000, volume: 150000 });
  assert.equal(sniper.efficiencyTier, "ALPHA_SNIPER");
  assert.equal(sniper.copyEligible, true);

  const mm = scoreLeaderboardRow({ rank: 2, user_id: "0x2222222222222222222222222222222222222222", pnl: 10000, volume: 12000000 });
  assert.equal(mm.efficiencyTier, "HIGH_CHURN_MM");
  assert.equal(mm.copyEligible, false);

  console.log("2) Unit test: Wallet HHI, closed win-rate & multi-whale consensus...");
  const dossier = computeWalletAnalytics({
    wallet: "0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e",
    openPositions: [
      { title: "M1", condition_id: "c1", outcome: "Yes", current_value: 600, unrealized_pnl: 100 },
      { title: "M2", condition_id: "c2", outcome: "No", current_value: 400, unrealized_pnl: 50 },
    ],
    closedPositions: [
      { title: "C1", realized_pnl: 200 },
      { title: "C2", realized_pnl: 100 },
      { title: "C3", realized_pnl: -50 },
    ],
    trades: [],
  });
  assert.equal(dossier.summary.totalOpenExposureUsd, 1000);
  assert.equal(dossier.summary.concentrationHhi, 5200);
  assert.equal(dossier.summary.closedWinRatePct, 66.67);

  const consensus = aggregateWhaleConsensus([
    { wallet: "0x1", userName: "W1", rank: 1, pnlUsd: 100000, positions: [{ condition_id: "c1", title: "M1", outcome: "Yes", current_value: 5000, avg_price: 0.4, current_price: 0.6 }] },
    { wallet: "0x2", userName: "W2", rank: 2, pnlUsd: 80000, positions: [{ condition_id: "c1", title: "M1", outcome: "Yes", current_value: 4000, avg_price: 0.5, current_price: 0.6 }] },
  ]);
  assert.equal(consensus[0].alignedWhales, 2);
  assert.equal(consensus[0].convictionTag, "HIGH_CONVICTION_CONSENSUS");

  console.log("3) Unit test: ZIP builder, HMAC token & 5-chain USDC/USDT verification...");
  const fullZip = buildZipBuffer();
  assert.equal(fullZip.subarray(0, 4).toString("hex"), "504b0304");
  const sampleZip = buildSampleZipBuffer();
  assert.equal(sampleZip.subarray(0, 4).toString("hex"), "504b0304");
  const tok = issueKitToken({ payer: "0x1", chain: "arbitrum", tokenSymbol: "USDT", txHash: "0x" + "a".repeat(64), amountUsd: 19 });
  assert.equal(verifyKitToken(tok).valid, true);

  const match = inspectStablecoinLogs({
    chainKey: "arbitrum",
    logs: [{
      address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
      topics: [
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
        "0x" + "0".repeat(64),
        "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase(),
      ],
      data: "0x" + (19_000_000n).toString(16).padStart(64, "0"),
    }],
  });
  assert.equal(match.matched, true);
  assert.equal(match.tokenSymbol, "USDT");

  console.log("4) Integration test: HTTP routes, 402-first, x402 headers & MCP...");
  const server = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const p of [
      "/", "/guides/polymarket-smart-money-leaderboard-api", "/report", "/badge.svg",
      "/icon.svg", "/robots.txt", "/sitemap.xml", "/llms.txt",
      "/.well-known/x402.json", "/.well-known/mcp.json", "/openapi.json",
      "/api/health", "/api/sample/leaderboard", "/api/sample/wallet", "/api/sample/consensus",
      "/api/kit-manifest", "/api/sample-kit",
    ]) {
      const r = await fetch(`${base}${p}`);
      assert.equal(r.status, 200, `Expected 200 on ${p}, got ${r.status}`);
      const h = await fetch(`${base}${p}`, { method: "HEAD" });
      assert.equal(h.status, 200, `Expected HEAD 200 on ${p}`);
    }

    for (const paid of ["/api/whale/leaderboard", "/api/whale/wallet", "/api/whale/consensus"]) {
      const r = await fetch(`${base}${paid}`);
      assert.equal(r.status, 402, `Expected 402 on ${paid}`);
      const pr = r.headers.get("payment-required");
      assert.ok(pr && pr.length < 8192, `Compact PAYMENT-REQUIRED missing on ${paid}`);
      const expose = r.headers.get("access-control-expose-headers") || "";
      assert.ok(expose.includes("PAYMENT-REQUIRED"));
    }

    const mcpRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpRes.status, 200);
    const mcpData = await mcpRes.json();
    assert.equal(mcpData.result.tools.length, 6);
    assert.ok(mcpData.result.tools.every((t) => t.annotations?.readOnlyHint === true));
  } finally {
    server.close();
  }

  console.log("5) CLI & stdio MCP roundtrip test...");
  const stdioOut = spawnSync("node", ["bin/cli.mjs", "--stdio"], {
    input: '{"jsonrpc":"2.0","id":7,"method":"tools/list"}\n',
    encoding: "utf8",
  });
  assert.equal(stdioOut.status, 0);
  assert.equal(JSON.parse(stdioOut.stdout.trim()).result.tools.length, 6);

  const sampleCli = spawnSync("node", ["bin/cli.mjs", "--sample"], { encoding: "utf8" });
  assert.equal(sampleCli.status, 0);
  assert.equal(JSON.parse(sampleCli.stdout).leaderboard.sample, true);

  console.log("ALL WHALEPULSE TESTS PASSED!");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
