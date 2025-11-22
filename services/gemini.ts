import { GoogleGenAI, Type } from "@google/genai";
import { NutrientInfo } from "../types";

const MODEL_NAME = "gemini-2.5-flash";

// Helper to clean JSON string if Gemini adds markdown blocks or preamble
const cleanJsonString = (str: string) => {
  const startIndex = str.indexOf('{');
  const endIndex = str.lastIndexOf('}');
  if (startIndex === -1 || endIndex === -1) return str;
  return str.substring(startIndex, endIndex + 1);
};

export const analyzeFoodFromText = async (text: string): Promise<{ name: string; nutrients: NutrientInfo; description: string }> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the following food description and estimate the nutritional content.
    Description: "${text}"
    
    Return the response in strict JSON format matching this schema.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          fiber: { type: Type.NUMBER },
          sugar: { type: Type.NUMBER },
        },
        required: ["name", "calories", "protein", "carbs", "fat"],
      }
    }
  });

  const resultText = response.text;
  if (!resultText) throw new Error("No response from AI");

  const data = JSON.parse(cleanJsonString(resultText));
  
  return {
    name: data.name,
    description: data.description || "",
    nutrients: {
      calories: data.calories || 0,
      protein: data.protein || 0,
      carbs: data.carbs || 0,
      fat: data.fat || 0,
      fiber: data.fiber,
      sugar: data.sugar
    }
  };
};

export const analyzeFoodFromImage = async (base64Image: string): Promise<{ name: string; nutrients: NutrientInfo; description: string }> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Extract base64 data if it includes the prefix
  const base64Data = base64Image.split(',')[1] || base64Image;

  const prompt = `
    Identify the food in this image and estimate its nutritional content based on standard portion sizes visible.
    If multiple items are present, aggregate the totals.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Data
          }
        },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          fiber: { type: Type.NUMBER },
          sugar: { type: Type.NUMBER },
        },
        required: ["name", "calories", "protein", "carbs", "fat"],
      }
    }
  });

  const resultText = response.text;
  if (!resultText) throw new Error("No response from AI");

  const data = JSON.parse(cleanJsonString(resultText));

  return {
    name: data.name,
    description: data.description || "",
    nutrients: {
      calories: data.calories || 0,
      protein: data.protein || 0,
      carbs: data.carbs || 0,
      fat: data.fat || 0,
      fiber: data.fiber,
      sugar: data.sugar
    }
  };
};