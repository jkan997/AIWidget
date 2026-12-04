const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const fs = require('fs');
const { Pool } = require("pg");
const { GoogleGenerativeAI } = require("@google/generative-ai");

class PolregioKbService {
  constructor() {

    let connectionString = process.env.KB_DATABASE_URL;
    if (!fs.existsSync("/Applications")) {
      connectionString = connectionString.replace(/5555/g, "5432");
    }
    console.log("[PolregioKbService] DB connection string: " + connectionString);

    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000
    });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("[PolregioKbService] GEMINI_API_KEY is not defined in environment.");
    }
    this.genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
    this.embeddingModel = this.genAI
      ? this.genAI.getGenerativeModel({ model: "gemini-embedding-001" })
      : null;
  }

  /**
   * Generates a 3072-dimensional vector embedding for the search query.
   */
  async getEmbedding(text) {
    if (!this.embeddingModel) {
      throw new Error("GEMINI_API_KEY is not configured for Polregio KB embeddings.");
    }
    const cleanText = (text || "").trim();
    if (!cleanText) {
      throw new Error("Query text cannot be empty.");
    }

    const response = await this.embeddingModel.embedContent(cleanText);
    const values = response.embedding?.values;
    if (!values || values.length !== 3072) {
      throw new Error(
        `Unexpected embedding dimension: ${values ? values.length : 0} (expected 3072)`
      );
    }
    return values;
  }

  /**
   * Semantic vector search in POLREGIO knowledge base.
   *
   * @param {string} query - The search query (question or keywords).
   * @param {Object} options - Search options.
   * @param {number} [options.limit=4] - Max number of chunks to return (default 4, max 8).
   * @param {string} [options.region] - Optional region or keyword filter (e.g. 'Wielkopolska').
   * @returns {Promise<Array<Object>>} List of matching legal sections with similarity scores.
   */
  async search(query, options = {}) {
    const limit = Math.min(Math.max(Number(options.limit) || 4, 1), 8);
    const region = options.region ? String(options.region).trim() : null;

    console.log(`[PolregioKbService] Searching KB for: "${query}", region: "${region || 'all'}", limit: ${limit}`);

    // Generate query embedding
    const vec = await this.getEmbedding(query);
    const vecStr = "[" + vec.join(",") + "]";

    let sql = `
      SELECT 
        id,
        url,
        chunk_index,
        content,
        1 - (embedding <=> $1::vector) AS similarity
      FROM public.documents
      WHERE enabled = true
    `;
    const params = [vecStr];

    if (region) {
      params.push(`%${region}%`);
      sql += ` AND content ILIKE $${params.length}`;
    }

    params.push(limit);
    sql += ` ORDER BY embedding <=> $1::vector ASC LIMIT $${params.length};`;

    const result = await this.pool.query(sql, params);

    return result.rows.map((row) => ({
      document: row.url,
      chunkIndex: row.chunk_index,
      similarity: Number(Number(row.similarity).toFixed(4)),
      content: row.content
    }));
  }
}

module.exports = PolregioKbService;
