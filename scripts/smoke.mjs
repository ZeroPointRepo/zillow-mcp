#!/usr/bin/env node
// Stdio smoke test: starts the server as a child process, runs tools/list,
// then calls one tool. No credits are used: by default the call runs with no
// API key and must come back with the ZILLAPI_API_KEY error.
//
//   node scripts/smoke.mjs                              # node dist/index.js
//   node scripts/smoke.mjs docker run -i --rm IMAGE     # any stdio command
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const [command, ...args] = process.argv.length > 2 ? process.argv.slice(2) : ["node", "dist/index.js"];
const env = { ...process.env };
const listOnly = Boolean(env.ZILLAPI_API_KEY);
if (!listOnly) delete env.ZILLAPI_API_KEY;

const client = new Client({ name: "smoke", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command, args, env, stderr: "inherit" }));
console.log("server:", JSON.stringify(client.getServerVersion()));
const { tools } = await client.listTools();
console.log(`tools/list: ${tools.length} tools: ${tools.map((t) => t.name).join(", ")}`);
if (!listOnly) {
  const result = await client.callTool({ name: "lookup_property_by_zpid", arguments: { zpid: "1" } });
  console.log(`tools/call without a key: isError=${result.isError} text=${JSON.stringify(result.content[0].text)}`);
}
await client.close();
