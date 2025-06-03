import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertScraperSchema, insertDataSourceSchema, insertChatMessageSchema, insertActivitySchema } from "@shared/schema";
import { analyzeDataWithAI } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Scrapers endpoints
  app.get('/api/scrapers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scrapers = await storage.getScrapers(userId);
      res.json(scrapers);
    } catch (error) {
      console.error("Error fetching scrapers:", error);
      res.status(500).json({ message: "Failed to fetch scrapers" });
    }
  });

  app.post('/api/scrapers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scraperData = insertScraperSchema.parse({
        ...req.body,
        userId,
      });
      
      const scraper = await storage.createScraper(scraperData);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'scraper_created',
        description: `Created new scraper: ${scraper.name}`,
        metadata: { scraperId: scraper.id },
      });
      
      res.json(scraper);
    } catch (error) {
      console.error("Error creating scraper:", error);
      res.status(500).json({ message: "Failed to create scraper" });
    }
  });

  app.put('/api/scrapers/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scraperId = parseInt(req.params.id);
      
      // Verify ownership
      const existingScraper = await storage.getScraper(scraperId);
      if (!existingScraper || existingScraper.userId !== userId) {
        return res.status(404).json({ message: "Scraper not found" });
      }
      
      const updateData = insertScraperSchema.partial().parse(req.body);
      const scraper = await storage.updateScraper(scraperId, updateData);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'scraper_updated',
        description: `Updated scraper: ${scraper.name}`,
        metadata: { scraperId: scraper.id },
      });
      
      res.json(scraper);
    } catch (error) {
      console.error("Error updating scraper:", error);
      res.status(500).json({ message: "Failed to update scraper" });
    }
  });

  app.delete('/api/scrapers/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scraperId = parseInt(req.params.id);
      
      // Verify ownership
      const existingScraper = await storage.getScraper(scraperId);
      if (!existingScraper || existingScraper.userId !== userId) {
        return res.status(404).json({ message: "Scraper not found" });
      }
      
      await storage.deleteScraper(scraperId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'scraper_deleted',
        description: `Deleted scraper: ${existingScraper.name}`,
        metadata: { scraperId },
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting scraper:", error);
      res.status(500).json({ message: "Failed to delete scraper" });
    }
  });

  // Data sources endpoints
  app.get('/api/scrapers/:id/data-sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scraperId = parseInt(req.params.id);
      
      // Verify ownership
      const scraper = await storage.getScraper(scraperId);
      if (!scraper || scraper.userId !== userId) {
        return res.status(404).json({ message: "Scraper not found" });
      }
      
      const dataSources = await storage.getDataSources(scraperId);
      res.json(dataSources);
    } catch (error) {
      console.error("Error fetching data sources:", error);
      res.status(500).json({ message: "Failed to fetch data sources" });
    }
  });

  app.post('/api/scrapers/:id/data-sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scraperId = parseInt(req.params.id);
      
      // Verify ownership
      const scraper = await storage.getScraper(scraperId);
      if (!scraper || scraper.userId !== userId) {
        return res.status(404).json({ message: "Scraper not found" });
      }
      
      const dataSourceData = insertDataSourceSchema.parse({
        ...req.body,
        scraperId,
      });
      
      const dataSource = await storage.createDataSource(dataSourceData);
      res.json(dataSource);
    } catch (error) {
      console.error("Error creating data source:", error);
      res.status(500).json({ message: "Failed to create data source" });
    }
  });

  // Chat endpoints
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getChatMessages(userId, 20);
      res.json(messages.reverse()); // Return in chronological order
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Get user's scrapers for context
      const scrapers = await storage.getScrapers(userId);
      const stats = await storage.getDashboardStats(userId);
      
      // Generate AI response
      const aiResponse = await analyzeDataWithAI(message, { scrapers, stats });
      
      // Save chat message with response
      const chatMessage = await storage.createChatMessage({
        userId,
        message,
        response: aiResponse,
        messageType: 'query',
      });
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'ai_query',
        description: 'Asked AI assistant about data',
        metadata: { messageId: chatMessage.id },
      });
      
      res.json({ message: chatMessage, response: aiResponse });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Activities endpoint
  app.get('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activities = await storage.getActivities(userId, 10);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Export data endpoint
  app.post('/api/export', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { format = 'json', scraperId } = req.body;
      
      let data;
      if (scraperId) {
        // Verify ownership
        const scraper = await storage.getScraper(scraperId);
        if (!scraper || scraper.userId !== userId) {
          return res.status(404).json({ message: "Scraper not found" });
        }
        data = { scraper, dataSources: await storage.getDataSources(scraperId) };
      } else {
        // Export all user data
        const scrapers = await storage.getScrapers(userId);
        data = { scrapers };
      }
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'data_exported',
        description: `Exported data in ${format} format`,
        metadata: { format, scraperId },
      });
      
      // Set appropriate headers for download
      res.setHeader('Content-Disposition', `attachment; filename="data-export-${Date.now()}.${format}"`);
      res.setHeader('Content-Type', 'application/json');
      res.json(data);
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
