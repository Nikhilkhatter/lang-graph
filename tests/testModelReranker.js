import { modelReranker } from "../utils/modelReranker.js";

const question = "How long does a refund take?";

const retrievedChunks = [
    {
        id: 1,
        content: "Customers can request a refund within 30 days.",
        similarity: 0.82
    },
    {
        id: 2,
        content: "Refunds are processed within 5-7 business days.",
        similarity: 0.78
    },
    {
        id: 3,
        content: "Products must be unused and in original packaging.",
        similarity: 0.72
    }
];

const results = await modelReranker(
    question,
    retrievedChunks
);

console.table(results);