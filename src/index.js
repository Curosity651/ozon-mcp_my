#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { OzonClient } from "./ozon-client.js";
import { getToolDefinitions, routeTool } from "./tools.js";

const CLIENT_ID = process.env.OZON_CLIENT_ID;
const API_KEY = process.env.OZON_API_KEY;

function createServer() {
  const server = new McpServer({ name: "ozon-mcp", version: "0.2.0" });
  const client = new OzonClient({ clientId: CLIENT_ID, apiKey: API_KEY });
  const tools = getToolDefinitions();

  for (const tool of tools) {
    server.tool(tool.name, tool.description, tool.inputSchema, async (args) => {
      try {
        const { path, body } = routeTool(tool.name, args);
        const result = await client.post(path, body);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err) {
        return { content: [{ type: "text", text: "Error: " + err.message }], isError: true };
      }
    });
  }
  return server;
}

async function main() {
  const args = process.argv.slice(2);
  const httpFlag = args.includes("--http");
  const server = createServer();

  if (httpFlag) {
    const portArg = args[args.indexOf("--http") + 1];
    const port = portArg && !portArg.startsWith("-") ? Number(portArg) : 3000;
    const { default: express } = await import("express");
    const { StreamableHTTPServerTransport } = await import("@modelcontextprotocol/sdk/server/streamableHttp.js");

    const app = express();
    app.use(express.json());

    app.post("/mcp", async (req, res) => {
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => transport.close());
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    });

    app.get("/health", (_req, res) => res.json({ status: "ok" }));
    app.listen(port, () => { console.error("ozon-mcp HTTP listening on :" + port); });
  } else {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("ozon-mcp running on stdio");
  }
}

main().catch((err) => { console.error("Fatal:", err); process.exit(1); });
