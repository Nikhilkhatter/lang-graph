import { pool } from "./db.js";
import { generateEmbedding } from "../utils/embedding.js";

async function searchChunks(question, k = 2, threshold = 0.70) {
    // 1. Generate embedding for the user's question
    const questionEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );

    // 2. Search PostgreSQL for the most similar chunks
    const result = await pool.query(
        `SELECT content, similarity
     FROM (
         SELECT
             content,
             1 - (embedding <=> $1::halfvec) AS similarity
         FROM rag_chunks
     ) AS scored
     WHERE similarity >= $3
     ORDER BY similarity DESC
     LIMIT $2`,
        [
            JSON.stringify(questionEmbedding),
            k,
            threshold
        ]
    );

    return result.rows;
}

export { searchChunks };