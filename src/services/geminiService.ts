import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getPerformanceFeedback(stats: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following discipline performance data and provide a short, sharp, masculine, and performance-driven feedback (max 3 sentences). No fluff. No fake motivation. Only data-backed insight.
      
      Data: ${JSON.stringify(stats)}
      
      Focus on: 
      - Weakest habit
      - Consistency trends
      - Elite status progress`,
      config: {
        systemInstruction: "You are an elite performance coach. Your tone is direct, analytical, and uncompromising. You value discipline over motivation.",
      }
    });

    return response.text || "Data insufficient for analysis. Execute more.";
  } catch (error) {
    console.error("AI Coach Error:", error);
    return "Communication with command center lost. Maintain discipline.";
  }
}
