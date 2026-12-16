/**
 * WhalePulse x402 Polymarket Smart-Money Engine
 * Fixed-whitelist zero-SSRF queries against Polymarket Data API v2 (/v2/leaderboard, /v2/positions, /v2/trades).
 */

import crypto from "node:crypto";
import {
  DEFAULT_WALLET,
  POLYMARKET_DATA_API,
  VALID_CATEGORIES,
  VALID_ORDER_BY,
  VALID_TIME_PERIODS,
} from "./config.js";

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const CACHE_TTL_MS = 45_000;
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value) {
  cache.set(key, { ts: Date.now(), value });
}

function sha256Hex(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

function roundNum(val, digits = 2) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function validateLeaderboardParams(input = {}) {
  const timePeriod = String(input.timePeriod || "week").trim().toLowerCase();
  if (!VALID_TIME_PERIODS.includes(timePeriod)) {
    return { ok: false, error: `Invalid timePeriod. Must be one of: ${VALID_TIME_PERIODS.join(", ")}` };
  }
  const orderBy = String(input.orderBy || "PNL").trim().toUpperCase();
  if (!VALID_ORDER_BY.includes(orderBy)) {
    return { ok: false, error: `Invalid orderBy. Must be one of: ${VALID_ORDER_BY.join(", ")}` };
  }
  const category = String(input.category || "OVERALL").trim().toUpperCase();
  if (!VALID_CATEGORIES.includes(category)) {
    return { ok: false, error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}` };
  }
  const limitRaw = input.limit === undefined || input.limit === "" ? 10 : Number(input.limit);
  if (!Number.isFinite(limitRaw) || limitRaw < 1 || limitRaw > 25) {
    return { ok: false, error: "Invalid limit. Must be an integer between 1 and 25." };
  }
  return { ok: true, timePeriod, orderBy, category, limit: Math.round(limitRaw) };
}

export function validateWalletParams(input = {}) {
  const raw = String(input.wallet || input.address || DEFAULT_WALLET).trim();
  if (!ADDRESS_RE.test(raw)) {
    return { ok: false, error: "Invalid wallet address. Expected 40-hex EVM 0x address." };
  }
  const limitRaw = input.limit === undefined || input.limit === "" ? 15 : Number(input.limit);
  if (!Number.isFinite(limitRaw) || limitRaw < 1 || limitRaw > 30) {
    return { ok: false, error: "Invalid limit. Must be an integer between 1 and 30." };
  }
  return { ok: true, wallet: raw.toLowerCase(), limit: Math.round(limitRaw) };
}

export function validateConsensusParams(input = {}) {
  const topNRaw = input.topN === undefined || input.topN === "" ? 5 : Number(input.topN);
  if (!Number.isFinite(topNRaw) || topNRaw < 2 || topNRaw > 10) {
    return { ok: false, error: "Invalid topN. Must be an integer between 2 and 10." };
  }
  const timePeriod = String(input.timePeriod || "week").trim().toLowerCase();
  if (!VALID_TIME_PERIODS.includes(timePeriod)) {
    return { ok: false, error: `Invalid timePeriod. Must be one of: ${VALID_TIME_PERIODS.join(", ")}` };
  }
  const category = String(input.category || "OVERALL").trim().toUpperCase();
  if (!VALID_CATEGORIES.includes(category)) {
    return { ok: false, error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}` };
  }
  return { ok: true, topN: Math.round(topNRaw), timePeriod, category };
}

