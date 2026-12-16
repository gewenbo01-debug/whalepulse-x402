/**
 * Streamable HTTP & stdio MCP Server for WhalePulse x402.
 */

import {
  CANONICAL_URL,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
  VALID_CATEGORIES,
  VALID_ORDER_BY,
  VALID_TIME_PERIODS,
} from "./config.js";
import {
  getSampleConsensus,
  getSampleLeaderboard,
  getSampleWalletDossier,
  runLeaderboardQuery,
  runWalletDossier,
  runWhaleConsensus,
  validateConsensusParams,
  validateLeaderboardParams,
  validateWalletParams,
} from "./whaleEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "get_polymarket_leaderboard",
    description:
      "Fetch Polymarket Data API v2 smart-money PnL/volume leaderboard with ROI-on-volume & high-churn filtering (or pass sample=true).",
    annotations: {
      title: "Polymarket Smart-Money Leaderboard",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        timePeriod: { type: "string", enum: VALID_TIME_PERIODS, description: "day, week, month, or all" },
        orderBy: { type: "string", enum: VALID_ORDER_BY, description: "PNL or VOL" },
        category: { type: "string", enum: VALID_CATEGORIES, description: "OVERALL, POLITICS, CRYPTO, SPORTS, TECH, ECONOMICS, FINANCE" },
        limit: { type: "integer", minimum: 1, maximum: 25, description: "Max wallets (default 10)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "audit_polymarket_wallet",
    description:
      "Audit any 0x Polymarket wallet's open exposure, closed-position win rate, HHI concentration & recent trades (or pass sample=true).",
    annotations: {
      title: "Polymarket Whale Wallet Dossier",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        wallet: { type: "string", pattern: "^0x[a-fA-F0-9]{40}$", description: "40-hex Polymarket proxy wallet address" },
        limit: { type: "integer", minimum: 1, maximum: 30, description: "Max open/closed positions per bucket" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "scan_whale_consensus",
    description:
      "Aggregate active open positions across top N profitable Polymarket whales to find aligned copy-trade consensus (or pass sample=true).",
    annotations: {
      title: "Polymarket Multi-Whale Consensus Radar",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topN: { type: "integer", minimum: 2, maximum: 10, description: "Number of top profitable wallets to scan (default 5)" },
        timePeriod: { type: "string", enum: VALID_TIME_PERIODS, description: "day, week, month, or all" },
        category: { type: "string", enum: VALID_CATEGORIES, description: "Market category" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "get_polymarket_leaderboard_paid",
    description:
      "Paid x402 endpoint ($0.01 Base USDC): Polymarket smart-money PnL leaderboard with ROI-on-volume & SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Polymarket Leaderboard (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        timePeriod: { type: "string", enum: VALID_TIME_PERIODS },
        orderBy: { type: "string", enum: VALID_ORDER_BY },
        category: { type: "string", enum: VALID_CATEGORIES },
        limit: { type: "integer", minimum: 1, maximum: 25 },
      },
    },
  },
  {
    name: "audit_polymarket_wallet_paid",
    description:
      "Paid x402 endpoint ($0.02 Base USDC): full Polymarket whale wallet open/closed positions, HHI & SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Polymarket Whale Dossier (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        wallet: { type: "string", pattern: "^0x[a-fA-F0-9]{40}$" },
        limit: { type: "integer", minimum: 1, maximum: 30 },
      },
    },
  },
  {
    name: "scan_whale_consensus_paid",
    description:
      "Paid x402 endpoint ($0.02 Base USDC): multi-whale copy-trade consensus radar with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Multi-Whale Consensus Radar (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topN: { type: "integer", minimum: 2, maximum: 10 },
        timePeriod: { type: "string", enum: VALID_TIME_PERIODS },
        category: { type: "string", enum: VALID_CATEGORIES },
      },
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function toolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError,
  };
}

async function runPaidMcpTool({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const resourceUrl = `${baseUrl}${pathname}`;
  const paymentPayload = extractPaymentHeader(headers);
  if (!paymentPayload) {
    return toolResult(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }), true);
  }
  const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  if (!settled.ok) {
    return toolResult(
      {
        ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }),
        verificationFailedReason: settled.reason,
      },
      true
    );
  }
  const out = await runner();
  return toolResult({ ...out, x402_settlement: settled.settlement }, false);
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }
  const { id = null, method, params = {} } = rpc;

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params?.protocolVersion || "2025-03-26",
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
        capabilities: { tools: { listChanged: false } },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    try {
      if (name === "get_polymarket_leaderboard") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleLeaderboard()) };
        const chk = validateLeaderboardParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runLeaderboardQuery(args)) };
      }

      if (name === "audit_polymarket_wallet") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleWalletDossier()) };
        const chk = validateWalletParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runWalletDossier(args)) };
      }

      if (name === "scan_whale_consensus") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleConsensus()) };
        const chk = validateConsensusParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runWhaleConsensus(args)) };
      }

      if (name === "get_polymarket_leaderboard_paid") {
        const chk = validateLeaderboardParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/whale/leaderboard",
          amountAtomic: PRICING.leaderboardAtomic,
          description: "Polymarket smart-money PnL leaderboard ($0.01 Base USDC)",
          runner: () => runLeaderboardQuery(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "audit_polymarket_wallet_paid") {
        const chk = validateWalletParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/whale/wallet",
          amountAtomic: PRICING.walletAtomic,
          description: "Polymarket whale open/closed position dossier ($0.02 Base USDC)",
          runner: () => runWalletDossier(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "scan_whale_consensus_paid") {
        const chk = validateConsensusParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/whale/consensus",
          amountAtomic: PRICING.consensusAtomic,
          description: "Multi-whale copy-trade consensus radar ($0.02 Base USDC)",
          runner: () => runWhaleConsensus(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
    } catch (err) {
      return { jsonrpc: "2.0", id, result: toolResult({ error: err?.message || String(err) }, true) };
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
