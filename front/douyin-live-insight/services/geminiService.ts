import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
// In a real scenario, this would handle the API Key securely.
// For this demo, we assume the environment variable is injected.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * Analyzes a batch of comments to extract high-level insights and intent.
 * This simulates the backend AI worker or a direct frontend check.
 */
export const analyzeCommentsBatch = async (comments: string[]) => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found. Returning mock data.");
    return {
      summary: "API Key missing. Showing mock data: Users are highly interested in the price point and fabric quality.",
      buyingSignal: 85,
      trendingTopic: "Shipping costs"
    };
  }

  const prompt = `
    Analyze the following list of live stream comments from a Chinese e-commerce stream.
    Determine the overall buying sentiment (0-100), the main trending topic, and a brief summary.
    
    Comments:
    ${comments.join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Brief summary of audience sentiment" },
            buyingSignal: { type: Type.INTEGER, description: "0 to 100 score of purchase intent" },
            trendingTopic: { type: Type.STRING, description: "Most discussed topic" }
          },
          required: ["summary", "buyingSignal", "trendingTopic"]
        }
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};

/**
 * Identify if a single comment has high purchase intent.
 * Useful for real-time flagging.
 */
export const checkPurchaseIntent = async (comment: string): Promise<boolean> => {
   if (!process.env.API_KEY) return Math.random() > 0.7; // Mock fallback

   try {
     const response = await ai.models.generateContent({
       model: MODEL_NAME,
       contents: `Does this comment indicate a user wants to buy or ask about product details? Answer strictly YES or NO. Comment: "${comment}"`,
     });
     return response.text?.toLowerCase().includes("yes") ?? false;
   } catch (e) {
     return false;
   }
};