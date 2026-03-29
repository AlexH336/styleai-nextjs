import openai from "@/lib/openai"

export async function generateEmbedding(text: string): Promise<number[]> {

    const cleanText = text.replace(/\n/g, " ");

    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: cleanText,
            encoding_format: "float",
        });
        const vector = response.data[0].embedding;
        return vector;
    } catch (error) {
        console.error("Error generating embedding:", error);
        throw error;
    }
}

export async function createBatchEmbeddings(texts: string[]): Promise<number[][]> {
    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: texts,
            encoding_format: "float",
        });
        const vectors = response.data.map((item) => item.embedding);
        return vectors;
    } catch (error) {
        console.error("Error creating batch embeddings:", error);
        throw error;

    }
}