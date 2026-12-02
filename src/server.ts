import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
  type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import { TOOLS } from "./tools.js";
import { VERSION } from "./version.js";

export const API_BASE_URL = "https://api.zillapi.com";
export const KEY_ENV = "ZILLAPI_API_KEY";
const KEYS_URL = "https://zillapi.com/app/keys/";
const PRICING_URL = "https://zillapi.com/pricing/";
const REQUEST_TIMEOUT_MS = 120_000;

export interface ServerOptions {
  /** Returns the API key; read on every call so a missing key never blocks tools/list. */
  getApiKey?: () => string | undefined;
  /** Injected for tests. Defaults to the global fetch. */
  fetch?: typeof fetch;
  baseUrl?: string;
}

type Args = Record<string, unknown>;

interface RestRequest {
  path: string;
  query?: Record<string, string | number | undefined>;
}

class InputError extends Error {}

function requireString(args: Args, name: string): string {
  const value = args[name];
  if (typeof value !== "string" || value.trim() === "") {
    throw new InputError(`"${name}" is required and must be a non-empty string.`);
  }
  return value.trim();
}

function optionalInteger(args: Args, name: string): number | undefined {
  const value = args[name];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new InputError(`"${name}" must be an integer.`);
  }
  return value;
}

function requireZpid(args: Args): string {
  // The schema says string, but some clients send a numeric id as a JSON
  // number; accept a positive whole number and use its digits.
  const raw = args.zpid;
  const zpid =
    typeof raw === "number" && Number.isSafeInteger(raw) && raw > 0 ? String(raw) : requireString(args, "zpid");
  if (!/^\d+$/.test(zpid)) {
    throw new InputError(`"zpid" must be a numeric Zillow property id (digits only).`);
  }
  return zpid;
}

/** Maps each tool to its public REST endpoint (https://zillapi.com/openapi.json). */
const ROUTES: Record<string, (args: Args) => RestRequest> = {
  lookup_property_by_address: (args) => ({
    path: "/v1/properties/by-address",
    query: { address: requireString(args, "address") },
  }),
  lookup_property_by_zpid: (args) => ({
    path: `/v1/properties/${requireZpid(args)}`,
  }),
  get_zestimate: (args) => ({
    path: `/v1/properties/${requireZpid(args)}/zestimate`,
  }),
  search_listings: (args) => {
    const status = requireString(args, "status");
    if (!["for_sale", "for_rent", "sold"].includes(status)) {
      throw new InputError(`"status" must be one of for_sale, for_rent, sold.`);
    }
    return {
      path: "/v1/listings",
      query: {
        bbox: requireString(args, "bbox"),
        status,
        beds_min: optionalInteger(args, "beds_min"),
        price_max: optionalInteger(args, "price_max"),
        max_items: optionalInteger(args, "max_items"),
      },
    };
  },
};

function errorResult(text: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text }] };
}

function missingKeyResult(): CallToolResult {
  return errorResult(
    `${KEY_ENV} is not set. Create an API key at ${KEYS_URL} and set it as the ` +
      `${KEY_ENV} environment variable in your MCP client's config for this server.`,
  );
}

function apiErrorText(status: number, body: unknown): string {
  const error =
    body && typeof body === "object" && "error" in body
      ? ((body as { error?: { code?: unknown; message?: unknown; request_id?: unknown } }).error ?? {})
      : {};
  const code = typeof error.code === "string" ? error.code : "http_error";
  const message = typeof error.message === "string" ? error.message : `HTTP ${status}`;
  let text = `ZillAPI error ${status} ${code}: ${message}`;
  if (typeof error.request_id === "string") text += ` (request_id ${error.request_id})`;
  if (status === 401) {
    text += `. Check the ${KEY_ENV} environment variable: it must be a valid ZillAPI API key from ${KEYS_URL}.`;
  } else if (status === 402) {
    text += `. The account has no credits left; see ${PRICING_URL}.`;
  } else if (status === 429) {
    text += ". Wait a few seconds and retry.";
  }
  return text;
}

export function createServer(options: ServerOptions = {}): Server {
  const getApiKey = options.getApiKey ?? (() => process.env[KEY_ENV]);
  const doFetch = options.fetch ?? fetch;
  const baseUrl = options.baseUrl ?? API_BASE_URL;

  const server = new Server(
    { name: "zillapi", title: "ZillAPI - Zillow Data API (local)", version: VERSION },
    {
      capabilities: { tools: { listChanged: false } },
      instructions:
        "Use the lookup_property_by_address or lookup_property_by_zpid tool to fetch a single property. " +
        "Use get_zestimate for valuations. Use search_listings to enumerate properties in a region. " +
        `This local server calls the ZillAPI REST API with the API key in the ${KEY_ENV} environment variable.`,
    },
  );

  // tools/list never needs a key, so registries and inspectors can read it.
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (request): Promise<CallToolResult> => {
    const { name } = request.params;
    const route = ROUTES[name];
    if (!route) {
      throw new McpError(ErrorCode.InvalidParams, `Unknown tool: ${name}`);
    }

    let rest: RestRequest;
    try {
      rest = route((request.params.arguments ?? {}) as Args);
    } catch (err) {
      if (err instanceof InputError) return errorResult(`Invalid input: ${err.message}`);
      throw err;
    }

    const apiKey = getApiKey()?.trim();
    if (!apiKey) return missingKeyResult();

    const url = new URL(rest.path, baseUrl);
    for (const [key, value] of Object.entries(rest.query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    let response: Response;
    try {
      response = await doFetch(url, {
        method: "GET",
        headers: {
          // The key is sent only in this header. It is never logged or returned.
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
          "User-Agent": `zillapi-mcp/${VERSION} (+https://github.com/ZeroPointRepo/zillow-mcp)`,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      const reason = err instanceof Error && err.name === "TimeoutError" ? "timed out" : "failed";
      return errorResult(`The request to the ZillAPI REST API ${reason}. Try again in a moment.`);
    }

    const raw = await response.text();
    let body: unknown;
    try {
      body = raw ? JSON.parse(raw) : null;
    } catch {
      body = null;
    }

    if (!response.ok) return errorResult(apiErrorText(response.status, body));
    if (body === null) return errorResult(`ZillAPI returned HTTP ${response.status} with no JSON body.`);
    return { content: [{ type: "text", text: JSON.stringify(body) }] };
  });

  return server;
}
