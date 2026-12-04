const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const LocationService = require("./LocationsService");
const { TrainService } = require("./TrainService");
const PolregioKbService = require("./PolregioKbService");

// Initialize services
const ls = LocationService();
const trainService = new TrainService();
const polregioKbService = new PolregioKbService();

const server = new Server(
  { name: "travel-locations-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// List of allowed category filters supported by the travegeo.com API
const ALLOWED_CATEGORIES = [
  "CITY", "NATURE", "MAJOR", "POI", "PEAK", "THEMEPARK", "CASTLE", 
  "MUSEUM", "ZOO", "UNESCO", "HERITAGERAILWAY", "SKIAREA", "BEACH", 
  "AIRPORT", "RAILSTATION"
];

/**
 * Extracts { lat, lng } from various possible parameter shapes or aliases
 * (handles Gemini reserved-keyword variations like from1_, from_, origin, etc.)
 */
function extractCoordinates(obj) {
  if (!obj) return null;
  if (typeof obj === 'object') {
    const lat = obj.lat !== undefined ? Number(obj.lat) : (obj.latitude !== undefined ? Number(obj.latitude) : NaN);
    const lng = obj.lng !== undefined ? Number(obj.lng) : (obj.longitude !== undefined ? Number(obj.longitude) : (obj.lon !== undefined ? Number(obj.lon) : NaN));
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }
  return null;
}

// 1. Register tool schema definitions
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
      },
      {
        name: "get_polregio_stations",
        description: "Zwraca stacje kolejowe Polregio z ich współrzędnymi geograficznymi (lat, lng) oraz identyfikatorami. Możesz opcjonalnie podać filtr 'query' (np. 'Gdynia', 'Kraków'), aby wyszukać stację po nazwie.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Opcjonalna nazwa lub fragment nazwy stacji (np. 'Gdynia', 'Kraków'), aby wyszukać konkretną stację."
            },
            limit: {
              type: "number",
              description: "Maksymalna liczba zwracanych stacji (domyślnie 50)."
            }
          }
        }
      },
      {
        name: "get_closest_station",
        description: "Zwraca najbliższą stację kolejową Polregio dla podanych współrzędnych geograficznych (lat, lng).",
        inputSchema: {
          type: "object",
          properties: {
            lat: {
              type: "number",
              description: "Szerokość geograficzna (latitude / lat)."
            },
            lng: {
              type: "number",
              description: "Długość geograficzna (longitude / lng)."
            }
          },
          required: ["lat", "lng"]
        }
      },
      {
        name: "get_direct_destinations",
        description: "Zwraca listę stacji docelowych, do których można dojechać bez przesiadki z danej stacji Polregio.",
        inputSchema: {
          type: "object",
          properties: {
            station: {
              type: "string",
              description: "Dokładna nazwa stacji początkowej, np. 'Gdynia Główna', 'Kraków Główny', 'Poznań Główny'."
            }
          },
          required: ["station"]
        }
      },
      {
        name: "get_train_connection",
        description: "Planuje podróż pociągiem między dwoma punktami geograficznymi, wykorzystując współrzędne GPS (from, to) oraz opcjonalną datę i godzinę (dateTime w ISO 8601). Użyj get_closest_station lub get_polregio_stations, aby uzyskać dokładne współrzędne stacji kolejowych. Serwis sam dobiera stacje i optymalizuje połączenia.",
        inputSchema: {
          type: "object",
          properties: {
            from: {
              type: "object",
              description: "Punkt początkowy podróży.",
              properties: {
                lat: { type: "number", description: "Szerokość geograficzna miejsca startu." },
                lng: { type: "number", description: "Długość geograficzna miejsca startu." }
              },
              required: ["lat", "lng"]
            },
            to: {
              type: "object",
              description: "Punkt docelowy podróży.",
              properties: {
                lat: { type: "number", description: "Szerokość geograficzna miejsca celu." },
                lng: { type: "number", description: "Długość geograficzna miejsca celu." }
              },
              required: ["lat", "lng"]
            },
            dateTime: {
              type: "string",
              description: "Opcjonalna data i godzina planowanego wyjazdu w formacie ISO 8601 (np. '2026-10-28T10:00:00Z')."
            }
          },
          required: ["from", "to"]
        }
      },
      {
        name: "get_current_time",
        description: "Zwraca aktualną datę i godzinę (ISO 8601 oraz Europe/Warsaw). Używaj, gdy użytkownik pyta o relatywny czas (np. 'jutro rano', 'za 2 godziny', 'dzisiaj').",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "search_polregio_kb",
        description: "Przeszukuje oficjalną bazę wiedzy POLREGIO (regulaminy przewozu RPR, taryfy opłat TPR, ulgi ustawowe i handlowe, bilety, przewóz rowerów i zwierząt, reklamacje, odszkodowania za opóźnienia, regulaminy regionalne jak Wielkopolska, Wspólny Bilet, regulaminy mPOLREGIO i Jakdojade) za pomocą wyszukiwania semantycznego.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Pytanie pasażera lub fraza kluczowa (np. 'warunki przewozu roweru w pociągu', 'odszkodowanie za opóźnienie pociągu powyżej 60 minut', 'ile zniżki ma student i jaka legitymacja')."
            },
            region: {
              type: "string",
              description: "Opcjonalny filtr regionalny lub zakresu (np. 'Wielkopolska', 'krajowy', 'mPOLREGIO', 'Jakdojade')."
            },
            limit: {
              type: "number",
              description: "Liczba najbardziej trafnych sekcji prawnych do pobrania (domyślnie 4, zakres 1-8)."
            }
          },
          required: ["query"]
        }
      }
    ]
  };
});

