import { GoogleGenAI } from "@google/genai";
import { cosineSimilarity } from "./cosineSimilarity.js";
import "dotenv/config";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function generateEmbedding(text, taskType) {
    const result = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: text,
        config: {
            taskType
        }
    });

    return result.embeddings[0].values;
}

/* const text = "Digital products are non-refundable.";

const embedding = await generateEmbedding(text, "RETRIEVAL_DOCUMENT");

console.log("Embedding:", embedding);
console.log("Dimensions:", embedding.length); */


/* const document = "Digital products are non-refundable.";

const question = "Can I get my money back for a digital purchase?";

const question2 = "What is the capital of India?";

const documentEmbedding = await generateEmbedding(
    document,
    "RETRIEVAL_DOCUMENT"
);

const questionEmbedding = await generateEmbedding(
    question2,
    "RETRIEVAL_QUERY"
);

console.log(
    "Similarity:",
    cosineSimilarity(documentEmbedding, questionEmbedding)
); */

const chunks = [
    "Digital products are non-refundable.",

    "Refunds are processed within 5-7 business days after approval.",

    "Our office is located in Delhi."
];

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

const question = "Can I get my money back for a digital purchase?";

async function semanticSearch(question, indexedChunks) {

    // 1. Generate embedding for the question
    const questionEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );

    // 2. Calculate similarity against each chunk
    const rankedChunks = indexedChunks.map(chunk => ({
        ...chunk,
        similarity: cosineSimilarity(
            chunk.embedding,
            questionEmbedding
        )
    }));

    // 3. Sort by similarity (highest first)
    rankedChunks.sort(
        (a, b) => b.similarity - a.similarity
    );

    // 4. Return the most relevant chunk
    return rankedChunks[0];
}

/*const result = await semanticSearch(question, indexedChunks);

 console.log("Question:", question);
console.log("Most relevant chunk:", result.text);
console.log("Similarity:", result.similarity);

const question2 = "Where is your office located?";
const result2 = await semanticSearch(question2, indexedChunks);
console.log("Question:", question2);
console.log("Most relevant chunk:", result2.text);
console.log("Similarity:", result2.similarity);


const question3 = "How long does a refund take to process?"
const result3 = await semanticSearch(question3, indexedChunks);
console.log("Question:", question3);
console.log("Most relevant chunk:", result3.text);
console.log("Similarity:", result3.similarity); */


/* async function semanticSearchwithTopKRetrievel(question, indexedChunks, k = 2) {

    // 1. Generate embedding for the question
    const questionEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );

    // 2. Calculate similarity against each chunk
    const rankedChunks = indexedChunks.map(chunk => ({
        ...chunk,
        similarity: cosineSimilarity(
            chunk.embedding,
            questionEmbedding
        )
    }));

    // 3. Sort by similarity (highest first)
    rankedChunks.sort(
        (a, b) => b.similarity - a.similarity
    );

    // 4. Return the most relevant chunk
    return rankedChunks.slice(0, k);
}

const question4 = "Explain your refund policy.";
const results = await semanticSearchwithTopKRetrievel(
    question4,
    indexedChunks,
    3
);
console.log("Question:", question4);
console.log(
    results.map(r => ({
        text: r.text,
        similarity: r.similarity
    }))
);

const results2 = await semanticSearchwithTopKRetrievel(
    question,
    indexedChunks,
    3
);
console.log("Question:", question);
console.log(
    results2.map(r => ({
        text: r.text,
        similarity: r.similarity
    }))
); */


async function semanticSearchwithTopKRetrievelandThreshold(question, indexedChunks, k = 2, threshold = 0.70) {

    // 1. Generate embedding for the question
    const questionEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );

    // 2. Calculate similarity against each chunk
    const rankedChunks = indexedChunks.map(chunk => ({
        ...chunk,
        similarity: cosineSimilarity(
            chunk.embedding,
            questionEmbedding
        )
    }));

    // 3. Sort by similarity (highest first)
    rankedChunks.sort(
        (a, b) => b.similarity - a.similarity
    );

    // 4. Return the most relevant chunk after reducing and maintain threshold to 0.70 
    return rankedChunks.slice(0, k).filter(chunk => chunk.similarity >= threshold);
}

/* const question5 = "Explain your refund policy.";
const results = await semanticSearchwithTopKRetrievelandThreshold(
    question5,
    indexedChunks,
    3,
    0.70
);
console.log("Question:", question5);
console.log(
    results.map(r => ({
        text: r.text,
        similarity: r.similarity
    }))
); */

export { generateEmbedding, semanticSearchwithTopKRetrievelandThreshold };