/**
 * Core configuration for WhalePulse x402.
 */

export const SERVICE_ID = "whalepulse-x402";
export const SERVICE_NAME = "WhalePulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://whalepulse.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/whalepulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/whalepulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/whalepulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.WHALEPULSE_LICENSE_SECRET || "whalepulse-x402-smart-money-kit-secret-2026";

export const PRICING = {
  leaderboardAtomic: "10000", // $0.01 USDC on Base (75% cheaper than $0.04)
  walletAtomic: "20000", // $0.02 USDC on Base
  consensusAtomic: "20000", // $0.02 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const POLYMARKET_DATA_API = "https://data-api.polymarket.com";
export const DEFAULT_WALLET = "0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e";
export const VALID_TIME_PERIODS = ["day", "week", "month", "all"];
export const VALID_ORDER_BY = ["PNL", "VOL"];
export const VALID_CATEGORIES = ["OVERALL", "POLITICS", "CRYPTO", "SPORTS", "TECH", "ECONOMICS", "FINANCE"];

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const WHALEPULSE_GUIDES = [
  {
    slug: "polymarket-smart-money-leaderboard-api",
    title: "Polymarket Smart-Money PnL Leaderboard API: Filtering Volume Wash from Real Edge",
    description:
      "How autonomous prediction-market agents score Polymarket Data API v2 leaderboard wallets by ROI-on-volume, churn flags, and category specialization.",
    summary:
      "Raw PnL leaderboards often rank high-churn market makers alongside directional conviction traders. Computing ROI-on-volume and net closed win rate separates copy-tradeable edge from spread farming.",
    faqs: [
      {
        q: "How does WhalePulse filter Polymarket leaderboard noise?",
        a: "WhalePulse computes roiOnVolumePct (pnl / volume) for every wallet on Polymarket Data API v2 and flags low-margin churn or anomalous volume spikes before ranking copy-trade candidates.",
      },
      {
        q: "Which Polymarket categories are supported?",
        a: "OVERALL, POLITICS, CRYPTO, SPORTS, TECH, ECONOMICS, and FINANCE across day, week, month, and all time periods.",
      },
    ],
  },
  {
    slug: "polymarket-whale-wallet-positions-dossier",
    title: "Auditing Polymarket Whale Wallets: Open Exposure, Closed Win Rate & HHI Concentration",
    description:
      "Inspect any 0x Polymarket proxy wallet's live open positions, realized closed PnL, Herfindahl concentration risk, and recent trade fills.",
    summary:
      "Blindly copying a whale without checking closed-position win rate or open concentration risks entering right as the trader exits. Full open + closed position telemetry protects copy-trade sizing.",
    faqs: [
      {
        q: "What metrics are returned by /api/whale/wallet?",
        a: "Total open exposure USD, unrealized and realized PnL, closed-position win rate, top position concentration HHI (0-10000), a 0-100 copy-trade conviction score, and recent fills.",
      },
      {
        q: "Does WhalePulse require a Polymarket CLOB API key?",
        a: "No. WhalePulse queries public Polymarket Data API v2 endpoints directly with zero user API keys and settles via Base USDC x402.",
      },
    ],
  },
  {
    slug: "smart-money-copy-trade-consensus-signal",
    title: "Multi-Whale Copy-Trade Consensus: Aggregating Top Profitable Polymarket Wallets",
    description:
      "Detect when 3+ profitable Polymarket whales independently converge on the same market outcome side while filtering hedged split positions.",
    summary:
      "Single-wallet signals can reflect personal hedging or liquidity rebalancing. Aggregating open positions across top N weekly PnL leaders highlights true multi-whale directional consensus.",
    faqs: [
      {
        q: "How does /api/whale/consensus rank markets?",
        a: "It scans the top N profitable wallets, groups active open positions by condition_id and outcome, counts independent aligned whales vs opposing whales, and sorts by consensusScore and total exposure USD.",
      },
      {
        q: "How much cheaper is WhalePulse than existing Polymarket wallet APIs?",
        a: "WhalePulse settles at $0.01-$0.02 Base USDC per call—50% to 75% below comparable $0.04/call smart-wallet trackers.",
      },
    ],
  },
  {
    slug: "zero-ssrf-polymarket-data-v2-architecture",
    title: "Hardening Polymarket Data API v2 Pipelines: Fixed Whitelists, TTL Caching & Fallback",
    description:
      "Prevent SSRF, 410 v1 deprecation breaks, and rate-limit spikes when building autonomous Polymarket intelligence agents.",
    summary:
      "Polymarket retired several legacy Data API v1 routes with HTTP 410 Gone. Pinning verified Data API v2 endpoints with strict 0x address validation and TTL caching keeps agent pipelines deterministic.",
    faqs: [
      {
        q: "Why did legacy Polymarket /v1/leaderboard calls start failing?",
        a: "Polymarket deprecated v1 data routes (returning HTTP 410 Gone) in favor of /v2/leaderboard, /v2/positions, and /v2/trades.",
      },
      {
        q: "How does WhalePulse validate wallet addresses?",
        a: "Only strict 40-hex EVM 0x addresses (^0x[a-fA-F0-9]{40}$) are accepted, eliminating arbitrary URL injection and SSRF risks.",
      },
    ],
  },
  {
    slug: "mcp-and-x402-polymarket-copy-trading-bot",
    title: "Wiring WhalePulse x402 into Claude Desktop, Cursor & Autonomous Trading Bots",
    description:
      "Connect 6 read-only annotated MCP tools or pay-per-call Base USDC x402 routes into prediction-market execution pipelines.",
    summary:
      "Whether running local npx --stdio MCP research in Cursor or autonomous x402 Base USDC agents in production, WhalePulse shares one deterministic JSON schema.",
    faqs: [
      {
        q: "Are all WhalePulse MCP tools read-only and annotated?",
        a: "Yes. All 6 tools declare readOnlyHint: true, destructiveHint: false, idempotentHint: true, and openWorldHint: true.",
      },
      {
        q: "What is included in the $19 WhalePulse Smart-Money Kit ZIP?",
        a: "An 8-file zero-dependency Node.js + Python toolkit covering Polymarket v2 leaderboard scoring, open/closed position HHI calculation, consensus aggregation, and x402 payment handling.",
      },
    ],
  },
];
