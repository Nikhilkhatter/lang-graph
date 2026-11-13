
import { cosineSimilarity } from "../utils/cosineSimilarity.js"

const documentChunk = [0.8, 0.2, 0.9, 0.3];

const questionA = [0.79, 0.21, 0.88, 0.31];

const questionB = [0.1, 0.9, 0.2, 0.7];

console.log(
    "Question A:",
    cosineSimilarity(documentChunk, questionA)
);

console.log(
    "Question B:",
    cosineSimilarity(documentChunk, questionB)
);


const chunks = [
    {
        text: "Digital products are non-refundable.",
        embedding: [0.8, 0.2, 0.9, 0.3]
    },
    {
        text: "Refunds are processed within 5-7 business days.",
        embedding: [0.7, 0.3, 0.8, 0.4]
    },
    {
        text: "Our office is located in Delhi.",
        embedding: [0.1, 0.9, 0.2, 0.7]
    }
];

const question = {
    text: "Can I get a refund for a digital purchase?",
    embedding: [0.79, 0.21, 0.88, 0.31]
};


for (let i = 0; i < chunks.length; i++) {
    chunks[i].cosineSimilarity = cosineSimilarity(chunks[i].embedding, question.embedding);
}

chunks.sort((a, b) => b.cosineSimilarity - a.cosineSimilarity);
console.info(" most relevant chunk is ", chunks[0]);