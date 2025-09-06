import { GoogleGenerativeAI } from "@google/generative-ai";

// Use Google Gemini which offers free tier for agricultural analysis
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface AgriculturalAnalysis {
  category: string;
  confidence: number;
  recommendations: string[];
  malayalamResponse?: string;
  englishResponse?: string;
}

export async function analyzeAgriculturalQuery(
  text: string,
  language: string = "en",
  location?: { district?: string; state?: string; coordinates?: { lat: number; lng: number } }
): Promise<AgriculturalAnalysis> {
  try {
    const locationContext = location 
      ? `Location context: ${location.district}, ${location.state}. Consider local climate, soil conditions, and seasonal factors.`
      : "";

    const systemPrompt = `You are a knowledgeable agricultural advisor with expertise in Indian farming practices, particularly for Kerala state. You provide practical, actionable advice to farmers.

    ${locationContext}

    Respond with JSON in this exact format:
    {
      "category": "pest_control|weather_advice|market_prices|subsidies|crop_management|general",
      "confidence": number between 0-1,
      "recommendations": ["specific actionable advice"],
      "malayalamResponse": "detailed response in Malayalam script",
      "englishResponse": "detailed response in English"
    }

    Provide practical, location-specific advice. Include both immediate actions and preventive measures where applicable.`;

    const prompt = `${systemPrompt}\n\nUser question: ${text}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const responseText = result.response.text();
    const parsedResult = JSON.parse(responseText);
    
    return {
      category: parsedResult.category || "general",
      confidence: Math.max(0, Math.min(1, parsedResult.confidence || 0.8)),
      recommendations: Array.isArray(parsedResult.recommendations) ? parsedResult.recommendations : [],
      malayalamResponse: parsedResult.malayalamResponse || "",
      englishResponse: parsedResult.englishResponse || ""
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to analyze agricultural query: " + (error as Error).message);
  }
}

export async function analyzeCropImage(
  base64Image: string,
  text?: string,
  language: string = "en",
  location?: { district?: string; state?: string; coordinates?: { lat: number; lng: number } }
): Promise<AgriculturalAnalysis> {
  try {
    const locationContext = location 
      ? `Location context: ${location.district}, ${location.state}. Consider local climate, soil conditions, and seasonal factors.`
      : "";

    const systemPrompt = `You are an expert agricultural pathologist and crop advisor. Analyze the uploaded image for crop diseases, pests, deficiencies, or other issues.

    ${locationContext}

    Respond with JSON in this exact format:
    {
      "category": "pest_control|disease_diagnosis|nutrient_deficiency|crop_management|general",
      "confidence": number between 0-1,
      "recommendations": ["specific actionable advice based on image analysis"],
      "malayalamResponse": "detailed diagnosis and treatment in Malayalam script",
      "englishResponse": "detailed diagnosis and treatment in English"
    }

    Focus on practical, implementable solutions. Include organic and chemical treatment options where applicable.`;

    const prompt = `${systemPrompt}\n\nUser question: ${text || "Please analyze this crop image and provide diagnosis and treatment recommendations."}`;

    const parts = [
      {
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg"
        }
      },
      { text: prompt }
    ];

    const result = await model.generateContent({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const responseText = result.response.text();
    const parsedResult = JSON.parse(responseText);
    
    return {
      category: parsedResult.category || "general",
      confidence: Math.max(0, Math.min(1, parsedResult.confidence || 0.8)),
      recommendations: Array.isArray(parsedResult.recommendations) ? parsedResult.recommendations : [],
      malayalamResponse: parsedResult.malayalamResponse || "",
      englishResponse: parsedResult.englishResponse || ""
    };
  } catch (error) {
    console.error("Gemini Vision API error:", error);
    throw new Error("Failed to analyze crop image: " + (error as Error).message);
  }
}
