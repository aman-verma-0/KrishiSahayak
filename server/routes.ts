import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuerySchema, insertResponseSchema } from "@shared/schema";
import { analyzeAgriculturalQuery, analyzeCropImage } from "./services/openai";
import multer from "multer";

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Submit a new agricultural query
  app.post("/api/queries", upload.single('image'), async (req, res) => {
    try {
      const { text, language = "en", location } = req.body;
      
      // Validate required fields
      if (!text || text.trim().length === 0) {
        return res.status(400).json({ message: "Query text is required" });
      }

      // Process uploaded image if present
      let imageBase64: string | undefined;
      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      }

      // Parse location if provided
      let parsedLocation;
      if (location) {
        try {
          parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
        } catch (e) {
          console.warn("Invalid location data:", e);
        }
      }

      // Validate with schema
      const queryData = insertQuerySchema.parse({
        text: text.trim(),
        language,
        imageBase64,
        location: parsedLocation
      });

      // Create query record
      const query = await storage.createQuery(queryData);

      // Get AI analysis
      let analysis;
      if (imageBase64) {
        analysis = await analyzeCropImage(imageBase64, text, language, parsedLocation);
      } else {
        analysis = await analyzeAgriculturalQuery(text, language, parsedLocation);
      }

      // Create response record
      const responseText = language === "ml" || language === "malayalam" 
        ? analysis.malayalamResponse || analysis.englishResponse
        : analysis.englishResponse || analysis.malayalamResponse;

      const responseData = insertResponseSchema.parse({
        queryId: query.id,
        text: responseText,
        language,
        metadata: {
          confidence: analysis.confidence,
          category: analysis.category,
          recommendations: analysis.recommendations
        }
      });

      const response = await storage.createResponse(responseData);

      res.json({
        query,
        response,
        analysis
      });

    } catch (error) {
      console.error("Query processing error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to process query" 
      });
    }
  });

  // Get recent queries with responses
  app.get("/api/queries/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const queries = await storage.getRecentQueries(limit);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching recent queries:", error);
      res.status(500).json({ message: "Failed to fetch recent queries" });
    }
  });

  // Get queries by language
  app.get("/api/queries/language/:language", async (req, res) => {
    try {
      const { language } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      const queries = await storage.getQueriesByLanguage(language, limit);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching queries by language:", error);
      res.status(500).json({ message: "Failed to fetch queries" });
    }
  });

  // Get specific query with its responses
  app.get("/api/queries/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const query = await storage.getQuery(id);
      
      if (!query) {
        return res.status(404).json({ message: "Query not found" });
      }

      const responses = await storage.getResponsesByQueryId(id);
      
      res.json({
        query,
        responses
      });
    } catch (error) {
      console.error("Error fetching query:", error);
      res.status(500).json({ message: "Failed to fetch query" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
