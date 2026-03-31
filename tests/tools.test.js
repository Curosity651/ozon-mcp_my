import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getToolDefinitions, routeTool } from "../src/tools.js";
import { OzonClient } from "../src/ozon-client.js";

describe("Tool definitions", () => {
  const tools = getToolDefinitions();

  it("has exactly 12 tools", () => {
    expect(tools).toHaveLength(12);
  });

  it("all tools have name, description, and inputSchema", () => {
    for (const t of tools) {
      expect(t.name).toBeTruthy();
      expect(t.description).toBeTruthy();
      expect(t.inputSchema).toBeDefined();
    }
  });

  const expectedNames = [
    "list_products", "get_product", "create_product", "update_stocks",
    "update_prices", "get_categories", "get_orders", "get_order",
    "get_analytics", "get_finance_report", "list_returns", "get_fbo_shipments",
  ];

  it("contains all expected tool names", () => {
    const names = tools.map((t) => t.name);
    for (const n of expectedNames) {
      expect(names).toContain(n);
    }
  });
});

describe("Endpoint routing", () => {
  const cases = [
    { tool: "list_products", expected: "/v3/product/list" },
    { tool: "get_product", expected: "/v3/product/info/list" },
    { tool: "create_product", expected: "/v3/product/import", args: { items: [] } },
    { tool: "update_stocks", expected: "/v1/product/import/stocks", args: { stocks: [] } },
    { tool: "update_prices", expected: "/v1/product/import/prices", args: { prices: [] } },
    { tool: "get_categories", expected: "/v2/category/tree" },
    { tool: "get_orders", expected: "/v3/posting/fbs/list" },
    { tool: "get_order", expected: "/v3/posting/fbs/get", args: { posting_number: "123" } },
    { tool: "get_analytics", expected: "/v1/analytics/data", args: { date_from: "2025-01-01", date_to: "2025-01-31", metrics: ["revenue"], dimension: ["day"] } },
    { tool: "get_finance_report", expected: "/v3/finance/transaction/list", args: { filter: { date: { from: "2025-01-01", to: "2025-01-31" } } } },
    { tool: "list_returns", expected: "/v3/returns/company/fbs" },
    { tool: "get_fbo_shipments", expected: "/v2/posting/fbo/list" },
  ];

  for (const { tool, expected, args } of cases) {
    it(tool + " -> " + expected, () => {
      const { path } = routeTool(tool, args || {});
      expect(path).toBe(expected);
    });
  }

  it("list_products does NOT use /v2/", () => {
    expect(routeTool("list_products", {}).path).not.toContain("/v2/");
  });

  it("get_product does NOT use /v2/", () => {
    expect(routeTool("get_product", {}).path).not.toContain("/v2/");
  });

  it("create_product does NOT use /v2/", () => {
    expect(routeTool("create_product", { items: [] }).path).not.toContain("/v2/");
  });

  it("get_orders does NOT use /v2/", () => {
    expect(routeTool("get_orders", {}).path).not.toContain("/v2/");
  });

  it("get_order does NOT use /v2/", () => {
    expect(routeTool("get_order", { posting_number: "x" }).path).not.toContain("/v2/");
  });
});

describe("OzonClient validation", () => {
  it("throws if clientId is missing", () => {
    expect(() => new OzonClient({ clientId: "", apiKey: "key" })).toThrow("OZON_CLIENT_ID");
  });

  it("throws if apiKey is missing", () => {
    expect(() => new OzonClient({ clientId: "id", apiKey: "" })).toThrow("OZON_API_KEY");
  });
});

describe("Mock API calls for all 12 tools", () => {
  let fetchSpy;
  let client;

  afterEach(() => { vi.restoreAllMocks(); });

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ result: "ok" }),
      text: async () => "",
    });
    client = new OzonClient({ clientId: "test-id", apiKey: "test-key" });
  });

  const toolCalls = [
    { name: "list_products", args: {} },
    { name: "get_product", args: {} },
    { name: "create_product", args: { items: [{ name: "Test" }] } },
    { name: "update_stocks", args: { stocks: [{ stock: 10 }] } },
    { name: "update_prices", args: { prices: [{ price: "100" }] } },
    { name: "get_categories", args: {} },
    { name: "get_orders", args: {} },
    { name: "get_order", args: { posting_number: "12345" } },
    { name: "get_analytics", args: { date_from: "2025-01-01", date_to: "2025-01-31", metrics: ["revenue"], dimension: ["day"] } },
    { name: "get_finance_report", args: { filter: { date: { from: "2025-01-01", to: "2025-01-31" } } } },
    { name: "list_returns", args: {} },
    { name: "get_fbo_shipments", args: {} },
  ];

  for (const { name, args } of toolCalls) {
    it(name + ": sends POST with correct headers", async () => {
      const { path, body } = routeTool(name, args);
      await client.post(path, body);

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const [url, opts] = fetchSpy.mock.calls[0];

      expect(opts.method).toBe("POST");
      expect(url).toContain(path);
      expect(opts.headers["Client-Id"]).toBe("test-id");
      expect(opts.headers["Api-Key"]).toBe("test-key");
      expect(opts.headers["Content-Type"]).toBe("application/json");
      expect(JSON.parse(opts.body)).toEqual(body);
    });
  }
});