// 2. Handle tool invocation calls from the model
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name;
  const args = request.params.arguments || {};

  try {
    if (toolName === "find_interesting_places") {
      const { lat, lng, maxDistance = 15000, category } = args;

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
    }

    if (toolName === "get_polregio_stations") {
      console.error(`[MCP Server] Fetching Polregio stations with query: "${args.query || ''}", limit: ${args.limit || 50}.`);
      const stations = trainService.getStations(args.query, args.limit);
      return {
        content: [{ type: "text", text: JSON.stringify(stations) }]
      };
    }

    if (toolName === "get_closest_station") {
      const lat = Number(args.lat);
      const lng = Number(args.lng);
      console.error(`[MCP Server] Finding closest station to [${lat}, ${lng}].`);
      const station = trainService.getClosestStation(lat, lng);
      return {
        content: [{ type: "text", text: JSON.stringify(station) }]
      };
    }

    if (toolName === "get_direct_destinations") {
      const station = args.station;
      console.error(`[MCP Server] Finding direct destinations from "${station}".`);
      const result = await trainService.getDirectDestinations(station);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }]
      };
    }

    if (toolName === "get_train_connection") {
      // Find 'from' coordinates across possible Gemini argument variations (e.g. from, from1_, from_, origin, start)
      let fromCoords =
        extractCoordinates(args.from) ||
        extractCoordinates(args.from1_) ||
        extractCoordinates(args.from_) ||
        extractCoordinates(args.origin) ||
        extractCoordinates(args.start) ||
        extractCoordinates(args.source);

      if (!fromCoords) {
        for (const key of Object.keys(args)) {
          if (/^from/i.test(key) || /^start/i.test(key) || /^origin/i.test(key)) {
            fromCoords = extractCoordinates(args[key]);
            if (fromCoords) break;
          }
        }
      }

      if (!fromCoords) {
        const flatLat = args.fromLat ?? args.from_lat ?? args.originLat ?? args.startLat ?? args.lat1;
        const flatLng = args.fromLng ?? args.from_lng ?? args.originLng ?? args.startLng ?? args.lng1;
        if (flatLat !== undefined && flatLng !== undefined) {
          fromCoords = extractCoordinates({ lat: flatLat, lng: flatLng });
        }
      }

      // Find 'to' coordinates across possible Gemini argument variations (e.g. to, to1_, to_, destination, dest, end)
      let toCoords =
        extractCoordinates(args.to) ||
        extractCoordinates(args.to1_) ||
        extractCoordinates(args.to_) ||
        extractCoordinates(args.destination) ||
        extractCoordinates(args.dest) ||
        extractCoordinates(args.end) ||
        extractCoordinates(args.target);

      if (!toCoords) {
        for (const key of Object.keys(args)) {
          if (/^to/i.test(key) || /^dest/i.test(key) || /^target/i.test(key) || /^end/i.test(key)) {
            toCoords = extractCoordinates(args[key]);
            if (toCoords) break;
          }
        }
      }

      if (!toCoords) {
        const flatLat = args.toLat ?? args.to_lat ?? args.destinationLat ?? args.destLat ?? args.endLat ?? args.lat2;
        const flatLng = args.toLng ?? args.to_lng ?? args.destinationLng ?? args.destLng ?? args.endLng ?? args.lng2;
        if (flatLat !== undefined && flatLng !== undefined) {
          toCoords = extractCoordinates({ lat: flatLat, lng: flatLng });
        }
      }

      if (!fromCoords || !toCoords) {
        throw new Error(
          `Could not resolve from/to coordinates from arguments: ${JSON.stringify(args)}. Expected from: {lat, lng} and to: {lat, lng}.`
        );
      }

      const dateTime = args.dateTime || args.datetime || args.date;
      console.error(`[MCP Server] Finding train connection: from [${fromCoords.lat}, ${fromCoords.lng}] to [${toCoords.lat}, ${toCoords.lng}], dateTime: ${dateTime}`);
      const connection = await trainService.getTrainConnection(fromCoords.lat, fromCoords.lng, toCoords.lat, toCoords.lng, dateTime);
      return {
        content: [{ type: "text", text: JSON.stringify(connection) }]
      };
    }

    if (toolName === "get_current_time" || toolName === "now") {
      const now = new Date();
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            iso: now.toISOString(),
            warsawTime: now.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" }),
            timeZone: "Europe/Warsaw"
          })
        }]
      };
    }

    if (toolName === "search_polregio_kb") {
      const query = args.query || args.question || args.prompt;
      if (!query) {
        throw new Error("Missing 'query' parameter for search_polregio_kb.");
      }
      const limit = Number(args.limit) || 4;
      const region = args.region || null;

      console.error(`[MCP Server] Executing search_polregio_kb: "${query}", region: "${region || 'all'}", limit: ${limit}`);
      const results = await polregioKbService.search(query, { limit, region });
      return {
        content: [{ type: "text", text: JSON.stringify(results) }]
      };
    }

    throw new Error(`Tool ${toolName} not found`);
  } catch (error) {
    console.error(`[MCP Server] Error executing tool ${toolName}:`, error);
    return {
      isError: true,
      content: [{ type: "text", text: `Failed to execute ${toolName}: ${error.message}` }]
    };
  }
});

// Start listening via Stdio transport
const transport = new StdioServerTransport();
server.connect(transport).then(() => {
  console.error("[MCP Server] Listening on stdio.");
}).catch((err) => {
  console.error("[MCP Server] Connection failed:", err);
});
