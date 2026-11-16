import { pool } from "./db.js";

async function saveChunks(documentId, indexedChunks) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const chunk of indexedChunks) {
            await client.query(
                `INSERT INTO rag_chunks
                    (document_id, content, embedding)
                 VALUES ($1, $2, $3::halfvec)`,
                [
                    documentId,
                    chunk.text,
                    JSON.stringify(chunk.embedding)
                ]
            );
        }

        await client.query("COMMIT");

        console.log(`${indexedChunks.length} chunks saved successfully.`);
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

export { saveChunks };

/* 
1. $1, $2, $3 are parameterized values. This is safer than building SQL strings manually.
2. JSON.stringify() converts your JavaScript embedding array into pgvector's expected vector representation.
3. ::halfvec tells PostgreSQL to interpret that value as a half-precision vector.
4. BEGIN, COMMIT, and ROLLBACK make the insertion transactional. Either all chunks are saved or none are. 
*/