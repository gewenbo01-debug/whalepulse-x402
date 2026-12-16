/**
 * Production files bundled inside the $19 WhalePulse Smart-Money Kit ZIP and free 2-file sample kit.
 */

export function buildSampleKitFiles() {
  return [
    {
      name: "README-SAMPLE.md",
      content: `# WhalePulse x402 — Sample Polymarket Smart-Money Starter

Live endpoint: https://whalepulse.psyverse.fun
Paid Base USDC routes ($0.01-$0.02, up to 75% cheaper than $0.04 competitors):
- GET /api/whale/leaderboard?timePeriod=week&category=OVERALL ($0.01)
- GET /api/whale/wallet?wallet=0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e ($0.02)
- GET /api/whale/consensus?topN=5&timePeriod=week ($0.02)

Run locally without per-call fees:
  npx -y github:gewenbo01-debug/whalepulse-x402 --stdio
`,
    },
    {
      name: "polymarket-v2-leaderboard-mini.mjs",
      content: `// Zero-dependency Polymarket Data API v2 leaderboard reader with ROI-on-volume filter
export async function fetchSmartLeaderboard(timePeriod = "week", category = "OVERALL", limit = 10) {
  const url = \`https://data-api.polymarket.com/v2/leaderboard?timePeriod=\${timePeriod}&orderBy=PNL&category=\${category}&limit=\${limit}\`;
  const json = await (await fetch(url)).json();
  return (json.data || []).map((r) => ({
    rank: r.rank,
    wallet: r.user_id,
    userName: r.user_name,
    pnlUsd: Number(r.pnl || 0),
    volumeUsd: Number(r.volume || 0),
    roiPct: r.volume > 0 ? Number(((r.pnl / r.volume) * 100).toFixed(2)) : null,
  }));
}
`,
    },
  ];
}

export function buildWhalePulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# WhalePulse Smart-Money Kit (v1.0)

Zero-dependency Node.js + Python toolkit for Polymarket Data API v2 PnL leaderboards, open/closed position dossiers, HHI concentration math, multi-whale copy-trade consensus, and x402 Base USDC execution.
Support & Full Bundle ($59): https://sovereign-ai.psyverse.fun · Payment Portal: https://psyverse.fun/payment
`,
    },
    {
      name: "polymarket-leaderboard-scorer.mjs",
      content: `// Score Polymarket Data API v2 traders and flag high-churn market makers
export async function getCopyEligibleWhales({ timePeriod = "week", category = "OVERALL", limit = 15 } = {}) {
  const url = \`https://data-api.polymarket.com/v2/leaderboard?timePeriod=\${timePeriod}&orderBy=PNL&category=\${category}&limit=\${limit}\`;
  const { data = [] } = await (await fetch(url)).json();
  return data
    .map((r) => {
      const pnl = Number(r.pnl || 0);
      const vol = Number(r.volume || 0);
      const roiPct = vol > 0 ? (pnl / vol) * 100 : 0;
      return { rank: r.rank, wallet: r.user_id, name: r.user_name, pnl, vol, roiPct: Number(roiPct.toFixed(2)) };
    })
    .filter((t) => t.pnl > 0 && t.roiPct >= 2);
}
`,
    },
    {
      name: "wallet-dossier-hhi.mjs",
      content: `// Fetch open + closed Polymarket positions and compute HHI concentration + win rate
export async function inspectWhaleWallet(wallet) {
  const base = "https://data-api.polymarket.com";
  const [openJ, closedJ] = await Promise.all([
    fetch(\`\${base}/v2/positions?user=\${wallet}&limit=20\`).then((r) => r.json()),
    fetch(\`\${base}/v2/positions?user=\${wallet}&status=CLOSED&limit=20\`).then((r) => r.json()),
  ]);
  const open = openJ.data || [];
  const closed = closedJ.data || [];
  const totalVal = open.reduce((s, p) => s + Math.max(0, Number(p.current_value || 0)), 0);
  const hhi = totalVal > 0 ? open.reduce((s, p) => s + ((Math.max(0, Number(p.current_value || 0)) / totalVal) * 100) ** 2, 0) : 0;
  const wins = closed.filter((c) => Number(c.realized_pnl || c.total_pnl || 0) > 0).length;
  return {
    wallet,
    totalExposureUsd: Number(totalVal.toFixed(2)),
    concentrationHhi: Math.round(hhi),
    closedWinRatePct: closed.length ? Number(((wins / closed.length) * 100).toFixed(2)) : null,
  };
}
`,
    },
    {
      name: "whale-consensus-radar.mjs",
      content: `// Aggregate top N whales into aligned vs contested market consensus signals
export function buildConsensus(walletPositionSets) {
  const byMarket = new Map();
  for (const { wallet, positions } of walletPositionSets) {
    for (const p of positions) {
      const k = \`\${p.condition_id}:\${p.outcome}\`;
      const cur = byMarket.get(k) || { title: p.title, outcome: p.outcome, whales: new Set(), exposureUsd: 0 };
      cur.whales.add(wallet);
      cur.exposureUsd += Number(p.current_value || 0);
      byMarket.set(k, cur);
    }
  }
  return [...byMarket.values()]
    .map((x) => ({ title: x.title, outcome: x.outcome, whaleCount: x.whales.size, exposureUsd: Number(x.exposureUsd.toFixed(2)) }))
    .sort((a, b) => b.whaleCount - a.whaleCount || b.exposureUsd - a.exposureUsd);
}
`,
    },
    {
      name: "whalepulse-python.py",
      content: `import json, urllib.request

def fetch_polymarket_leaderboard(time_period: str = "week", category: str = "OVERALL", limit: int = 10):
    url = f"https://data-api.polymarket.com/v2/leaderboard?timePeriod={time_period}&orderBy=PNL&category={category}&limit={limit}"
    req = urllib.request.Request(url, headers={"User-Agent": "WhalePulse-Kit/1.0"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read().decode("utf-8")).get("data", [])
`,
    },
    {
      name: "x402-client-example.mjs",
      content: `// Call WhalePulse x402 endpoint and inspect Base USDC PAYMENT-REQUIRED challenge
const res = await fetch("https://whalepulse.psyverse.fun/api/whale/leaderboard?timePeriod=week");
if (res.status === 402) {
  console.log("x402 challenge:", await res.json());
}
`,
    },
    {
      name: "mcp-config.json",
      content: `{
  "mcpServers": {
    "whalepulse": {
      "url": "https://whalepulse.psyverse.fun/mcp"
    }
  }
}
`,
    },
    {
      name: "copy-sizing-guard.mjs",
      content: `// Cap copy-trade notional by concentration HHI and whale conviction score
export function computeCopySizeUsd({ baseAllocationUsd = 250, copyConvictionScore = 70, concentrationHhi = 3000 }) {
  const scoreMult = Math.max(0.25, Math.min(1.25, copyConvictionScore / 80));
  const hhiPenalty = concentrationHhi > 6500 ? 0.5 : 1.0;
  return Number((baseAllocationUsd * scoreMult * hhiPenalty).toFixed(2));
}
`,
    },
  ];
}
