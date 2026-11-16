import { semanticSearchwithTopKRetrievelandThreshold } from "../utils/embedding.js";
import { ingestDocument } from "../utils/ingestDocument.js";
import { saveChunks } from "../db/saveChunks.js"
import { pool } from "../db/db.js";

const document = `
Customers can request a refund within 30 days
of purchasing a product.

The product must be unused and in original packaging.

Refunds are processed within 5-7 business days
after approval.

Digital products are non-refundable.
`;

const indexedChunks = await ingestDocument(document, 10, 3);

await saveChunks("refund-policy-v1", indexedChunks);

await pool.end();

/* console.log("Total chunks:", indexedChunks.length);

console.log(
    indexedChunks.map(chunk => ({
        text: chunk.text,
        dimensions: chunk.embedding.length
    }))
); */

const question = "Explain your refund policy.";

const results = await semanticSearchwithTopKRetrievelandThreshold(
    question,
    indexedChunks,
    3,
    0.70
);

console.log(
    results.map(r => ({
        text: r.text,
        similarity: r.similarity
    }))
);