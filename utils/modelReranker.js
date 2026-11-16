import "dotenv/config";

async function modelReranker(question, retrievedChunks) {
    if (retrievedChunks.length === 0) {
        return [];
    }

    const response = await fetch(
        "https://api.cohere.com/v2/rerank",
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.COHERE_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "rerank-v5.0-fast",
                query: question,
                documents: retrievedChunks.map(
                    chunk => chunk.content
                )
            })
        }
    );

    if (!response.ok) {
        throw new Error(
            `Cohere reranking failed: ${response.status} ${await response.text()}`
        );
    }

    const data = await response.json();

    return data.results.map(result => ({
        ...retrievedChunks[result.index],
        rerankScore: result.relevance_score
    }));
}

export { modelReranker };
