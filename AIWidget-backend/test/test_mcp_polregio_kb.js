const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const path = require("path");

async function main() {
  const client = new Client(
    { name: "test-mcp-kb-client", version: "1.0.0" },
    { capabilities: {} }
  );

  const transport = new StdioClientTransport({
    command: "node",
    args: [path.join(__dirname, "mcp-server.js")]
  });

  console.log("Connecting to MCP server...");
  await client.connect(transport);
  console.log("Connected!");

  console.log("\nListing tools...");
  const toolsRes = await client.listTools();
  console.log(`Registered ${toolsRes.tools.length} tools:`);
  toolsRes.tools.forEach(t => console.log(` - ${t.name}: ${t.description.substring(0, 70)}...`));

  const hasTool = toolsRes.tools.some(t => t.name === "search_polregio_kb");
  if (!hasTool) {
    throw new Error("search_polregio_kb tool was not found in registered tools!");
  }

  console.log("\n1. Testing search_polregio_kb with query 'przewóz roweru w pociągu':");
  const bikeRes = await client.callTool({
    name: "search_polregio_kb",
    arguments: { query: "przewóz roweru w pociągu", limit: 2 }
  });
  const bikeData = JSON.parse(bikeRes.content[0].text);
  console.log(`Received ${bikeData.length} results:`);
  bikeData.forEach((r, idx) => {
    console.log(`\nResult #${idx + 1} [${r.document}] Similarity: ${r.similarity}`);
    console.log(r.content.substring(0, 160) + "...");
  });

  console.log("\n2. Testing search_polregio_kb with regional query 'Wielkopolska':");
  const regionRes = await client.callTool({
    name: "search_polregio_kb",
    arguments: { query: "zasady przewozu rowerów", region: "Wielkopolska", limit: 2 }
  });
  const regionData = JSON.parse(regionRes.content[0].text);
  console.log(`Received ${regionData.length} regional results:`);
  regionData.forEach((r, idx) => {
    console.log(`\nRegional Result #${idx + 1} [${r.document}] Similarity: ${r.similarity}`);
    console.log(r.content.substring(0, 160) + "...");
  });

  await client.close();
  console.log("\nAll MCP Polregio KB tests passed successfully!");
}

main().catch(err => {
  console.error("MCP test failed:", err);
  process.exit(1);
});
