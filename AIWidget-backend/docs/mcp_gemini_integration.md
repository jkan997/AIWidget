# Guide: Connecting LocationService to Gemini via MCP (Model Context Protocol)

This guide details how to bridge the local place-finding service in [LocationsService.js](file:///Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-aiwidget/backend/LocationsService.js) into a **Google Gemini** chat session using the **Model Context Protocol (MCP)**.

With this setup, the Gemini model can dynamically call the `getPlacesServlet` service to query the 3rd-party `https://travegeo.com/search` API and retrieve tourist locations, cities, landmarks, unesco sites, etc., to include in its conversation responses.

---

## Architecture Diagram

```mermaid
graph TD
    Client[Browser / Map Sandbox] <-->|HTTPS| Express[Express App backend/app.js]
    Express <-->|Gemini SDK| Gemini[Google Gemini API]
    Express <-->|MCP Protocol / stdio| MCPServer[MCP Server backend/mcp-server.js]
    MCPServer <-->|getPlacesServlet| LocService[LocationService backend/LocationsService.js]
    LocService <-->|HTTPS GET /search| Travegeo[travegeo.com Search API]
```

---

## 1. Exposing LocationService as an MCP Tool

Create a file named `backend/mcp-server.js` to act as the MCP Server. This server defines the `find_interesting_places` tool schema, accepts input parameters, invokes `LocationService.getPlacesServlet()`, and returns JSON response payloads to the model client.

```javascript
// backend/mcp-server.js
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const LocationService = require("./LocationsService");

// Initialize the LocationService
const ls = LocationService();

const server = new Server(
  { name: "travel-locations-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// List of allowed category filters supported by travegeo.com API
const ALLOWED_CATEGORIES = [
  "CITY", "NATURE", "MAJOR", "POI", "PEAK", "THEMEPARK", "CASTLE", 
  "MUSEUM", "ZOO", "UNESCO", "HERITAGERAILWAY", "SKIAREA", "BEACH", 
  "AIRPORT", "RAILSTATION"
];

// 1. Register the tool schema definition
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "find_interesting_places",
        description: "Retrieves interesting tourist places, cities, airports, museums, castles, peaks, unesco sites or hotels near a given latitude/longitude location.",
        inputSchema: {
          type: "object",
          properties: {
            lat: { 
              type: "number", 
              description: "Latitude coordinate of the location." 
            },
            lng: { 
              type: "number", 
              description: "Longitude coordinate of the location." 
            },
            maxDistance: { 
              type: "number", 
              description: "Search radius in meters around the coordinate point (e.g. 10000)." 
            },
            category: { 
              type: "string", 
              description: "Optional category filter. Allowed: CITY, NATURE, MAJOR, POI, PEAK, THEMEPARK, CASTLE, MUSEUM, ZOO, UNESCO, HERITAGERAILWAY, SKIAREA, BEACH, AIRPORT, RAILSTATION"
            }
          },
          required: ["lat", "lng"]
        }
      }
    ]
  };
});

// 2. Handle tool invocation calls from the model
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "find_interesting_places") {
    const { lat, lng, maxDistance = 15000, category } = request.params.arguments;

    try {
      // Map category string to the service's array format
      let categories = [];
      if (category) {
        const upperCategory = category.toUpperCase();
        if (ALLOWED_CATEGORIES.includes(upperCategory)) {
          categories.push(upperCategory);
        }
      }

      console.error(`[MCP Server] Querying places near: [${lat}, ${lng}], radius: ${maxDistance}m, categories:`, categories);

      // Execute search query
      const places = await ls.getPlacesServlet({
        lat: lat,
        lng: lng,
        maxDistMeters: maxDistance,
        categories: categories,
        limit: 10
      });

      return {
        content: [{ type: "text", text: JSON.stringify(places) }]
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Failed to fetch places: ${error.message}` }]
      };
    }
  }

  throw new Error(`Tool ${request.params.name} not found`);
});

