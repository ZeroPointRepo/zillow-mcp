import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServer, type ServerOptions } from "../src/server.js";
import { VERSION } from "../src/version.js";

// All REST traffic in these tests goes to a mocked fetch: no network, no credits.
const TEST_KEY = "zk_test_key_never_sent_anywhere";

interface Call {
  url: URL;
  init: RequestInit;
}

function mockFetch(status: number, body: unknown, calls: Call[] = []) {
  const fn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: new URL(String(input)), init: init ?? {} });
    const text = typeof body === "string" ? body : JSON.stringify(body);
    return new Response(text, { status, headers: { "Content-Type": "application/json" } });
  });
  return { fn: fn as unknown as typeof fetch, calls };
}

async function connect(options: ServerOptions) {
  const server = createServer(options);
  const client = new Client({ name: "test", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { client, server };
}

function textOf(result: Awaited<ReturnType<Client["callTool"]>>): string {
  const content = result.content as Array<{ type: string; text: string }>;
  return content.map((c) => c.text).join("");
}

let open: Array<{ client: Client }> = [];
afterEach(async () => {
  await Promise.all(open.map(({ client }) => client.close()));
  open = [];
});

async function setup(options: ServerOptions) {
  const conn = await connect(options);
  open.push(conn);
  return conn.client;
}

describe("tools/list", () => {
  it("works without an API key and lists the 4 REST-backed tools", async () => {
    const { fn, calls } = mockFetch(200, {});
    const client = await setup({ getApiKey: () => undefined, fetch: fn });
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual([
      "lookup_property_by_address",
      "lookup_property_by_zpid",
      "get_zestimate",
      "search_listings",
    ]);
    expect(calls).toHaveLength(0);
  });

  it("reports the package version as the server version", async () => {
    const client = await setup({ getApiKey: () => undefined });
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(VERSION).toBe(pkg.version);
    expect(client.getServerVersion()).toMatchObject({ name: "zillapi", version: pkg.version });
  });
});

describe("tools/call without a key", () => {
  it.each([undefined, "", "   "])("returns a clear error naming ZILLAPI_API_KEY (key=%j)", async (key) => {
    const { fn, calls } = mockFetch(200, {});
    const client = await setup({ getApiKey: () => key, fetch: fn });
    const result = await client.callTool({ name: "lookup_property_by_zpid", arguments: { zpid: "123" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("ZILLAPI_API_KEY is not set");
    expect(textOf(result)).toContain("https://zillapi.com/app/keys/");
    expect(calls).toHaveLength(0);
  });
});

describe("REST mapping", () => {
  it("lookup_property_by_address calls GET /v1/properties/by-address", async () => {
    const body = { data: { zpid: "123", price: 500000 }, request_id: "req_1" };
    const { fn, calls } = mockFetch(200, body);
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({
      name: "lookup_property_by_address",
      arguments: { address: "1 Main St, Springfield, IL 62701" },
    });
    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual(body);
    expect(calls).toHaveLength(1);
    expect(calls[0].url.origin).toBe("https://api.zillapi.com");
    expect(calls[0].url.pathname).toBe("/v1/properties/by-address");
    expect(calls[0].url.searchParams.get("address")).toBe("1 Main St, Springfield, IL 62701");
    expect(calls[0].init.method).toBe("GET");
  });

  it("lookup_property_by_zpid calls GET /v1/properties/{zpid}", async () => {
    const { fn, calls } = mockFetch(200, { data: { zpid: "123" }, cached: false, request_id: "r" });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    await client.callTool({ name: "lookup_property_by_zpid", arguments: { zpid: "123" } });
    expect(calls[0].url.pathname).toBe("/v1/properties/123");
    expect([...calls[0].url.searchParams.keys()]).toEqual([]);
  });

  it("get_zestimate calls GET /v1/properties/{zpid}/zestimate", async () => {
    const { fn, calls } = mockFetch(200, { data: { zestimate: 1 }, request_id: "r" });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    await client.callTool({ name: "get_zestimate", arguments: { zpid: "456" } });
    expect(calls[0].url.pathname).toBe("/v1/properties/456/zestimate");
  });

  it.each(["lookup_property_by_zpid", "get_zestimate"])("%s accepts a zpid sent as a JSON number", async (name) => {
    const { fn, calls } = mockFetch(200, { data: {}, request_id: "r" });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name, arguments: { zpid: 2064142765 } });
    expect(result.isError).toBeFalsy();
    expect(calls[0].url.pathname).toMatch(/^\/v1\/properties\/2064142765(\/zestimate)?$/);
  });

  it("search_listings calls GET /v1/listings with only the given filters", async () => {
    const { fn, calls } = mockFetch(200, { data: [], request_id: "r" });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    await client.callTool({
      name: "search_listings",
      arguments: { bbox: "-83.0,34.7,-82.0,35.0", status: "sold", beds_min: 3, max_items: 5 },
    });
    expect(calls[0].url.pathname).toBe("/v1/listings");
    expect(Object.fromEntries(calls[0].url.searchParams)).toEqual({
      bbox: "-83.0,34.7,-82.0,35.0",
      status: "sold",
      beds_min: "3",
      max_items: "5",
    });
  });
});

describe("API key handling", () => {
  it("sends the key only in the Authorization header", async () => {
    const { fn, calls } = mockFetch(200, { data: {}, request_id: "r" });
    const client = await setup({ getApiKey: () => ` ${TEST_KEY} `, fetch: fn });
    await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
    const headers = new Headers(calls[0].init.headers);
    expect(headers.get("authorization")).toBe(`Bearer ${TEST_KEY}`);
    expect(calls[0].url.toString()).not.toContain(TEST_KEY);
    expect(headers.get("user-agent")).toMatch(/^zillapi-mcp\//);
  });

  it("never echoes the key in results or logs", async () => {
    const logs: string[] = [];
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation((...a: unknown[]) => void logs.push(a.join(" "))),
    );
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation((chunk: unknown) => {
      logs.push(String(chunk));
      return true;
    });
    try {
      const { fn } = mockFetch(401, { error: { code: "invalid_api_key", message: "Invalid API key", request_id: "r" } });
      const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
      const result = await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
      expect(textOf(result)).not.toContain(TEST_KEY);
      expect(logs.join("\n")).not.toContain(TEST_KEY);
    } finally {
      spies.forEach((s) => s.mockRestore());
      stderr.mockRestore();
    }
  });
});

describe("errors", () => {
  it("passes REST errors through with code, message and request_id", async () => {
    const { fn } = mockFetch(404, {
      error: { code: "property_not_found", message: "No property matched", request_id: "req_404" },
    });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name: "lookup_property_by_address", arguments: { address: "nowhere" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toBe("ZillAPI error 404 property_not_found: No property matched (request_id req_404)");
  });

  it("points a 401 at ZILLAPI_API_KEY", async () => {
    const { fn } = mockFetch(401, { error: { code: "invalid_api_key", message: "Invalid API key" } });
    const client = await setup({ getApiKey: () => "glama-inspection", fetch: fn });
    const result = await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("invalid_api_key");
    expect(textOf(result)).toContain("ZILLAPI_API_KEY");
  });

  it("points a 402 at the pricing page without quoting prices", async () => {
    const { fn } = mockFetch(402, { error: { code: "insufficient_credits", message: "Out of credits" } });
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
    expect(textOf(result)).toContain("https://zillapi.com/pricing/");
    expect(textOf(result)).not.toMatch(/\$\d/);
  });

  it("handles a non-JSON error body", async () => {
    const { fn } = mockFetch(502, "<html>bad gateway</html>");
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toBe("ZillAPI error 502 http_error: HTTP 502");
  });

  it("reports a network failure without throwing", async () => {
    const fn = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name: "get_zestimate", arguments: { zpid: "1" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("failed");
  });

  it.each([
    ["lookup_property_by_address", {}, '"address" is required'],
    ["lookup_property_by_zpid", { zpid: "../me" }, "numeric Zillow property id"],
    ["get_zestimate", { zpid: 1.5 }, '"zpid" is required'],
    ["get_zestimate", { zpid: -7 }, '"zpid" is required'],
    ["search_listings", { bbox: "1,2,3,4", status: "pending" }, '"status" must be one of'],
    ["search_listings", { bbox: "1,2,3,4", status: "sold", beds_min: 2.5 }, '"beds_min" must be an integer'],
  ])("rejects bad input for %s before any REST call", async (name, args, message) => {
    const { fn, calls } = mockFetch(200, {});
    const client = await setup({ getApiKey: () => TEST_KEY, fetch: fn });
    const result = await client.callTool({ name, arguments: args });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain(message);
    expect(calls).toHaveLength(0);
  });

  it("rejects an unknown tool", async () => {
    const client = await setup({ getApiKey: () => TEST_KEY });
    await expect(client.callTool({ name: "start_bulk_export", arguments: {} })).rejects.toThrow(/Unknown tool/);
  });
});
