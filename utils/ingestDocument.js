import { chunkText } from "./chunkText.js";
import { generateEmbedding } from "./embedding.js";

async function ingestDocument(document, chunkSize = 100, overlap = 20) {

    // 1. Split document into chunks
    const chunks = chunkText(document, chunkSize, overlap);

    // 2. Generate embeddings for all chunks
    const indexedChunks = await Promise.all(
        chunks.map(async (text) => {

            const embedding = await generateEmbedding(
                text,
                "RETRIEVAL_DOCUMENT"
            );

            return {
                text,
                embedding
            };
        })
    );

    // 3. Return chunks with their embeddings
    return indexedChunks;
}

export { ingestDocument };