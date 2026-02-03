
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisType, DiagnosisResult } from "../types";

export const analyzeMedicalImage = async (
  base64Image: string,
  type: DiagnosisType
): Promise<DiagnosisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const systemInstruction = `
    You are a specialized medical imaging AI assistant designed for educational and research purposes.
    Analyze the provided ${type} and return a detailed assessment.
    
    CRITICAL INSTRUCTIONS:
    1. Provide a preliminary diagnosis.
    2. Estimate confidence as a decimal between 0 and 1.
    3. List key clinical findings observed in the image.
    4. Provide educational recommendations.
    5. Identify a "Region of Interest" (ROI) where the pathology is most evident. 
       - Use normalized coordinates (0-100) for x, y, width, height.
       - x and y represent the top-left corner.
    
    You MUST respond in valid JSON format only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: `Perform a preliminary analysis of this ${type}. Output the results in JSON format matching the schema.` }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosis: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            findings: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            recommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            suspectedROI: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
                label: { type: Type.STRING }
              },
              required: ["x", "y", "width", "height", "label"]
            }
          },
          required: ["diagnosis", "confidence", "findings", "recommendations"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text) as DiagnosisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze image. Please ensure it is a clear medical scan.");
  }
};
