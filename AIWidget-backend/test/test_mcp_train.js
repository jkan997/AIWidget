const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const path = require("path");

async function main() {
  const client = new Client(
    { name: "test-mcp-client", version: "1.0.0" },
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
  toolsRes.tools.forEach(t => console.log(` - ${t.name}: ${t.description.substring(0, 60)}...`));

  console.log("\nCalling get_closest_station...");
  const closestRes = await client.callTool({
    name: "get_closest_station",
    arguments: { lat: 54.5189, lng: 18.5305 }
  });
  console.log("Closest station result:", closestRes.content[0].text);

  console.log("\nCalling get_direct_destinations...");
  const directRes = await client.callTool({
    name: "get_direct_destinations",
    arguments: { station: "Gdynia Główna" }
  });
  const directData = JSON.parse(directRes.content[0].text);
  console.log("Direct destinations count:", directData.direct_destinations ? directData.direct_destinations.length : 0);

  console.log("\nCalling get_train_connection...");
  const connRes = await client.callTool({
    name: "get_train_connection",
    arguments: {
      from: { lat: 54.5189, lng: 18.5305 },
      to: { lat: 54.3520, lng: 18.6466 }
    }
  });
  const connData = JSON.parse(connRes.content[0].text);
  console.log("Connection Polregio ID:", connData['polregio-search-id']);
  console.log("Routes count:", connData.routes ? connData.routes.length : 0);

  await client.close();
  console.log("\nMCP test completed successfully!");
}

main().catch(err => {
  console.error("MCP test failed:", err);
  process.exit(1);
});
