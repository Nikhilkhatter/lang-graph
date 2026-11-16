import { searchChunks } from "../db/searchChunks.js";
import { pool } from "../db/db.js";

try {
    const results = await searchChunks(
        "Can I get my money back for a digital purchase?",
        2,
        0.70
    );

    console.log("Search results:", results);
} finally {
    await pool.end();
}