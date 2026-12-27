# WhalePulse x402

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-whalepulse-x402-237e8f3f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-whalepulse-x402-237e8f3f)

Zero-API-key **Polymarket Smart-Money PnL Leaderboard, Whale Position Dossier & Copy-Trade Consensus** API and MCP server (`https://whalepulse.psyverse.fun`).

## Paid x402 Endpoints (Base USDC · `eip155:8453`)

- `GET/POST /api/whale/leaderboard` (`$0.01`) — Live Polymarket Data API v2 leaderboard across `OVERALL`, `CRYPTO`, `POLITICS`, `SPORTS`, `TECH`, `ECONOMICS`, `FINANCE` with ROI-on-volume & market-maker churn filtering.
- `GET/POST /api/whale/wallet` (`$0.02`) — Full Polymarket proxy-wallet audit: open exposure, closed-position win rate, profit factor, HHI concentration, and recent trades.
- `GET/POST /api/whale/consensus` (`$0.02`) — Multi-whale copy-trade consensus across top N profitable wallets.

## Connect via MCP or CLI

```json
{
  "mcpServers": {
    "whalepulse": {
      "url": "https://whalepulse.psyverse.fun/mcp"
    }
  }
}
```

```bash
npx -y github:gewenbo01-debug/whalepulse-x402 --sample
npx -y github:gewenbo01-debug/whalepulse-x402 --leaderboard week OVERALL
npx -y github:gewenbo01-debug/whalepulse-x402 --wallet 0x6ac5bb06a9eb05641fd5e82640268b92f3ab4b6e
npx -y github:gewenbo01-debug/whalepulse-x402 --consensus 5
```

## Links

- **Live:** https://whalepulse.psyverse.fun
- **Bundle ($59 All-59-Kit):** https://sovereign-ai.psyverse.fun
- **Payment Portal:** https://psyverse.fun/payment
