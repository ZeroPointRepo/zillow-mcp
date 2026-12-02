<!-- mcp-name: com.zillapi/zillow-mcp -->

![ZillAPI Zillow MCP Server](assets/zillapi-mcp.jpg)


<h1 align="center">ZillAPI Zillow MCP Server: Property Data, Zestimates & Listings for AI Agents</h1>

<p align="center">
  <b>Run comps, check home values, and scan listings by just asking your AI. Live Zillow data on 160M+ U.S. homes from <a href="https://zillapi.com/mcp/">ZillAPI</a>, an independent service not affiliated with Zillow. Setup for every client: <a href="https://zillapi.com/mcp/">zillapi.com/mcp</a>.</b><br/>
  Seven tools: property lookup by address, lookup by zpid, Zestimates, listing search, and bulk exports of full property records, for Claude, ChatGPT, OpenClaw, Hermes Agent, and any MCP client.
</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=zillapi&config=eyJ1cmwiOiJodHRwczovL2FwaS56aWxsYXBpLmNvbS9tY3AifQ=="><img alt="Install in Cursor" src="https://img.shields.io/badge/Cursor-Install_MCP-000000?style=for-the-badge&logo=cursor&logoColor=white"/></a>
  <a href="https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%7B%22name%22%3A%22zillapi%22%2C%22url%22%3A%22https%3A%2F%2Fapi.zillapi.com%2Fmcp%22%7D"><img alt="Install in VS Code" src="https://img.shields.io/badge/VS_Code-Install_MCP-0098FF?style=for-the-badge&logo=visualstudiocode&logoColor=white"/></a>
</p>

<p align="center">
  <a href="https://glama.ai/mcp/servers/ZeroPointRepo/zillow-mcp"><img alt="Glama quality score" src="https://glama.ai/mcp/servers/ZeroPointRepo/zillow-mcp/badges/score.svg" /></a>
</p>

<p align="center">
  <a href="https://zillapi.com"><img src="https://img.shields.io/badge/Website-zillapi.com-0061FF?style=for-the-badge" alt="Website"/></a>
  <a href="https://zillapi.com/api/properties/"><img src="https://img.shields.io/badge/Docs-API_Reference-06B6D4?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Docs"/></a>
  <a href="https://zillapi.com/openapi.json"><img src="https://img.shields.io/badge/OpenAPI-3.1_Spec-85EA2D?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-4CAF50?style=for-the-badge" alt="MIT License"/></a>
</p>

