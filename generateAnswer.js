import { GoogleGenAI } from "@google/genai";
import { searchChunks } from "./db/searchChunks.js";
import "dotenv/config";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function generateAnswer(question) {

    // 1. Retrieve relevant chunks
    const chunks = await searchChunks(question, 3, 0.70);

    // 2. Handle the case where nothing relevant was found
    if (chunks.length === 0) {
        return "I couldn't find relevant information in the available documents.";
    }

    // 3. Prepare retrieved context
    const context = chunks
        .map((chunk, index) => `${index + 1}. ${chunk.content}`)
        .join("\n");

    // 4. Build the prompt
    const prompt = `
You are a helpful customer support assistant.

Answer the user's question using ONLY the information provided
in the context below.

If the answer is not available in the context, say:
"I don't have enough information to answer that question."

Context:
${context}

User question:
${question}

Answer:
`;

    // 5. Generate the answer using Gemini
    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL,
        contents: prompt
    });

    return response.text;
}

export { generateAnswer };