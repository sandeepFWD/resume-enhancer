import { GoogleGenAI, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateStructuredJson<T>({
  prompt,
  schema,
  temperature = 0.2,
}: {
  prompt: string;
  schema: Schema;
  temperature?: number;
}): Promise<T> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "Server configuration error: GEMINI_API_KEY is missing in .env.local."
    );
  }

  let lastErrorMessage = "AI service temporarily unavailable.";

  // Try up to 3 attempts with short backoff for temporary 503 traffic spikes
  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature,
          },
        });

        if (!response.text) {
          throw new Error(`Empty response received from ${model}.`);
        }

        return JSON.parse(response.text) as T;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        lastErrorMessage = msg;
        console.warn(`[Attempt ${attempt}] ${model} failed:`, msg);

        // If 404 (model not enabled for key), skip straight to next model
        if (msg.includes("404") || msg.includes("NOT_FOUND")) {
          continue;
        }

        // If 503 (temporary high demand) or 429 (rate limit), wait briefly and retry
        if (
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("429")
        ) {
          await sleep(attempt * 2500);
          continue;
        }

        throw err;
      }
    }
  }

  throw new Error(
    `Gemini free tier is temporarily overloaded (503). Details: ${lastErrorMessage.slice(0, 140)}`
  );
}