// Start listening via Stdio transport
const transport = new StdioServerTransport();
server.connect(transport).then(() => {
  console.error("[MCP Server] Listening on stdio.");
});
```

---

## 2. Bridging the MCP Client to the Gemini Connection

Within your main application route binder ([backend/AIWNServer.js](file:///Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-aiwidget/backend/AIWNServer.js)), you initiate an MCP client process that launches `backend/mcp-server.js`, fetches the tool definitions, maps them to Gemini-compatible tool objects, and injects them into the chat initialization.

```javascript
// backend/AIWNServer.js (Conceptual Implementation)
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const path = require("path");

module.exports = async function (app, pool) {
  
  // 1. Start the MCP client and launch the server subprocess
  const mcpClient = new Client(
    { name: "gemini-mcp-client", version: "1.0.0" },
    { capabilities: {} }
  );

  const transport = new StdioClientTransport({
    command: "node",
    args: [path.join(__dirname, "mcp-server.js")]
  });

  try {
    await mcpClient.connect(transport);
    console.log("[MCP Bridge] Connected to local MCP server subprocess.");
  } catch (error) {
    console.error("[MCP Bridge] Failed to connect to MCP server:", error);
  }

  // 2. Fetch MCP tools and map schemas to Gemini's format
  async function fetchModelTools() {
    try {
      const response = await mcpClient.listTools();
      const functionDeclarations = response.tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema
      }));
      return [{ functionDeclarations }];
    } catch (err) {
      console.error("[MCP Bridge] Error reading MCP tools:", err);
      return [];
    }
  }

  // 3. Initialize Gemini model configuration with MCP tools
  const geminiApiKey = process.env.GEMINI_API_KEY;
  let model = null;
  if (geminiApiKey) {
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const mcpTools = await fetchModelTools();
    
    model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      tools: mcpTools,
      systemInstruction: `You are a helpful travel assistant.
      - If the user asks about travel options or sightseeing near coordinates, use the 'find_interesting_places' tool.
      - For every place you present, format its output like: {Name, Description, Latitude, Longitude} so the map widget can render pins.`
    });
  }

  // 4. Handle chat requests and process tool calls
  app.get('/aiwn', async (req, res) => {
    const userMessage = req.query.message || '';
    
    if (!model) {
      return res.status(500).json({ error: "Gemini SDK is not configured." });
    }

    try {
      let chatSession = model.startChat();
      let result = await chatSession.sendMessage(userMessage);
      let response = await result.response;

      // Handle function calling requests returned by Gemini
      const functionCalls = response.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        console.log(`[Gemini] Requested tool: ${call.name} with arguments:`, call.args);

        // Forward the tool call request to the MCP server
        const mcpResult = await mcpClient.callTool({
          name: call.name,
          arguments: call.args
        });

        // Retrieve tool output
        const toolText = mcpResult.content[0].text;

        // Reply back to Gemini with the function results to complete the prompt loop
        result = await chatSession.sendMessage([
          {
            functionResponse: {
              name: call.name,
              response: { content: toolText }
            }
          }
        ]);
        
        response = await result.response;
      }

      res.json({ reply: response.text() });
    } catch (err) {
      console.error("[AIWN] Error running chat request loop:", err);
      res.status(500).json({ error: err.message });
    }
  });
};
```

---

## 3. Configuration & Parameter Mapping

The integration maps the LLM tool arguments to the local search service interface:

| MCP / LLM Input Argument | LocationService Parameter | Description / Mapping Logic |
| :--- | :--- | :--- |
| `lat` (Number) | `lat` | Passed directly. |
| `lng` (Number) | `lng` | Passed directly. |
| `maxDistance` (Number) | `maxDistMeters` | Search radius in meters (e.g. `10000` for 10km). |
| `category` (String) | `categories` (Array) | Converted to upper-case and wrapped in a single-element array (e.g. `["CITY"]`). |
