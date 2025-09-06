import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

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

// Define JSON schema for consistent AI responses
const analysisSchema = {
  type: SchemaType.OBJECT,
  properties: {
    category: {
      type: SchemaType.STRING,
      enum: ["pest_control", "weather_advice", "market_prices", "subsidies", "crop_management", "general"]
    },
    confidence: {
      type: SchemaType.NUMBER,
      minimum: 0,
      maximum: 1
    },
    recommendations: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    malayalamResponse: { type: SchemaType.STRING },
    englishResponse: { type: SchemaType.STRING }
  },
  required: ["category", "confidence", "recommendations", "malayalamResponse", "englishResponse"]
};

export async function analyzeAgriculturalQuery(
  text: string,
  language: string = "en",
  location?: { district?: string; state?: string; coordinates?: { lat: number; lng: number } }
): Promise<AgriculturalAnalysis> {
  try {
    const locationContext = location && location.district && location.state
      ? `Location context: ${location.district}, ${location.state}. Consider local climate, soil conditions, and seasonal factors.`
      : location && location.coordinates
      ? `Location context: Coordinates ${location.coordinates.lat}, ${location.coordinates.lng}. Consider local climate, soil conditions, and seasonal factors.`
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
        responseMimeType: "application/json",
        responseSchema: analysisSchema
      }
    });

    const responseText = result.response.text();
    
    // Robust JSON parsing with fallback handling
    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (parseError) {
      console.warn("Failed to parse JSON response, attempting fallback parsing:", parseError);
      
      // Attempt to extract JSON from the response if it's wrapped in markdown or other text
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsedResult = JSON.parse(jsonMatch[0]);
        } catch (secondParseError) {
          console.error("Fallback JSON parsing also failed:", secondParseError);
          throw new Error("Invalid JSON response from AI service");
        }
      } else {
        throw new Error("No valid JSON found in AI response");
      }
    }
    
    // Validate parsed result structure
    if (!parsedResult || typeof parsedResult !== 'object') {
      throw new Error("AI response is not a valid object");
    }
    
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
    const locationContext = location && location.district && location.state
      ? `Location context: ${location.district}, ${location.state}. Consider local climate, soil conditions, and seasonal factors.`
      : location && location.coordinates
      ? `Location context: Coordinates ${location.coordinates.lat}, ${location.coordinates.lng}. Consider local climate, soil conditions, and seasonal factors.`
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
        responseMimeType: "application/json",
        responseSchema: analysisSchema
      }
    });

    const responseText = result.response.text();
    
    // Robust JSON parsing with fallback handling
    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (parseError) {
      console.warn("Failed to parse JSON response, attempting fallback parsing:", parseError);
      
      // Attempt to extract JSON from the response if it's wrapped in markdown or other text
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsedResult = JSON.parse(jsonMatch[0]);
        } catch (secondParseError) {
          console.error("Fallback JSON parsing also failed:", secondParseError);
          throw new Error("Invalid JSON response from AI service");
        }
      } else {
        throw new Error("No valid JSON found in AI response");
      }
    }
    
    // Validate parsed result structure
    if (!parsedResult || typeof parsedResult !== 'object') {
      throw new Error("AI response is not a valid object");
    }
    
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