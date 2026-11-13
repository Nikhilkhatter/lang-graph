function chunkText(text, chunkSize = 10, overlap = 3) {

    if (!text.trim()) {
        return [];
    }

    if (chunkSize < 1 || overlap < 0 || overlap >= chunkSize || !Number.isInteger(chunkSize) || !Number.isInteger(overlap)) {
        throw new Error("Invalid chunkSize or overlap values");
    }
    const words = text.trim().split(/\s+/);



    const chunks = [];

    for (let start = 0; start < words.length;) {

        // Extract chunk
        let chunk = words.slice(start, start + chunkSize);

        // Add chunk to chunks
        chunks.push(chunk.join(" "));

        // Update start index
        start = start + chunkSize - overlap;
    }

    return chunks;
}

export { chunkText };