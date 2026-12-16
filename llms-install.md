# Installing WhalePulse x402 MCP

## Option 1: Remote Streamable HTTP MCP (Zero Install)

```json
{
  "mcpServers": {
    "whalepulse-x402": {
      "url": "https://whalepulse.psyverse.fun/mcp"
    }
  }
}
```

## Option 2: Local `stdio` MCP via `npx`

```json
{
  "mcpServers": {
    "whalepulse-x402": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/whalepulse-x402", "--stdio"]
    }
  }
}
```
