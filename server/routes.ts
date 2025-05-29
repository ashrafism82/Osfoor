import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertCategorySchema, 
  insertCountrySchema, 
  insertNewsItemSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/users/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const user = await storage.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const category = await storage.getCategoryById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  });

  app.get("/api/categories/name/:name", async (req, res) => {
    const name = decodeURIComponent(req.params.name);
    const category = await storage.getCategoryByName(name);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  });

  // Country routes
  app.get("/api/countries", async (req, res) => {
    try {
      const countries = await storage.getCountries();
      res.json(countries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/countries/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const country = await storage.getCountryById(id);
    if (!country) {
      return res.status(404).json({ message: "Country not found" });
    }
    res.json(country);
  });

  // News routes
  app.get("/api/news", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const news = await storage.getNewsItems(limit, offset);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/category/:categoryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const news = await storage.getNewsItemsByCategory(categoryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/country/:countryId", async (req, res) => {
    try {
      const countryId = parseInt(req.params.countryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const news = await storage.getNewsItemsByCountry(countryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      const news = await storage.searchNewsItems(query, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const newsItem = await storage.getNewsItemById(id);
    if (!newsItem) {
      return res.status(404).json({ message: "News item not found" });
    }
    res.json(newsItem);
  });

  const httpServer = createServer(app);
  return httpServer;
}
