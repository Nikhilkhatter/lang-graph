import { generateAnswer } from "../generateAnswer.js"
import { pool } from "../db/db.js"

try {
    const question = "What is the capital of India?";

    const answer = await generateAnswer(question);

    console.log("\nQuestion:", question);
    console.log("\nAnswer:", answer);

} catch (error) {
    console.error("RAG Error:", error);
} finally {
    await pool.end();
}