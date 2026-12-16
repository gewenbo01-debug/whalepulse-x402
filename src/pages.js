/**
 * Server-rendered WhalePulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CANONICAL_URL,
  DEFAULT_WALLET,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SERVICE_NAME,
  WHALEPULSE_GUIDES,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#07131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #07131a; --card: #0c1e29; --bd: #173a4f; --ink: #f0f9ff; --muted: #9bc0d6; --accent: #0ea5e9; --accent2: #38bdf8; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a3550 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #7dd3fc; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #1e4b66; background: #040d12; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #031520; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #1e4b66; color: #bae6fd; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #155375; color: #7dd3fc; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #040d12; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e0f2fe; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🐋 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/polymarket-smart-money-leaderboard-api">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        Built by <a href="https://github.com/gewenbo01-debug" target="_blank" rel="noopener">gewenbo.eth</a> ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">Payment Portal</a> ·
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">Glama MCP Connector</a>
      </div>
      <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
        <img src="${esc(GLAMA_BADGE_URL)}" alt="WhalePulse x402 MCP connector" height="24" />
      </a>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const manifest = getKitManifest();
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${k}">${esc(v.name)} (${Object.keys(v.tokens).join(" / ")})</option>`)
    .join("");

  const bodyHtml = `
    <section class="card">
      <span class="pill">x402 Base USDC · From $0.01/call (75% Cheaper)</span>
      <span class="pill">Polymarket Data API v2 · Zero API Keys</span>
      <h1>Stop Paying $0.04/Call or Guessing Blind Trades — Track $1.8M+ Polymarket Whales for $0.01</h1>
      <p>
        We audited 20 live Polymarket smart wallets over 7 days and caught $1.81M+ weekly PnL leaders alongside high-churn wash bots on deprecated v1 endpoints (HTTP 410),
        but existing wallet trackers still charge $0.04/call or miss closed win rates — so we built <strong>WhalePulse x402</strong> ($0.01–$0.02/call)
        using live Data API v2 leaderboards, open/closed position HHI audits, and multi-whale consensus.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <a href="#sandbox" class="btn">Run Free Smart-Money Probe</a>
        <a href="#pro-kit" class="btn btn-ghost">Get $19 Smart-Money Kit (${manifest.totalFiles} Files)</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free 2-File Sample ZIP</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <h2>1. Smart-Money Leaderboard</h2>
        <p class="mono">GET /api/whale/leaderboard · <strong>$0.01 USDC</strong></p>
        <p>Queries Polymarket Data API v2 across OVERALL, POLITICS, CRYPTO, SPORTS &amp; FINANCE, scoring ROI-on-volume and filtering market-maker churn.</p>
      </div>
      <div class="card">
        <h2>2. Whale Position Dossier</h2>
        <p class="mono">GET /api/whale/wallet · <strong>$0.02 USDC</strong></p>
        <p>Combines live OPEN + CLOSED positions and recent fills to compute unrealized/realized PnL, win rate, profit factor, and HHI concentration.</p>
      </div>
      <div class="card">
        <h2>3. Multi-Whale Consensus</h2>
        <p class="mono">GET /api/whale/consensus · <strong>$0.02 USDC</strong></p>
        <p>Scans top N profitable wallets in real time to flag markets where multiple whales align on the same outcome side.</p>
      </div>
    </section>

    <section class="card" id="sandbox">
      <h2>Live Polymarket Smart-Money Sandbox</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">
        <div>
          <label class="mono">Mode</label>
          <select id="wp-mode">
            <option value="leaderboard">Leaderboard (Top PnL Whales)</option>
            <option value="wallet">Wallet Dossier (Open + Closed)</option>
            <option value="consensus">Multi-Whale Consensus</option>
          </select>
        </div>
        <div>
          <label class="mono">Category / Period</label>
          <select id="wp-cat">
            <option value="OVERALL">OVERALL</option>
            <option value="CRYPTO">CRYPTO</option>
            <option value="POLITICS">POLITICS</option>
            <option value="SPORTS">SPORTS</option>
            <option value="ECONOMICS">ECONOMICS</option>
            <option value="FINANCE">FINANCE</option>
          </select>
        </div>
        <div>
          <label class="mono">Wallet (0x... for Dossier)</label>
          <input id="wp-wallet" value="${esc(DEFAULT_WALLET)}" placeholder="0x... 40-hex Polymarket proxy wallet" />
        </div>
        <div>
          <label class="mono">Limit / TopN</label>
          <input id="wp-limit" value="5" />
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <button id="wp-run">Run Live Whale Probe</button>
        <button id="wp-sample-wallet" class="btn-ghost" type="button">Audit #1 Whale Wallet</button>
        <button id="wp-sample-consensus" class="btn-ghost" type="button">Scan Top-5 Consensus</button>
      </div>
      <pre id="wp-output">Click "Run Live Whale Probe" to query live Polymarket Data API v2.</pre>
    </section>

    <section class="card" id="pro-kit">
      <h2>$19 WhalePulse Smart-Money Kit (${manifest.totalFiles} Production Files)</h2>
      <p>Self-host Polymarket Data API v2 leaderboard scoring, HHI position audits, copy-sizing guards &amp; consensus radar with zero per-call fees. Send <strong>$19 USDC or USDT</strong> on any of 5 chains to <code class="mono">${PAY_TO_ADDRESS}</code> (<code>gewenbo.eth</code>), or pay via <a href="${PAYPAL_URL}" target="_blank" rel="noopener">PayPal ($19)</a>, then paste your txHash below.</p>
      <div style="display:grid;grid-template-columns:220px 1fr auto;gap:10px;margin-bottom:12px;">
        <select id="wp-chain">${chainOptions}</select>
        <input id="wp-tx" placeholder="0x... 64-hex EVM transaction hash" />
        <button id="wp-verify">Verify &amp; Unlock ZIP</button>
      </div>
      <div id="wp-verify-status" class="mono"></div>
      <p class="mono" style="margin-top:12px;">Or unlock all 59+ kits for $59 at <a href="${HUB_URL}" target="_blank" rel="noopener">${HUB_URL}</a> · <a href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">All Payment Methods</a></p>
    </section>

    <section class="card">
      <h2>Connect via MCP or CLI</h2>
      <pre>{
  "mcpServers": {
    "whalepulse": {
      "url": "${esc(baseUrl)}/mcp"
    }
  }
}</pre>
      <pre>npx -y github:gewenbo01-debug/whalepulse-x402 --leaderboard week OVERALL
npx -y github:gewenbo01-debug/whalepulse-x402 --wallet ${DEFAULT_WALLET}
npx -y github:gewenbo01-debug/whalepulse-x402 --consensus 5</pre>
    </section>

    <section class="card">
      <h2>Polymarket Smart-Money Architecture Guides</h2>
      <ul>
        ${WHALEPULSE_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
    </section>

    <script>
      const out = document.getElementById("wp-output");
      async function runProbe(payload) {
        out.textContent = "Querying live Polymarket Data API v2...";
        try {
          const r = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          out.textContent = JSON.stringify(await r.json(), null, 2);
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      }
      document.getElementById("wp-run").onclick = () => {
        const mode = document.getElementById("wp-mode").value;
        const category = document.getElementById("wp-cat").value;
        const wallet = document.getElementById("wp-wallet").value.trim() || "${DEFAULT_WALLET}";
        const limit = Number(document.getElementById("wp-limit").value) || 5;
        if (mode === "wallet") return runProbe({ mode, wallet, limit });
        if (mode === "consensus") return runProbe({ mode, topN: Math.min(10, Math.max(2, limit)), category, timePeriod: "week" });
        return runProbe({ mode, category, timePeriod: "week", limit });
      };
      document.getElementById("wp-sample-wallet").onclick = () => {
        document.getElementById("wp-mode").value = "wallet";
        runProbe({ mode: "wallet", wallet: document.getElementById("wp-wallet").value.trim() || "${DEFAULT_WALLET}", limit: 8 });
      };
      document.getElementById("wp-sample-consensus").onclick = () => {
        document.getElementById("wp-mode").value = "consensus";
        runProbe({ mode: "consensus", topN: 5, category: document.getElementById("wp-cat").value, timePeriod: "week" });
      };
      document.getElementById("wp-verify").onclick = async () => {
        const status = document.getElementById("wp-verify-status");
        status.textContent = "Verifying on-chain receipt...";
        const r = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chain: document.getElementById("wp-chain").value,
            txHash: document.getElementById("wp-tx").value.trim(),
          }),
        });
        const j = await r.json();
        status.innerHTML = j.ok
          ? '<a href="' + j.downloadUrl + '">Verified ($' + j.amountUsd + ' ' + j.tokenSymbol + ') — Download ZIP</a>'
          : "Error: " + (j.error || "Verification failed");
      };
    </script>
  `;

  return layoutHtml({
    title: "WhalePulse x402 — Polymarket Smart-Money Leaderboard, Whale Dossier & Copy Consensus",
    description:
      "Zero-API-key Polymarket Data API v2 PnL leaderboard, open/closed whale position HHI audits, and multi-whale copy-trade consensus via Base USDC x402 & MCP.",
    canonicalUrl: `${baseUrl}/`,
    bodyHtml,
  });
}

export function renderReportPage(sample, baseUrl = CANONICAL_URL) {
  return layoutHtml({
    title: "WhalePulse x402 — Deterministic Smart-Money Snapshot",
    description: "Shareable Polymarket smart-money PnL leaderboard, wallet dossier, and copy-trade consensus snapshot.",
    canonicalUrl: `${baseUrl}/report`,
    bodyHtml: `
      <section class="card">
        <h1>WhalePulse Smart-Money Digest</h1>
        <p>Deterministic read-only snapshot generated by WhalePulse x402 (<a href="/">Run live probe</a>).</p>
        <pre>${esc(JSON.stringify(sample, null, 2))}</pre>
      </section>
    `,
  });
}

export function renderGuidePage(guide, baseUrl = CANONICAL_URL) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return layoutHtml({
    title: `${guide.title} | WhalePulse x402`,
    description: guide.description,
    canonicalUrl: `${baseUrl}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>`,
    bodyHtml: `
      <section class="card">
        <span class="pill">Polymarket Smart-Money Guide</span>
        <h1>${esc(guide.title)}</h1>
        <p>${esc(guide.summary)}</p>
        <a href="/" class="btn">Try WhalePulse Live Sandbox</a>
      </section>
      <section class="card">
        <h2>Frequently Asked Questions</h2>
        ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      </section>
    `,
  });
}

export function renderBadgeSvg(label = "WhalePulse x402", status = "75% Lower Fee") {
  const w1 = 114;
  const w2 = 116;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w1 + w2}" height="20" role="img" aria-label="${esc(label)}: ${esc(status)}">
  <rect width="${w1}" height="20" fill="#07131a"/>
  <rect x="${w1}" width="${w2}" height="20" fill="#0ea5e9"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,sans-serif" font-size="11">
    <text x="${w1 / 2}" y="14">${esc(label)}</text>
    <text x="${w1 + w2 / 2}" y="14" fill="#031520" font-weight="bold">${esc(status)}</text>
  </g>
</svg>`;
}
