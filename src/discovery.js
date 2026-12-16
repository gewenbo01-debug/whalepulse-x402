/**
 * Discovery descriptors for WhalePulse x402:
 * /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  DEFAULT_WALLET,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleConsensus, getSampleLeaderboard, getSampleWalletDossier } from "./whaleEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "GET",
      url: `${baseUrl}/api/whale/leaderboard`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Live Polymarket smart-money PnL/volume leaderboard with ROI-on-volume & high-churn filtering ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.leaderboardAtomic,
        "Polymarket smart-money PnL leaderboard ($0.01 Base USDC)",
        `${baseUrl}/api/whale/leaderboard`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/whale/wallet`,
      pricing: "$0.02 USDC (Base)",
      description:
        "Polymarket whale wallet dossier: open exposure, closed win rate, HHI concentration & recent trades ($0.02 Base USDC)",
      accepts: buildAccept(
        PRICING.walletAtomic,
        "Polymarket whale open/closed position dossier ($0.02 Base USDC)",
        `${baseUrl}/api/whale/wallet`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/whale/consensus`,
      pricing: "$0.02 USDC (Base)",
      description:
        "Multi-whale copy-trade consensus aggregating top profitable Polymarket wallets by aligned exposure ($0.02 Base USDC)",
      accepts: buildAccept(
        PRICING.consensusAtomic,
        "Multi-whale Polymarket copy-trade consensus radar ($0.02 Base USDC)",
        `${baseUrl}/api/whale/consensus`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Polymarket Smart-Money & Whale Copy-Trade Intelligence`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/leaderboard`,
    resources: [
      `${baseUrl}/api/whale/leaderboard`,
      `${baseUrl}/api/whale/wallet`,
      `${baseUrl}/api/whale/consensus`,
    ],
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Track Polymarket Data API v2 highest-PnL smart wallets, open/closed position HHI concentration, and multi-whale copy-trade consensus.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/whale/leaderboard", method: "GET", priceUsd: "0.01", amountAtomic: PRICING.leaderboardAtomic },
        { path: "/api/whale/wallet", method: "GET", priceUsd: "0.02", amountAtomic: PRICING.walletAtomic },
        { path: "/api/whale/consensus", method: "GET", priceUsd: "0.02", amountAtomic: PRICING.consensusAtomic },
      ],
    },
    freeEndpoints: [
      "/api/health",
      "/api/sample/leaderboard",
      "/api/sample/wallet",
      "/api/sample/consensus",
      "/api/sample-kit",
      "/mcp",
    ],
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key Polymarket smart-money PnL leaderboard, whale open/closed position dossier, and multi-whale copy-trade consensus via Base USDC x402 & MCP.",
      contact: {
        name: "Psyverse",
        url: PAYMENT_PORTAL,
      },
      "x-guidance":
        "1. Test FREE /api/sample/leaderboard, /api/sample/wallet, /api/sample/consensus, or /mcp first. 2. Paid x402 routes require EIP-3009 USDC on Base (eip155:8453) to 0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C via PAYMENT-SIGNATURE ($0.01-$0.02, up to 75% cheaper than $0.04). 3. Unlock the $19 WhalePulse Smart-Money Kit ZIP via POST /api/verify-tx.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health & paid endpoint metadata",
          security: [],
          responses: { "200": { description: "Healthy" } },
        },
      },
      "/api/sample/leaderboard": {
        get: {
          operationId: "sampleLeaderboard",
          summary: "Free calibrated Polymarket smart-money leaderboard sample",
          security: [],
          responses: {
            "200": {
              description: "Sample leaderboard JSON",
              content: { "application/json": { example: getSampleLeaderboard() } },
            },
          },
        },
      },
      "/api/sample/wallet": {
        get: {
          operationId: "sampleWallet",
          summary: "Free calibrated Polymarket whale wallet dossier sample",
          security: [],
          responses: {
            "200": {
              description: "Sample wallet dossier JSON",
              content: { "application/json": { example: getSampleWalletDossier() } },
            },
          },
        },
      },
      "/api/sample/consensus": {
        get: {
          operationId: "sampleConsensus",
          summary: "Free calibrated multi-whale copy-trade consensus sample",
          security: [],
          responses: {
            "200": {
              description: "Sample consensus JSON",
              content: { "application/json": { example: getSampleConsensus() } },
            },
          },
        },
      },
      "/api/whale/leaderboard": {
        get: {
          operationId: "getWhaleLeaderboardX402",
          summary: "Polymarket Data API v2 smart-money PnL leaderboard ($0.01 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          parameters: [
            { name: "timePeriod", in: "query", required: false, schema: { type: "string", default: "week" } },
            { name: "orderBy", in: "query", required: false, schema: { type: "string", default: "PNL" } },
            { name: "category", in: "query", required: false, schema: { type: "string", default: "OVERALL" } },
            { name: "limit", in: "query", required: false, schema: { type: "string", default: "10" } },
          ],
          responses: {
            "200": {
              description: "Scored Polymarket smart-money leaderboard",
              content: { "application/json": { example: getSampleLeaderboard() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postWhaleLeaderboardX402",
          summary: "Polymarket smart-money leaderboard via POST ($0.01 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    timePeriod: { type: "string", default: "week" },
                    orderBy: { type: "string", default: "PNL" },
                    category: { type: "string", default: "OVERALL" },
                    limit: { type: "number", default: 10 },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Scored Polymarket smart-money leaderboard",
              content: { "application/json": { example: getSampleLeaderboard() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/whale/wallet": {
        get: {
          operationId: "getWhaleWalletX402",
          summary: "Polymarket whale open/closed position dossier & HHI score ($0.02 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.02", currency: "USD" },
          },
          parameters: [
            { name: "wallet", in: "query", required: false, schema: { type: "string", default: DEFAULT_WALLET } },
            { name: "limit", in: "query", required: false, schema: { type: "string", default: "15" } },
          ],
          responses: {
            "200": {
              description: "Whale wallet open/closed position dossier",
              content: { "application/json": { example: getSampleWalletDossier() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postWhaleWalletX402",
          summary: "Polymarket whale wallet dossier via POST ($0.02 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.02", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    wallet: { type: "string", default: DEFAULT_WALLET },
                    limit: { type: "number", default: 15 },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Whale wallet open/closed position dossier",
              content: { "application/json": { example: getSampleWalletDossier() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/whale/consensus": {
        get: {
          operationId: "getWhaleConsensusX402",
          summary: "Multi-whale copy-trade consensus radar across top profitable Polymarket wallets ($0.02 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.02", currency: "USD" },
          },
          parameters: [
            { name: "topN", in: "query", required: false, schema: { type: "string", default: "5" } },
            { name: "timePeriod", in: "query", required: false, schema: { type: "string", default: "week" } },
            { name: "category", in: "query", required: false, schema: { type: "string", default: "OVERALL" } },
          ],
          responses: {
            "200": {
              description: "Aligned vs contested multi-whale market consensus",
              content: { "application/json": { example: getSampleConsensus() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postWhaleConsensusX402",
          summary: "Multi-whale copy-trade consensus via POST ($0.02 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.02", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    topN: { type: "number", default: 5 },
                    timePeriod: { type: "string", default: "week" },
                    category: { type: "string", default: "OVERALL" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Aligned vs contested multi-whale market consensus",
              content: { "application/json": { example: getSampleConsensus() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpEndpoint",
          summary: "Streamable HTTP MCP server (6 read-only tools)",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key Polymarket Data API v2 smart-money PnL leaderboard, whale open/closed position dossier, and multi-whale copy-trade consensus via Base USDC x402 & MCP.

## Base URL
${baseUrl}

## Paid x402 Endpoints (Base USDC eip155:8453)
- GET/POST ${baseUrl}/api/whale/leaderboard ($0.01) — Scored Polymarket smart-money PnL & ROI-on-volume leaderboard
- GET/POST ${baseUrl}/api/whale/wallet ($0.02) — Open & closed position dossier, win rate, HHI concentration & recent fills
- GET/POST ${baseUrl}/api/whale/consensus ($0.02) — Multi-whale copy-trade consensus across top profitable wallets

## Free Endpoints & MCP
- GET ${baseUrl}/api/sample/leaderboard
- GET ${baseUrl}/api/sample/wallet
- GET ${baseUrl}/api/sample/consensus
- POST ${baseUrl}/mcp (Streamable HTTP MCP · 6 read-only tools)
- GET ${baseUrl}/api/sample-kit (Free 2-file starter ZIP)

## $19 WhalePulse Smart-Money Kit ZIP (8 production files)
Pay $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to ${PAY_TO_ADDRESS} (gewenbo.eth), or $19 via PayPal (https://paypal.me/gewenbo888/19), then verify txHash at POST ${baseUrl}/api/verify-tx.
Or unlock all kits in the $59 Sovereign AI Bundle at ${HUB_URL}.
`;
}
