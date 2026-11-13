import { chunkText } from "../utils/chunkText.js";

const document = `
Customers can request a refund within 30 days
of purchasing a product. The product must be
unused and in original packaging. Refunds are
processed within 5-7 business days after approval.
Digital products are non-refundable.
`;

const chunks = chunkText(document, 10, 3);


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

console.log(chunks);