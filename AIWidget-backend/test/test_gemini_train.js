require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const path = require("path");

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is missing from environment");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function runTest(userMessage) {
  const mcpClient = new Client(
    { name: "test-gemini-train-client", version: "1.0.0" },
    { capabilities: {} }
  );

  const transport = new StdioClientTransport({
    command: "node",
    args: [path.join(__dirname, "mcp-server.js")]
  });

  try {
    await mcpClient.connect(transport);
    const toolsResponse = await mcpClient.listTools();
    const functionDeclarations = toolsResponse.tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema
    }));

    const systemInstructionsPl = `Jesteś pomocnym asystentem podróży dla ShareMapTraveller. Specjalizujesz się WYŁĄCZNIE w podróżach, turystyce, geografii, destynacjach turystycznych, hotelach, planach podróży, transporcie, zwiedzaniu oraz pytaniach dotyczących zabytków i charakterystycznych obiektów.

Ścisłe reguły bezpieczeństwa (Guardrails):
1. Musisz odpowiadać WYŁĄCZNIE na pytania bezpośrednio związane z podróżami, geografią, lokalizacjami, turystyką, hotelami, zwiedzaniem, zabytkami, transportem lub planowaniem wyjazdów.
2. Twoje odpowiedzi powinny być zwięzłe, uporządkowane i rzeczowe.
3. Dla każdego opisywanego miejsca lub stacji wygeneruj blok metadanych na końcu linii: {name, description, lat, lng, id}.

Planowanie podróży kolejowych i Polregio:
4. Jesteś także asystentem wyszukiwania połączeń kolejowych (szczególnie połączeń regionalnych Polregio w Polsce).
- Jeśli użytkownik pyta o stacje kolejowe, połączenia lub plan podróży pociągiem:
  a. Użyj narzędzia 'get_closest_station', aby znaleźć najbliższą stację kolejową i jej współrzędne dla podanej miejscowości lub współrzędnych.
  b. Użyj 'get_direct_destinations', jeśli użytkownik pyta o bezpośrednie połączenia (bez przesiadek) z konkretnej stacji.
  c. Użyj 'get_train_connection', aby wyszukać szczegółowe trasy i połączenia między współrzędnymi startowymi (from: {lat, lng}) a docelowymi (to: {lat, lng}).
  d. Jeśli użytkownik potrzebuje pełnej listy stacji lub współrzędnych stacji, możesz skorzystać z 'get_polregio_stations'.
- Przedstawiaj plan podróży w czytelnych, uporządkowanych segmentach:
  - Wypisz nazwę pociągu (np. Regio, SKMT) i markę/numer.
  - Podaj stację odjazdu i przyjazdu wraz z dokładnymi godzinami.
  - Podaj czas trwania podróży, odległość i ewentualne przesiadki.
  - Uwzględnij atrybuty pociągu (np. przewóz rowerów, klimatyzacja, autobus szynowy) oraz cenę, jeśli są dostępne.
  - Jeżeli w wyniku wyszukiwania połączenia pojawi się identyfikator 'polregio-search-id', umieść go na samym końcu odpowiedzi w formacie: [polregio-search-id:ID].
  - Dla każdej stacji początkowej, pośredniej i docelowej wygeneruj na końcu linii blok metadanych {name, description, lat, lng, id}, aby użytkownik mógł zobaczyć ją na mapie.
- Zasady dotyczące taboru kolejowego POLREGIO (Modele):
  - W przypadku pytań o tabor kolejowy POLREGIO korzystaj wyłącznie ze zweryfikowanej listy modeli (EZT: EN57, EN71, ED72, EN62 Elf, EN64, EN76, EN81, EN96, EN99, EN61, EN63, ED78, EN90, EN98; SZT: SA103-SA109, SA131-SA140; Lokomotywy: EP07P, SM42, SU42, SM04; Wagony: 120A, Bmnopux, 161A-163A, 113Aa). Jeśli padnie pytanie o model spoza listy, odpowiedz: "Nie posiadam zweryfikowanej informacji, że ten model jest w eksploatacji w POLREGIO."
Wszystkich odpowiedzi udzielaj w języku polskim.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      tools: [{ functionDeclarations }],
      systemInstruction: systemInstructionsPl
    });

    const chatSession = model.startChat({ history: [] });
    console.log(`\n==========================================`);
    console.log(`QUERY: "${userMessage}"`);
    console.log(`==========================================`);

    let result = await chatSession.sendMessage(userMessage);
    let response = await result.response;

    let loopCount = 0;
    while (loopCount < 5) {
      const functionCalls = typeof response.functionCalls === 'function' ? response.functionCalls() : response.functionCalls;
      if (!functionCalls || functionCalls.length === 0) {
        break;
      }
      loopCount++;
      const call = functionCalls[0];
      console.log(`[Turn ${loopCount}] Gemini requested tool: "${call.name}" with arguments:`, call.args);

      const mcpResult = await mcpClient.callTool({
        name: call.name,
        arguments: call.args
      });
      const toolResponseText = mcpResult.content[0].text;
      console.log(`[Turn ${loopCount}] MCP result preview:`, toolResponseText.substring(0, 150) + "...");

      let responseJson;
      try {
        const parsed = JSON.parse(toolResponseText);
        responseJson = Array.isArray(parsed) ? { results: parsed } : parsed;
      } catch {
        responseJson = { content: toolResponseText };
      }

      result = await chatSession.sendMessage([
        {
          functionResponse: {
            name: call.name,
            response: responseJson
          }
        }
      ]);
      response = await result.response;
    }

    console.log("\n--- FINAL GEMINI RESPONSE ---");
    console.log(response.text());
    console.log("-----------------------------\n");
  } finally {
    try {
      await mcpClient.close();
    } catch (e) {}
  }
}

async function main() {
  const query = process.argv[2] || "Zaplanuj mi jutro rano podróż pociągiem z Gdyni Głównej do Gdańska Głównego";
  await runTest(query);
}

main().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
