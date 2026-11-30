import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TOOLS } from "../src/tools.js";

// hosted-tools.json is the hosted server's tools/list (https://api.zillapi.com/mcp).
const hosted = JSON.parse(readFileSync(new URL("./hosted-tools.json", import.meta.url), "utf8")) as Array<{
  name: string;
}>;

describe("tool definitions", () => {
  it("match the hosted server 1:1 for every tool this server exposes", () => {
    for (const tool of TOOLS) {
      expect(tool).toEqual(hosted.find((h) => h.name === tool.name));
    }
  });

  it("leave out only the bulk-export tools, which have no public REST endpoint", () => {
    const missing = hosted.map((h) => h.name).filter((n) => !TOOLS.some((t) => t.name === n));
    expect(missing).toEqual(["start_bulk_export", "get_bulk_export_status", "get_bulk_export_download"]);
  });
});