> **160M+ U.S. properties · 200+ fields per home · hosted REST + MCP**
> [Zillapi](https://zillapi.com) is an independent service for Zillow-sourced data, not affiliated with Zillow.

**Not Zillow's own connector.** Zillow's Claude connector is built for searching listings in chat. This independent MCP server is built for professional work: sale-price and tax history, schools, listing agent contact, every unit in a building, bulk jobs and webhooks. The same API key works in Claude, ChatGPT, Claude Code, Cursor, n8n and your own code. [See the comparison](https://zillapi.com/compare/zillow-claude-connector-vs-zillapi/)

---

## Quick start

This runs the local stdio server from this repo (4 tools, [details](#run-it-locally-stdio)). For the hosted server (OAuth, no install, all 7 tools), see [Quick Install](#quick-install).

1. **Install** (Node.js 20+): `git clone https://github.com/ZeroPointRepo/zillow-mcp.git && cd zillow-mcp && npm ci && npm run build`
2. **Run:** `ZILLAPI_API_KEY=zk_YOUR_KEY_HERE node dist/index.js` starts the server on stdio (free key at [zillapi.com/signup](https://zillapi.com/signup/), 100 free credits; existing users: [zillapi.com/app/keys](https://zillapi.com/app/keys/)); MCP clients run the same command from their config.
3. **First result:** `npx -y @modelcontextprotocol/inspector --cli -e ZILLAPI_API_KEY=zk_YOUR_KEY_HERE node dist/index.js --method tools/call --tool-name get_zestimate --tool-arg zpid=2064142765` prints a text result holding `{"data": {"zestimate": …, "rent_zestimate": …, "tax_assessed_value": …, "last_sold_price": …, "currency": "USD"}, "request_id": "…"}` (1 credit).

---

## Why Zillow MCP

You run comps, check what homes are worth, and track listings all day. Zillow MCP puts that data inside the AI you already talk to.

**Connect once, then just ask.** Add Zillow MCP to Claude, ChatGPT, OpenClaw, Hermes Agent, or any MCP client a single time, and your AI assistant can pull live Zillow property data (full property records, Zestimates, and listings) right in the conversation. No code, no repeated setup.

Ask for comps on a subject property. Check a flip's numbers against its asking price. Pull rent estimates for a cash-flow check. Or just ask what a home is worth, Zestimate, taxes, schools, and full price history come back in seconds.

**Quick taste:**

```txt
Find 3-bed homes for sale under $600k in Washington DC,
pull the full record for the most promising one,
and check how its Zestimate compares to the asking price.
```

That single prompt uses 3 of the 7 tools, `search_listings`, `lookup_property_by_zpid`, `get_zestimate`, without you writing a line of code.

---

## Quick Install

> **Requirements:**
>
> - A Zillapi account ([sign up free](https://zillapi.com/signup/), 100 credits free, no card)
> - An API key (`zk_...`) from your dashboard **OR** just use OAuth (Claude, ChatGPT, Hermes Agent, OpenClaw, no key handling)

> **Recommended: add a rule to auto-invoke Zillow MCP**
>
> Add this rule to your AI client so you don't have to ask explicitly:
>
> ```txt
> When I mention a U.S. property address, a Zillow link, or ask about home
> values, listings, or comps, automatically use the zillapi MCP tools to
> fetch real property data before answering.
> ```

<details>
<summary><b>Install in Claude (Desktop & Web), Recommended</b></summary>

**Zillow MCP works with Claude Desktop and Claude Web.**

Customize → Connectors → **+ Add** → **Add custom connector** → paste:

```
https://api.zillapi.com/mcp
```

Claude runs the OAuth sign-in for you, **no API key needed.**

To use an API key instead, choose **No sign in** under Authentication and add the request header `Authorization: Bearer zk_YOUR_KEY_HERE` (the Request headers option is in beta and not yet available to every Claude account).

Prefer the config file with an API key? `claude_desktop_config.json` only starts local servers, so use the [mcp-remote](https://www.npmjs.com/package/mcp-remote) bridge (needs Node.js 18 or newer):

```json
{
  "mcpServers": {
    "zillapi": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://api.zillapi.com/mcp", "--header", "Authorization:${AUTH_HEADER}"],
      "env": {
        "AUTH_HEADER": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

The header argument has no spaces because Claude Desktop on Windows breaks arguments that contain spaces; the space lives in the env value (mcp-remote README, v0.16.7). Fully quit and relaunch Claude Desktop after saving.

</details>

<details>
<summary><b>Install in Claude Code (CLI)</b></summary>

**Zillow MCP works with Claude Code.**

```bash
claude mcp add --transport http zillapi https://api.zillapi.com/mcp \
  --header "Authorization: Bearer zk_YOUR_KEY_HERE"
```

</details>

<details>
<summary><b>Install in ChatGPT</b></summary>

**Zillow MCP works with ChatGPT on the web, as a custom MCP server under Plugins.** Sign-in is OAuth, **no API key needed.**

1. In ChatGPT on the web, open **Plugins**, select the **+** button, then **Add custom MCP server**.
2. Name it `ZillAPI`, paste the server URL and keep OAuth for authentication:

```
https://api.zillapi.com/mcp
```

3. Tick **I understand and want to continue**, then create the plugin.
4. Sign in to ZillAPI when prompted to approve access.
5. In a new chat, type **@** and pick ZillAPI, then ask your question.

ChatGPT renames these menus from time to time. If a label differs, look for the option to add a custom MCP server or connector.

</details>

<details>
<summary><b>Install in Hermes Agent</b></summary>

**Zillow MCP works with Hermes Agent.**

Add to `~/.hermes/config.yaml` under `mcp_servers`, with OAuth (no key handling):

```yaml
mcp_servers:
  zillapi:
    url: "https://api.zillapi.com/mcp"
    auth: oauth
```

Or with an API key:

```yaml
mcp_servers:
  zillapi:
    url: "https://api.zillapi.com/mcp"
    headers:
      Authorization: "Bearer zk_YOUR_KEY_HERE"
```

With `auth: oauth`, Hermes runs the MCP OAuth 2.1 flow (metadata discovery + dynamic client registration) automatically, this server supports it out of the box.

</details>

<details>
<summary><b>Install in OpenClaw</b></summary>

**Zillow MCP works with OpenClaw.**

With OAuth (no key handling):

```bash
openclaw mcp add zillapi --url https://api.zillapi.com/mcp --transport streamable-http --auth oauth
openclaw mcp login zillapi
```

Or with an API key:

```bash
openclaw mcp set zillapi '{"url":"https://api.zillapi.com/mcp","transport":"streamable-http","headers":{"Authorization":"Bearer zk_YOUR_KEY"}}'
```

Both write to `~/.openclaw/openclaw.json` under `mcp.servers`:

```json
{
  "mcp": {
    "servers": {
      "zillapi": {
        "url": "https://api.zillapi.com/mcp",
        "transport": "streamable-http",
        "auth": "oauth"
      }
    }
  }
}
```

Prefer skills over MCP? Zillapi is also available as an OpenClaw-ready agent **skill**, grab it at [ZeroPointRepo/zillow-skills](https://github.com/ZeroPointRepo/zillow-skills).

</details>

<details>
<summary><b>Install in Cursor (One-Click / Manual)</b></summary>

[<img alt="Install in Cursor" src="https://img.shields.io/badge/Cursor-Install_MCP-000000?style=flat-square&logo=cursor&logoColor=white"/>](https://cursor.com/en/install-mcp?name=zillapi&config=eyJ1cmwiOiJodHRwczovL2FwaS56aWxsYXBpLmNvbS9tY3AifQ==)

Or manually, add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "zillapi": {
      "url": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in VS Code (GitHub Copilot agent mode)</b></summary>

[<img alt="Install in VS Code" src="https://img.shields.io/badge/VS_Code-Install_MCP-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white"/>](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%7B%22name%22%3A%22zillapi%22%2C%22url%22%3A%22https%3A%2F%2Fapi.zillapi.com%2Fmcp%22%7D)

Or from the command line:

```bash
code --add-mcp '{"name":"zillapi","type":"http","url":"https://api.zillapi.com/mcp","headers":{"Authorization":"Bearer zk_YOUR_KEY_HERE"}}'
```

</details>

<details>
<summary><b>Install in Cline</b></summary>

```json
{
  "mcpServers": {
    "zillapi": {
      "url": "https://api.zillapi.com/mcp",
      "type": "streamableHttp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in Windsurf</b></summary>

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "zillapi": {
      "serverUrl": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in Zed</b></summary>

In Zed `settings.json`:

```json
{
  "context_servers": {
    "zillapi": {
      "source": "remote",
      "url": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in Roo Code</b></summary>

```json
{
  "mcpServers": {
    "zillapi": {
      "type": "streamable-http",
      "url": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in LM Studio</b></summary>

In `mcp.json`:

```json
{
  "mcpServers": {
    "zillapi": {
      "url": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in Gemini CLI</b></summary>

In `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "zillapi": {
      "httpUrl": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in JetBrains AI Assistant</b></summary>

In Settings → Tools → AI Assistant → MCP:

```json
{
  "mcpServers": {
    "zillapi": {
      "url": "https://api.zillapi.com/mcp",
      "headers": {
        "Authorization": "Bearer zk_YOUR_KEY_HERE"
      }
    }
  }
}
```

</details>

<details>
<summary><b>Install in OpenAI Agent Builder / Agents SDK</b></summary>

Add the server as a hosted MCP tool with the URL `https://api.zillapi.com/mcp` and an `Authorization: Bearer zk_YOUR_KEY_HERE` header (or let end users OAuth). Any framework that speaks streamable-HTTP MCP works the same way.

</details>

---

## Run it locally (stdio)

The hosted server above is the recommended route: OAuth sign-in, nothing to install, and all seven tools. This repository also has a small open-source local server, for MCP clients that can only start a local (stdio) command and for self-hosting. It runs on your machine, calls the [ZillAPI REST API](https://zillapi.com/openapi.json) with your own API key, and uses the same credits as the hosted server.

- **Tools:** `lookup_property_by_address`, `lookup_property_by_zpid`, `get_zestimate` and `search_listings`, with the same names, descriptions and inputs as the hosted server.
- **Not included:** the three bulk-export tools, because bulk exports have no public REST endpoint yet. For bulk exports, use the hosted server or the [Zillow data exporter](https://zillapi.com/zillow-data-exporter/).
- **Needs:** Node.js 20 or newer (or Docker), and an API key from [zillapi.com/app/keys](https://zillapi.com/app/keys/).

Build it:

```bash
git clone https://github.com/ZeroPointRepo/zillow-mcp.git
cd zillow-mcp
npm ci
npm run build
```

Then add it to your client's config (`claude_desktop_config.json`, Cursor's `mcp.json` and similar), with the full path to `dist/index.js`:

```json
{
  "mcpServers": {
    "zillapi-local": {
      "command": "node",
      "args": ["/absolute/path/to/zillow-mcp/dist/index.js"],
      "env": { "ZILLAPI_API_KEY": "zk_YOUR_KEY_HERE" }
    }
  }
}
```

Or run it with Docker: build the image once with `docker build -t zillapi-mcp .` in the repository folder, then use:

```json
{
  "mcpServers": {
    "zillapi-local": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "ZILLAPI_API_KEY", "zillapi-mcp"],
      "env": { "ZILLAPI_API_KEY": "zk_YOUR_KEY_HERE" }
    }
  }
}
```

- The key is read from `ZILLAPI_API_KEY` and sent only in the `Authorization` header to `https://api.zillapi.com`. The server never logs it.
- `tools/list` works without a key. A tool call without a key returns an error that names `ZILLAPI_API_KEY`.
- Credits work the same as on the hosted server: see [zillapi.com/pricing](https://zillapi.com/pricing/).
- Zillapi is an independent service and is not affiliated with, endorsed by, or sponsored by Zillow Group, Inc.

---

## Authentication

Two ways in, both end at the same account and credits:

- **OAuth 2.1 (recommended for Claude, ChatGPT, Hermes Agent & OpenClaw):** paste the endpoint (or set `auth: oauth`) and sign in when prompted. The server implements Dynamic Client Registration, so DCR-aware clients discover everything automatically, you never touch a key.
- **API key (`zk_...`):** for key-based clients (Cursor, VS Code, Cline, scripts). Get one free at [zillapi.com/signup](https://zillapi.com/signup/) and send it as `Authorization: Bearer zk_...`.

> **Security note:** treat `zk_` keys like passwords, never commit them to a repo or paste them into shared configs. If a key leaks, revoke it in your dashboard and mint a new one.

---

## Available Tools

### 1. `lookup_property_by_address`

Full Zillow property record for a U.S. address, price, Zestimate, photos, schools, taxes, agent contact, and price history. **Up to 3 credits: 3 when a property is found, 1 when none is.**

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `address` | string | *required* | Full street address with city, state, and ZIP. Example: `1600 Pennsylvania Ave NW, Washington DC 20500` |

Example response (illustrative values):

```json
{
  "data": {
    "zpid": "12345678",
    "address": { "streetAddress": "123 Example St", "city": "Springfield", "state": "IL", "zipcode": "62704" },
    "price": 285000,
    "zestimate": 291400,
    "rentZestimate": 1950,
    "bedrooms": 3,
    "bathrooms": 2,
    "livingArea": 1650,
    "homeStatus": "FOR_SALE"
  },
  "request_id": "0123456789abcdef"
}
```

### 2. `lookup_property_by_zpid`

Full property record by Zillow property id. **1 credit.**

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `zpid` | string | *required* | Numeric Zillow property id, e.g. `2064142765` |

### 3. `get_zestimate`

Zillow's automated valuation (Zestimate) and rent Zestimate for a property.

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `zpid` | string | *required* | Numeric Zillow property id |

Example response for zpid `12345678` (illustrative values):

```json
{
  "data": {
    "zestimate": 291400,
    "rent_zestimate": 1950,
    "tax_assessed_value": null,
    "last_sold_price": 248000,
    "currency": "USD"
  },
  "request_id": "fedcba9876543210"
}
```

### 4. `search_listings`

For-sale, for-rent, or sold listings inside a geographic bounding box, with optional bedroom and price filters. **1 credit per result, up to 50 per call.**

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `bbox` | string | *required* | Bounding box as `west,south,east,north` decimal lat/lon. Example: `-83.0,34.7,-82.0,35.0` |
| `status` | string | *required* | `for_sale` \| `for_rent` \| `sold` |
| `beds_min` | integer | none | Minimum bedrooms |
| `price_max` | integer | none | Price ceiling in USD |
| `max_items` | integer | `50` | Maximum listings to return, 1-50. Billing is 1 credit per listing returned, so this caps the cost |

### 5. `start_bulk_export`

Starts a long-running export of full property records for a list of up to 5,000 addresses, Zillow URLs or zpids, or for up to 500 listings in a bounding box. Returns an `export_id`: poll `get_bulk_export_status`, then call `get_bulk_export_download`. **1 credit per record returned, minimum 1 credit per 500-entry part; failed parts are free.** `max_credits` is required: the export is refused before it starts if it could cost more.

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `max_credits` | integer | *required* | The most credits this export may spend. A search is capped at this many results |
| `addresses` | string[] | none | Full U.S. street addresses (city, state, ZIP) |
| `urls` | string[] | none | Zillow property URLs (`https://www.zillow.com/homedetails/...`) |
| `zpids` | string[] | none | Numeric Zillow property ids |
| `property_status` | string | `FOR_SALE` | `FOR_SALE` \| `RECENTLY_SOLD` \| `FOR_RENT`, the listing context for list lookups |
| `bbox` | string | none | Search instead of a list: bounding box as `west,south,east,north` decimal lat/lon |
| `status` | string | none | Search listing status: `for_sale` \| `for_rent` \| `sold` (with `bbox`: this or `statuses`) |
| `statuses` | string[] | none | Several listing statuses in one export, e.g. `["for_sale", "sold"]`; each home appears once, with a `listing_status` column |
| `beds_min` | integer | none | Search: minimum bedrooms |
| `price_max` | integer | none | Search: price ceiling in USD |
| `max_results` | integer | `500` | Search: most listings to export, 1-500 |

### 6. `get_bulk_export_status`

A bulk export's state (`queued`, `running`, `done`, `partly_done`, `failed`), finished and failed parts, rows so far and credits used. **Free.**

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `export_id` | string | *required* | The `export_id` from `start_bulk_export` |

### 7. `get_bulk_export_download`

A short-lived download link (valid 15 minutes) for the finished rows of a bulk export as CSV or NDJSON, plus the row count. **Free.**

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| `export_id` | string | *required* | The `export_id` from `start_bulk_export` |
| `format` | string | `csv` | `csv` \| `ndjson` |

Up to 5,000 addresses or links per export; the same exports run in the Zillow data exporter at https://zillapi.com/zillow-data-exporter/.

---

## Data you get

Every lookup returns the fields pros actually work with:

| Field group | Examples |
|---|---|
| Valuation | Zestimate, rent Zestimate, tax-assessed value, last sold price |
| Core facts | beds, baths, living area (sqft), lot size, year built, home type, status |
| Price history | full listing/sale price timeline per property |
| Tax history | assessed values and tax amounts by year |
| Schools | assigned schools with ratings and distance |
| Media | photo URLs (full resolution) |
| Contact | listing agent/broker name and contact where published |
| Everything else | `resoFacts` and the rest of the 200+ fields Zillow publishes per home |

Coverage: 160M+ U.S. parcels, residential focus. Responses are JSON (CSV/NDJSON available on the REST API).

---

## Use Cases & Prompts

| Use case | Example prompt |
| --- | --- |
| **Comps / quick CMA** | "Run comps for 1600 Pennsylvania Ave NW, Washington DC, recently sold 3-beds nearby, sale price vs Zestimate, and price per sqft." |
| **Flip / ARV check** | "This one's listed at $415k. Pull the full record and Zestimate, how much margin is there if it rehabs to the neighborhood's price per sqft?" |
| **Rental analysis** | "Get rent Zestimates for these five addresses and rank them by gross yield against asking price." |
| **Market scan** | "Scan for-sale homes under $500k with 3+ beds in this part of Austin, summarize price per sqft and days on market." |
| **Lead gen brief** | "Pull taxes, price history, and schools for this address and draft a one-paragraph brief for my client." |
| **Buyer / seller check** | "What's this home worth? Zestimate vs asking price, plus property taxes and school ratings." |

---

## Pricing & Rate Limits

| Plan | Price | Credits | Rate limit |
| --- | --- | --- | --- |
| **Free** | $0, no card required | 100 at signup | 20 req/min |
| **Monthly** | see [zillapi.com/pricing](https://zillapi.com/pricing/) | monthly credit allowance | 200 req/min |
| **Annual** | see [zillapi.com/pricing](https://zillapi.com/pricing/) | granted upfront, best per-credit rate | 300 req/min |

- Most calls cost **1 credit per record returned**; `lookup_property_by_address` uses up to **3 credits**. A lookup or search with no match costs 1 credit (in a batch, only if nothing matches), including a 404; other failed calls are free.
- Top-ups from **$3 per 1,000 credits (Annual) or $4 (Monthly)**, paid plans only.
- [View pricing](https://zillapi.com/pricing/) · [Sign up free](https://zillapi.com/signup/)

---

## Troubleshooting

<details>
<summary><b>Authentication errors (401)</b></summary>

- Verify your API key starts with `zk_`
- Check for extra spaces when copying the key or the endpoint URL
- Ensure the key hasn't been revoked in your Zillapi dashboard
- If using OAuth, try removing and re-adding the connector to re-authorize
</details>

<details>
<summary><b>No credits (402 out_of_credits)</b></summary>

- Check your credit balance in your Zillapi dashboard
- On a paid plan, buy a top-up pack; on the free tier, upgrade at [zillapi.com/pricing](https://zillapi.com/pricing/)
- A 402 means the account balance is empty, not that you were billed. A lookup or search with no match costs 1 credit; other failed calls are free
</details>

<details>
<summary><b>Property not found (404)</b></summary>

- For address lookups, include city, state, and ZIP (e.g. `1600 Pennsylvania Ave NW, Washington DC 20500`)
- Verify the zpid is the numeric id from a `zillow.com/homedetails/..._zpid/` URL
- Some parcels (new construction, unlisted land) may not have a Zillow record yet
</details>

<details>
<summary><b>Rate limiting (429 rate_limited)</b></summary>

- Respect the `Retry-After` header and back off exponentially
- The `error.code` is a stable string (`rate_limited`), detect it without parsing prose
- Rate-limited calls are not charged; upgrade your plan for higher per-minute limits
</details>

<details>
<summary><b>OAuth issues</b></summary>

- Clear browser cookies and retry the connector authorization
- Ensure popup blockers aren't stopping the sign-in window
- OAuth discovery starts from the server's 401 response, if a client can't connect, confirm it supports MCP OAuth 2.1 / DCR, or fall back to an API key
</details>

---

## Also available as a REST API

Building an app instead of an agent? Zillapi also ships as a plain JSON REST service for Zillow property data.

|                 | MCP                    | REST API |
| --------------- | ---------------------- | -------- |
| **Best for**    | AI assistants & agents | Apps & backend services |
| **Setup**       | Add a URL              | Code integration |
| **Get started** | This README            | [Quickstart →](https://zillapi.com/quickstart/) · [API reference →](https://zillapi.com/api/properties/) · [OpenAPI 3.1 →](https://zillapi.com/openapi.json) |

Base URL: `https://api.zillapi.com/v1`, one real estate API for property records, valuations, and listings.

---

## Connect

- **Website:** [zillapi.com](https://zillapi.com)
- **Quickstart:** [zillapi.com/quickstart](https://zillapi.com/quickstart/)
- **API Reference:** [zillapi.com/api/properties](https://zillapi.com/api/properties/)
- **MCP Setup Guides:** [Claude Desktop](https://zillapi.com/blog/zillow-mcp-claude-desktop/) · [Claude Code](https://zillapi.com/blog/zillow-mcp-claude-code/) · [Cursor](https://zillapi.com/blog/zillow-mcp-cursor/) · [For AI agents](https://zillapi.com/ai-agents/)
- **Contact:** [hello@zillapi.com](mailto:hello@zillapi.com)

---

## MCP Registry

Published to the official [Model Context Protocol Registry](https://registry.modelcontextprotocol.io/) as:

```
com.zillapi/zillow-mcp
```

---

## FAQ

**Is there a public Zillow API in 2026?**
Not an open one, Zillow retired its public API (ZWSID) in 2021, and official access now runs through Bridge Interactive, which is MLS-gated. Zillow MCP provides same-day, self-serve access to Zillow-sourced property data through the Model Context Protocol, with a free tier and no approval process.

**What is a Zillow MCP?**
A Zillow MCP is a Model Context Protocol server that exposes Zillow property data as tools an AI agent can call: property lookup by address or zpid, Zestimates, and listing search, so assistants like Claude, ChatGPT, OpenClaw, and Hermes Agent can fetch live U.S. property data mid-conversation, backed by Zillapi's hosted property data API.

**How do I add it to Claude Desktop, Claude Code, or ChatGPT?**
Claude Desktop: Customize → Connectors → + Add → Add custom connector → paste `https://api.zillapi.com/mcp`. To use an API key instead, choose No sign in and add an `Authorization: Bearer zk_YOUR_KEY` header (the Request headers option is in beta and not yet available to every Claude account). Claude Code: `claude mcp add --transport http zillapi https://api.zillapi.com/mcp --header "Authorization: Bearer zk_YOUR_KEY"`. ChatGPT (web): open Plugins → + → Add custom MCP server → paste the URL, keep OAuth and sign in to ZillAPI. See [Quick Install](#quick-install) for every client.

**Can it run comps or a quick CMA?**
Yes, that's the core workflow. Ask for recently sold homes near a subject property, then compare sale prices, Zestimates, and price per sqft. Agents use it for quick CMAs; investors run the same flow for flip margins and rental yield checks.

**How much does it cost?**
100 free credits at signup with no card. After that it's credit-based, monthly/annual plans or top-ups from $3 per 1,000 (Annual) or $4 (Monthly). Most calls are 1 credit per record. Address lookups use up to 3 credits: 3 when a property is found, 1 when none is. A lookup or search with no match costs 1 credit; other failed calls are free.

**Is this affiliated with Zillow?**
No. Zillapi is an independent service and is not affiliated with, endorsed by, or sponsored by Zillow Group, Inc. "Zillow" and "Zestimate" are trademarks of Zillow Group, Inc., used here descriptively to refer to those services.

## Related Zillapi projects

- [zillow-api](https://github.com/ZeroPointRepo/zillow-api): REST API docs and examples
- [zillow-mcp](https://github.com/ZeroPointRepo/zillow-mcp): MCP server for Claude, ChatGPT, Cursor and Claude Code
- [zillow-skills](https://github.com/ZeroPointRepo/zillow-skills): agent skills (one-command install)
- [zillow-plugin](https://github.com/ZeroPointRepo/zillow-plugin): plugin for Claude Code and Cursor
- [n8n-nodes-zillapi](https://github.com/ZeroPointRepo/n8n-nodes-zillapi): n8n community node
- [crewai-zillapi](https://github.com/zillapi/crewai-zillapi): CrewAI tools
- Examples: [zillapi-vercel-ai-sdk-example](https://github.com/ZeroPointRepo/zillapi-vercel-ai-sdk-example) (Vercel AI SDK), [zillapi-openai-agents-example](https://github.com/ZeroPointRepo/zillapi-openai-agents-example) (OpenAI Agents SDK)
- Demos: [property-fair-value](https://github.com/ZeroPointRepo/property-fair-value), [property-scanner](https://github.com/ZeroPointRepo/property-scanner)

Learn more: [Zillow API guide](https://zillapi.com/zillow-api/) · [For AI agents](https://zillapi.com/ai-agents/) · [Pricing](https://zillapi.com/pricing/) · [Zillow API alternatives](https://zillapi.com/alternatives/zillow-api/) · [Zillow's Claude connector vs Zillapi](https://zillapi.com/compare/zillow-claude-connector-vs-zillapi/) · [Zillow API pricing explained](https://zillapi.com/blog/zillow-api-pricing/) · [YouTube](https://www.youtube.com/@zillapi)

---

<p align="center">
  <sub>© 2026 Zero Point Studio d.o.o. · Released under the <a href="./LICENSE">MIT License</a></sub>
</p>

---

[![Get started with Zillapi, 100 free credits](assets/zillapi-cta.jpg)](https://zillapi.com/signup/)
