import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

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

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      category: result.category || "general",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.8)),
      recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
      malayalamResponse: result.malayalamResponse || "",
      englishResponse: result.englishResponse || ""
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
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

    const userContent = [
      {
        type: "text" as const,
        text: text || "Please analyze this crop image and provide diagnosis and treatment recommendations."
      },
      {
        type: "image_url" as const,
        image_url: {
          url: `data:image/jpeg;base64,${base64Image}`
        }
      }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      category: result.category || "general",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.8)),
      recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
      malayalamResponse: result.malayalamResponse || "",
      englishResponse: result.englishResponse || ""
    };
  } catch (error) {
    console.error("OpenAI Vision API error:", error);
    throw new Error("Failed to analyze crop image: " + (error as Error).message);
  }
}
