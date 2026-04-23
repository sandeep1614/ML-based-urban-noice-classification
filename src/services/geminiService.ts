import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface ClassificationResult {
  predictions: {
    label: string;
    confidence: number;
    category: "transport" | "human" | "machinery" | "nature" | "alarm" | "music" | "domestic" | "other";
  }[];
  description: string;
  estimated_loudness: "quiet" | "moderate" | "loud" | "very_loud";
  urban_context: string;
}

export async function classifyAudio(base64Audio: string, mimeType: string): Promise<ClassificationResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Audio,
          },
        },
        {
          text: "Analyze this urban audio recording and provide a detailed classification in JSON format. Identify the primary noise sources, their categories, confidence levels, overall description, estimated loudness, and the likely urban context (e.g., residential, industrial, park).",
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                  category: { 
                    type: Type.STRING,
                    enum: ["transport", "human", "machinery", "nature", "alarm", "music", "domestic", "other"]
                  }
                },
                required: ["label", "confidence", "category"]
              }
            },
            description: { type: Type.STRING },
            estimated_loudness: { 
              type: Type.STRING,
              enum: ["quiet", "moderate", "loud", "very_loud"]
            },
            urban_context: { type: Type.STRING }
          },
          required: ["predictions", "description", "estimated_loudness", "urban_context"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as ClassificationResult;
  } catch (error) {
    console.error("Classification error:", error);
    throw error;
  }
}
