import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import {
  insertInventoryItemSchema,
  insertDonationSchema,
  insertWasteEventSchema,
  insertConsumptionEventSchema,
} from "@shared/schema";

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Inventory Routes
  app.get("/api/inventory", async (req, res) => {
    try {
      const items = await storage.getAllItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  app.get("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching item:", error);
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const validatedData = insertInventoryItemSchema.parse(req.body);
      const item = await storage.createItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating item:", error);
      res.status(400).json({ error: "Invalid item data" });
    }
  });

  app.delete("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      await storage.deleteItem(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  // Dashboard Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  // Analytics
  app.get("/api/analytics", async (req, res) => {
    try {
      const analytics = await storage.getWasteAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Donations
  app.get("/api/donations", async (req, res) => {
    try {
      const donations = await storage.getAllDonations();
      res.json(donations);
    } catch (error) {
      console.error("Error fetching donations:", error);
      res.status(500).json({ error: "Failed to fetch donations" });
    }
  });

  app.post("/api/donations", async (req, res) => {
    try {
      const validatedData = insertDonationSchema.parse(req.body);
      const donation = await storage.createDonation(validatedData);
      res.status(201).json(donation);
    } catch (error) {
      console.error("Error creating donation:", error);
      res.status(400).json({ error: "Invalid donation data" });
    }
  });

  // NGOs
  app.get("/api/ngos", async (req, res) => {
    try {
      const ngos = await storage.getAllNGOs();
      res.json(ngos);
    } catch (error) {
      console.error("Error fetching NGOs:", error);
      res.status(500).json({ error: "Failed to fetch NGOs" });
    }
  });

  // Recipes
  app.get("/api/recipes", async (req, res) => {
    try {
      const expiringItems = (req.query.expiringItems as string)?.split(",") || [];
      const recipes = await storage.getRecipeRecommendations(expiringItems);
      res.json(recipes);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  // OCR Image Processing
  app.post("/api/ocr/process", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      // Simulate processing delay for realistic UX
      await new Promise(resolve => setTimeout(resolve, 1500));

      const result = await storage.processImage(req.file.buffer);
      res.json(result);
    } catch (error) {
      console.error("Error processing image:", error);
      res.status(500).json({ error: "Failed to process image" });
    }
  });

  // Waste Events
  app.post("/api/waste", async (req, res) => {
    try {
      const validatedData = insertWasteEventSchema.parse(req.body);
      const event = await storage.createWasteEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating waste event:", error);
      res.status(400).json({ error: "Invalid waste event data" });
    }
  });

  // Consumption Events
  app.post("/api/consumption", async (req, res) => {
    try {
      const validatedData = insertConsumptionEventSchema.parse(req.body);
      const event = await storage.createConsumptionEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating consumption event:", error);
      res.status(400).json({ error: "Invalid consumption event data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
