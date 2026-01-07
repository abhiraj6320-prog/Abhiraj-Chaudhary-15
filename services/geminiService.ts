
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseAssessment = async (content: string, difficulty: 'Easy' | 'Medium' | 'Hard', mode: 'game' | 'worksheet' = 'game'): Promise<Question[]> => {
  const difficultyPrompt = {
    'Easy': 'Focus on direct application of basic rules. Simple operations with small numbers.',
    'Medium': 'Introduce multi-step problems requiring two or more operations.',
    'Hard': 'Complex reasoning with multiple nested operations and variable substitution.'
  };

  const systemPrompt = mode === 'game' 
    ? "You are a Game Level Designer. Create 5 engaging 'stepping stone' questions for a math game."
    : "You are an Academic Coordinator. Create a comprehensive 10-question worksheet for student assessment.";

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `${systemPrompt}
    
    Target Difficulty: ${difficulty}
    Guidelines: ${difficultyPrompt[difficulty]}
    
    Source Content: ${content}
    
    Return exactly ${mode === 'game' ? 5 : 10} questions in valid JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            correctAnswerIndex: { type: Type.INTEGER },
            hint: { type: Type.STRING },
            topic: { type: Type.STRING }
          },
          required: ["id", "question", "options", "correctAnswerIndex", "hint", "topic"]
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return [];
  }
};