async function fetchPolymarketJson(fetchFn, pathAndQuery, timeoutMs = 6000) {
  const url = `${POLYMARKET_DATA_API}${pathAndQuery}`;
  const res = await fetchFn(url, {
    headers: { Accept: "application/json", "User-Agent": "WhalePulse-x402/1.0" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Polymarket Data API HTTP ${res.status}`);
  return res.json();
}

export function scoreLeaderboardRow(row) {
  const pnl = Number(row?.pnl || 0);
  const volume = Number(row?.volume || 0);
  const roiPct = volume > 0 ? (pnl / volume) * 100 : null;
  const highChurn = volume >= 5_000_000 && roiPct !== null && Math.abs(roiPct) < 2;
  const zeroVolAnomaly = pnl > 1000 && volume < 1000;
  let efficiencyTier = "BALANCED";
  if (zeroVolAnomaly) efficiencyTier = "ANOMALY_LOW_VOL";
  else if (highChurn) efficiencyTier = "HIGH_CHURN_MM";
  else if (pnl > 0 && roiPct !== null && roiPct >= 15) efficiencyTier = "ALPHA_SNIPER";
  else if (pnl > 0 && roiPct !== null && roiPct >= 5) efficiencyTier = "STRONG_DIRECTIONAL";
  else if (pnl < 0) efficiencyTier = "NEGATIVE_PNL";

  return {
    rank: Number(row?.rank || 0),
    wallet: String(row?.user_id || "").toLowerCase(),
    userName: row?.user_name || String(row?.user_id || "").slice(0, 10),
    xUsername: row?.x_username || null,
    verified: Boolean(row?.verified),
    pnlUsd: roundNum(pnl, 2),
    volumeUsd: roundNum(volume, 2),
    roiOnVolumePct: roiPct === null ? null : roundNum(roiPct, 2),
    efficiencyTier,
    copyEligible: pnl > 0 && !zeroVolAnomaly && !highChurn,
  };
}

export function computeWalletAnalytics({ wallet, openPositions = [], closedPositions = [], trades = [] }) {
  const openClean = openPositions.map((p) => ({
    title: p.title || p.slug || "Unknown market",
    slug: p.slug || "",
    conditionId: p.condition_id || "",
    outcome: p.outcome || "",
    currentSize: roundNum(p.current_size, 2),
    avgPrice: roundNum(p.avg_price, 4),
    currentPrice: roundNum(p.current_price, 4),
    currentValueUsd: roundNum(p.current_value, 2),
    unrealizedPnlUsd: roundNum(p.unrealized_pnl, 2),
    realizedPnlUsd: roundNum(p.realized_pnl, 2),
    percentPnl: roundNum(p.percent_pnl, 2),
  }));

  const closedClean = closedPositions.map((p) => ({
    title: p.title || p.slug || "Unknown market",
    outcome: p.outcome || "",
    realizedPnlUsd: roundNum(p.realized_pnl ?? p.total_pnl, 2),
    percentPnl: roundNum(p.percent_pnl, 2),
  }));

  const totalOpenValueUsd = openClean.reduce((s, p) => s + Math.max(0, p.currentValueUsd), 0);
  const totalUnrealizedPnlUsd = openClean.reduce((s, p) => s + p.unrealizedPnlUsd, 0);
  const totalClosedRealizedPnlUsd = closedClean.reduce((s, p) => s + p.realizedPnlUsd, 0);

  let hhi = 0;
  let topPositionSharePct = 0;
  if (totalOpenValueUsd > 0) {
    for (const p of openClean) {
      const share = Math.max(0, p.currentValueUsd) / totalOpenValueUsd;
      if (share * 100 > topPositionSharePct) topPositionSharePct = share * 100;
      hhi += (share * 100) ** 2;
    }
  }

  const wins = closedClean.filter((c) => c.realizedPnlUsd > 0).length;
  const closedWinRatePct = closedClean.length > 0 ? (wins / closedClean.length) * 100 : null;
  const grossProfit = closedClean.filter((c) => c.realizedPnlUsd > 0).reduce((s, c) => s + c.realizedPnlUsd, 0);
  const grossLoss = Math.abs(
    closedClean.filter((c) => c.realizedPnlUsd < 0).reduce((s, c) => s + c.realizedPnlUsd, 0)
  );
  const profitFactor = grossLoss > 0 ? roundNum(grossProfit / grossLoss, 2) : grossProfit > 0 ? 99 : null;

  let copyScore = 50;
  if (totalUnrealizedPnlUsd > 0) copyScore += 15;
  if (totalClosedRealizedPnlUsd > 0) copyScore += 15;
  if (closedWinRatePct !== null && closedWinRatePct >= 55) copyScore += 12;
  if (hhi > 0 && hhi < 4500) copyScore += 8;
  if (hhi >= 7500) copyScore -= 12;
  if (totalClosedRealizedPnlUsd < 0) copyScore -= 18;
  copyScore = Math.max(0, Math.min(100, Math.round(copyScore)));

  const recentTrades = trades.slice(0, 10).map((t) => ({
    side: t.side || "BUY",
    outcome: t.outcome || "",
    title: t.title || t.slug || "",
    size: roundNum(t.size, 2),
    price: roundNum(t.price, 4),
    notionalUsd: roundNum(Number(t.size || 0) * Number(t.price || 0), 2),
    timestamp: t.timestamp || null,
    txHash: t.transaction_hash || null,
  }));

  return {
    wallet: wallet.toLowerCase(),
    summary: {
      openPositionsCount: openClean.length,
      closedSampledCount: closedClean.length,
      totalOpenExposureUsd: roundNum(totalOpenValueUsd, 2),
      totalUnrealizedPnlUsd: roundNum(totalUnrealizedPnlUsd, 2),
      sampledClosedRealizedPnlUsd: roundNum(totalClosedRealizedPnlUsd, 2),
      closedWinRatePct: closedWinRatePct === null ? null : roundNum(closedWinRatePct, 2),
      profitFactor,
      concentrationHhi: roundNum(hhi, 0),
      topPositionSharePct: roundNum(topPositionSharePct, 2),
      copyConvictionScore: copyScore,
      riskLabel: hhi >= 6500 ? "CONCENTRATED" : hhi >= 3000 ? "MODERATE" : "DIVERSIFIED",
    },
    topOpenPositions: openClean.slice(0, 10),
    topClosedPositions: closedClean.slice(0, 8),
    recentTrades,
  };
}

export function aggregateWhaleConsensus(walletPositionsList = []) {
  const marketMap = new Map();

  for (const { wallet, userName, rank, pnlUsd, positions } of walletPositionsList) {
    const seenInWallet = new Set();
    for (const p of positions || []) {
      const cid = String(p.condition_id || p.slug || "");
      const outcome = String(p.outcome || "").trim();
      const val = Number(p.current_value || 0);
      if (!cid || !outcome || val < 100) continue;

      if (!marketMap.has(cid)) {
        marketMap.set(cid, {
          conditionId: cid,
          title: p.title || p.slug || "Unknown Market",
          slug: p.slug || "",
          eventSlug: p.event_slug || "",
          sides: {},
        });
      }
      const m = marketMap.get(cid);
      if (!m.sides[outcome]) {
        m.sides[outcome] = {
          outcome,
          whaleCount: 0,
          totalExposureUsd: 0,
          avgEntryPriceSum: 0,
          currentPrice: roundNum(p.current_price, 4),
          whales: [],
        };
      }
      const sideKey = `${cid}:${outcome}`;
      if (seenInWallet.has(sideKey)) continue;
      seenInWallet.add(sideKey);

      const s = m.sides[outcome];
      s.whaleCount += 1;
      s.totalExposureUsd += val;
      s.avgEntryPriceSum += Number(p.avg_price || 0);
      s.currentPrice = roundNum(p.current_price, 4);
      s.whales.push({ rank, userName, wallet, exposureUsd: roundNum(val, 2), traderPnlUsd: roundNum(pnlUsd, 2) });
    }
  }

  const signals = [];
  for (const m of marketMap.values()) {
    const sideEntries = Object.values(m.sides).sort((a, b) => b.totalExposureUsd - a.totalExposureUsd);
    if (!sideEntries.length) continue;
    const primary = sideEntries[0];
    const opposingExposure = sideEntries.slice(1).reduce((s, e) => s + e.totalExposureUsd, 0);
    const opposingWhales = sideEntries.slice(1).reduce((s, e) => s + e.whaleCount, 0);
    const totalMarketWhaleExposure = primary.totalExposureUsd + opposingExposure;
    const agreementRatio = totalMarketWhaleExposure > 0 ? primary.totalExposureUsd / totalMarketWhaleExposure : 1;
    const consensusScore = Math.min(
      100,
      Math.round(primary.whaleCount * 22 + agreementRatio * 35 + Math.min(25, Math.log10(Math.max(10, primary.totalExposureUsd)) * 3.5))
    );

    signals.push({
      title: m.title,
      slug: m.slug,
      conditionId: m.conditionId,
      dominantOutcome: primary.outcome,
      alignedWhales: primary.whaleCount,
      opposingWhales,
      alignedExposureUsd: roundNum(primary.totalExposureUsd, 2),
      opposingExposureUsd: roundNum(opposingExposure, 2),
      agreementPct: roundNum(agreementRatio * 100, 1),
      avgWhaleEntryPrice: roundNum(primary.avgEntryPriceSum / primary.whaleCount, 4),
      currentPrice: primary.currentPrice,
      consensusScore,
      convictionTag:
        primary.whaleCount >= 2 && agreementRatio >= 0.8
          ? "HIGH_CONVICTION_CONSENSUS"
          : opposingWhales > 0
            ? "WHALE_SPLIT_CONTESTED"
            : "SINGLE_WHALE_ANCHOR",
      supportingWhales: primary.whales.slice(0, 5),
    });
  }

  signals.sort((a, b) => b.alignedWhales - a.alignedWhales || b.alignedExposureUsd - a.alignedExposureUsd);
  return signals;
}

export function getSampleLeaderboard() {
  const sample = {
    sample: true,
    source: "calibrated_sample",
    timePeriod: "week",
    orderBy: "PNL",
    category: "OVERALL",
    totalTraders: 5,
    copyEligibleCount: 3,
    traders: [
      {
        rank: 1,
        wallet: "0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e",
        userName: "Robloxlegend2008",
        pnlUsd: 1815611.94,
        volumeUsd: 15131533.43,
        roiOnVolumePct: 12.0,
        efficiencyTier: "STRONG_DIRECTIONAL",
        copyEligible: true,
      },
      {
        rank: 2,
        wallet: "0xf0318c32136c2db7fec88b84869aee6a1106c80c",
        userName: "BreakTheBank",
        pnlUsd: 1277032.5,
        volumeUsd: 13171265.85,
        roiOnVolumePct: 9.7,
        efficiencyTier: "STRONG_DIRECTIONAL",
        copyEligible: true,
      },
      {
        rank: 3,
        wallet: "0xdacf9f8d0341fa3770fae5c7ccd9dcfed23e3c74",
        userName: "AlphaPolicyDesk",
        pnlUsd: 194802.48,
        volumeUsd: 39900.22,
        roiOnVolumePct: 488.22,
        efficiencyTier: "ALPHA_SNIPER",
        copyEligible: true,
      },
    ],
  };
  return { ...sample, auditReceipt: sha256Hex(sample) };
}

export function getSampleWalletDossier() {
  const core = computeWalletAnalytics({
    wallet: DEFAULT_WALLET,
    openPositions: [
      {
        title: "Will J.D. Vance win the 2028 Republican presidential nomination?",
        slug: "will-jd-vance-win-the-2028-republican-presidential-nomination",
        condition_id: "0x18b1c135d0a40c5894da9412e77311827d9caf16cf4cd6591b247a34730af919",
        outcome: "No",
        current_size: 4899049.83,
        avg_price: 0.5,
        current_price: 0.6605,
        current_value: 3235822.41,
        unrealized_pnl: 786297.5,
        realized_pnl: 0,
        percent_pnl: 32.1,
      },
      {
        title: "US Fed cuts rates at least twice in 2026?",
        slug: "us-fed-cuts-rates-2026",
        condition_id: "0x2222222222222222222222222222222222222222222222222222222222222222",
        outcome: "Yes",
        current_size: 850000,
        avg_price: 0.54,
        current_price: 0.68,
        current_value: 578000,
        unrealized_pnl: 119000,
        realized_pnl: 42000,
        percent_pnl: 25.93,
      },
    ],
    closedPositions: [
      { title: "NBA Nuggets vs Blazers O/U", outcome: "Over", realized_pnl: 94210.5, percent_pnl: 21.4 },
      { title: "BTC above $100k Q4", outcome: "Yes", realized_pnl: 185400, percent_pnl: 38.2 },
      { title: "CPI MoM above 0.3%", outcome: "No", realized_pnl: -21500, percent_pnl: -14.8 },
    ],
    trades: [
      {
        side: "BUY",
        outcome: "Over",
        title: "Nuggets vs. Trail Blazers: O/U 235.5",
        size: 65987.07,
        price: 0.48,
        timestamp: 1797392586,
        transaction_hash: "0xb131be0295f5776dc1c11e80179d6cfa5885f356821ff5e4d23e250a9ab29f9e",
      },
    ],
  });
  const sample = { sample: true, source: "calibrated_sample", ...core };
  return { ...sample, auditReceipt: sha256Hex(sample) };
}

export function getSampleConsensus() {
  const sample = {
    sample: true,
    source: "calibrated_sample",
    timePeriod: "week",
    category: "OVERALL",
    walletsAnalyzed: 5,
    signalsCount: 2,
    signals: [
      {
        title: "Will J.D. Vance win the 2028 Republican presidential nomination?",
        slug: "will-jd-vance-win-the-2028-republican-presidential-nomination",
        dominantOutcome: "No",
        alignedWhales: 3,
        opposingWhales: 0,
        alignedExposureUsd: 4120500.0,
        opposingExposureUsd: 0,
        agreementPct: 100,
        avgWhaleEntryPrice: 0.52,
        currentPrice: 0.6605,
        consensusScore: 95,
        convictionTag: "HIGH_CONVICTION_CONSENSUS",
      },
      {
        title: "Bitcoin reaches $150k before Q3?",
        slug: "bitcoin-reaches-150k-before-q3",
        dominantOutcome: "Yes",
        alignedWhales: 2,
        opposingWhales: 1,
        alignedExposureUsd: 640000.0,
        opposingExposureUsd: 120000.0,
        agreementPct: 84.2,
        avgWhaleEntryPrice: 0.41,
        currentPrice: 0.47,
        consensusScore: 81,
        convictionTag: "HIGH_CONVICTION_CONSENSUS",
      },
    ],
  };
  return { ...sample, auditReceipt: sha256Hex(sample) };
}

export async function runLeaderboardQuery(input = {}, fetchFn = fetch) {
  const chk = validateLeaderboardParams(input);
  if (!chk.ok) throw new Error(chk.error);
  const key = `lb:${chk.timePeriod}:${chk.orderBy}:${chk.category}:${chk.limit}`;
  const cached = getCached(key);
  if (cached) return { ...cached, cached: true };

  try {
    const json = await fetchPolymarketJson(
      fetchFn,
      `/v2/leaderboard?timePeriod=${chk.timePeriod}&orderBy=${chk.orderBy}&category=${chk.category}&limit=${chk.limit}`
    );
    const rows = Array.isArray(json?.data) ? json.data : [];
    const traders = rows.map(scoreLeaderboardRow);
    const result = {
      sample: false,
      source: "polymarket_data_api_v2",
      timePeriod: chk.timePeriod,
      orderBy: chk.orderBy,
      category: chk.category,
      totalTraders: traders.length,
      copyEligibleCount: traders.filter((t) => t.copyEligible).length,
      traders,
      fetchedAt: new Date().toISOString(),
    };
    const finalRes = { ...result, auditReceipt: sha256Hex(result) };
    setCached(key, finalRes);
    return finalRes;
  } catch (err) {
    const fb = getSampleLeaderboard();
    return { ...fb, fallbackReason: err.message };
  }
}

export async function runWalletDossier(input = {}, fetchFn = fetch) {
  const chk = validateWalletParams(input);
  if (!chk.ok) throw new Error(chk.error);
  const key = `wallet:${chk.wallet}:${chk.limit}`;
  const cached = getCached(key);
  if (cached) return { ...cached, cached: true };

  try {
    const [openRes, closedRes, tradesRes] = await Promise.allSettled([
      fetchPolymarketJson(fetchFn, `/v2/positions?user=${chk.wallet}&limit=${chk.limit}`),
      fetchPolymarketJson(fetchFn, `/v2/positions?user=${chk.wallet}&status=CLOSED&limit=${chk.limit}`),
      fetchPolymarketJson(fetchFn, `/v2/trades?user=${chk.wallet}&limit=10`),
    ]);

    const openPositions = openRes.status === "fulfilled" && Array.isArray(openRes.value?.data) ? openRes.value.data : [];
    const closedPositions =
      closedRes.status === "fulfilled" && Array.isArray(closedRes.value?.data) ? closedRes.value.data : [];
    const trades = tradesRes.status === "fulfilled" && Array.isArray(tradesRes.value?.data) ? tradesRes.value.data : [];

    if (openRes.status === "rejected" && closedRes.status === "rejected" && tradesRes.status === "rejected") {
      throw new Error("All Polymarket Data API v2 wallet endpoints failed");
    }

    const core = computeWalletAnalytics({
      wallet: chk.wallet,
      openPositions,
      closedPositions,
      trades,
    });
    const result = {
      sample: false,
      source: "polymarket_data_api_v2",
      ...core,
      fetchedAt: new Date().toISOString(),
    };
    const finalRes = { ...result, auditReceipt: sha256Hex(result) };
    setCached(key, finalRes);
    return finalRes;
  } catch (err) {
    const fb = getSampleWalletDossier();
    return { ...fb, wallet: chk.wallet, fallbackReason: err.message };
  }
}

export async function runWhaleConsensus(input = {}, fetchFn = fetch) {
  const chk = validateConsensusParams(input);
  if (!chk.ok) throw new Error(chk.error);
  const key = `consensus:${chk.topN}:${chk.timePeriod}:${chk.category}`;
  const cached = getCached(key);
  if (cached) return { ...cached, cached: true };

  try {
    const lb = await runLeaderboardQuery(
      { timePeriod: chk.timePeriod, orderBy: "PNL", category: chk.category, limit: Math.min(20, chk.topN * 2) },
      fetchFn
    );
    const eligible = (lb.traders || []).filter((t) => ADDRESS_RE.test(t.wallet) && t.pnlUsd > 0).slice(0, chk.topN);
    const settled = await Promise.allSettled(
      eligible.map(async (t) => {
        const posJson = await fetchPolymarketJson(fetchFn, `/v2/positions?user=${t.wallet}&limit=15`);
        return {
          wallet: t.wallet,
          userName: t.userName,
          rank: t.rank,
          pnlUsd: t.pnlUsd,
          positions: Array.isArray(posJson?.data) ? posJson.data : [],
        };
      })
    );

    const walletPositions = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
    const signals = aggregateWhaleConsensus(walletPositions).slice(0, 15);
    const result = {
      sample: false,
      source: "polymarket_data_api_v2",
      timePeriod: chk.timePeriod,
      category: chk.category,
      walletsAnalyzed: walletPositions.length,
      signalsCount: signals.length,
      signals,
      fetchedAt: new Date().toISOString(),
    };
    const finalRes = { ...result, auditReceipt: sha256Hex(result) };
    setCached(key, finalRes);
    return finalRes;
  } catch (err) {
    const fb = getSampleConsensus();
    return { ...fb, fallbackReason: err.message };
  }
}
