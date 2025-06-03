import {
  users,
  scrapers,
  dataSources,
  chatMessages,
  activities,
  type User,
  type UpsertUser,
  type Scraper,
  type InsertScraper,
  type DataSource,
  type InsertDataSource,
  type ChatMessage,
  type InsertChatMessage,
  type Activity,
  type InsertActivity,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Scraper operations
  getScrapers(userId: string): Promise<Scraper[]>;
  getScraper(id: number): Promise<Scraper | undefined>;
  createScraper(scraper: InsertScraper): Promise<Scraper>;
  updateScraper(id: number, scraper: Partial<InsertScraper>): Promise<Scraper>;
  deleteScraper(id: number): Promise<void>;
  
  // Data source operations
  getDataSources(scraperId: number): Promise<DataSource[]>;
  createDataSource(dataSource: InsertDataSource): Promise<DataSource>;
  updateDataSource(id: number, dataSource: Partial<InsertDataSource>): Promise<DataSource>;
  
  // Chat operations
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Activity operations
  getActivities(userId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Dashboard stats
  getDashboardStats(userId: string): Promise<{
    activeScrapers: number;
    totalDataCollected: number;
    totalApiCalls: number;
    averageSuccessRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Scraper operations
  async getScrapers(userId: string): Promise<Scraper[]> {
    return await db
      .select()
      .from(scrapers)
      .where(eq(scrapers.userId, userId))
      .orderBy(desc(scrapers.updatedAt));
  }
  
  async getScraper(id: number): Promise<Scraper | undefined> {
    const [scraper] = await db
      .select()
      .from(scrapers)
      .where(eq(scrapers.id, id));
    return scraper;
  }
  
  async createScraper(scraper: InsertScraper): Promise<Scraper> {
    const [newScraper] = await db
      .insert(scrapers)
      .values(scraper)
      .returning();
    return newScraper;
  }
  
  async updateScraper(id: number, scraper: Partial<InsertScraper>): Promise<Scraper> {
    const [updatedScraper] = await db
      .update(scrapers)
      .set({ ...scraper, updatedAt: new Date() })
      .where(eq(scrapers.id, id))
      .returning();
    return updatedScraper;
  }
  
  async deleteScraper(id: number): Promise<void> {
    await db.delete(scrapers).where(eq(scrapers.id, id));
  }
  
  // Data source operations
  async getDataSources(scraperId: number): Promise<DataSource[]> {
    return await db
      .select()
      .from(dataSources)
      .where(eq(dataSources.scraperId, scraperId));
  }
  
  async createDataSource(dataSource: InsertDataSource): Promise<DataSource> {
    const [newDataSource] = await db
      .insert(dataSources)
      .values(dataSource)
      .returning();
    return newDataSource;
  }
  
  async updateDataSource(id: number, dataSource: Partial<InsertDataSource>): Promise<DataSource> {
    const [updatedDataSource] = await db
      .update(dataSources)
      .set(dataSource)
      .where(eq(dataSources.id, id))
      .returning();
    return updatedDataSource;
  }
  
  // Chat operations
  async getChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }
  
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }
  
  // Activity operations
  async getActivities(userId: string, limit: number = 10): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }
  
  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db
      .insert(activities)
      .values(activity)
      .returning();
    return newActivity;
  }
  
  // Dashboard stats
  async getDashboardStats(userId: string): Promise<{
    activeScrapers: number;
    totalDataCollected: number;
    totalApiCalls: number;
    averageSuccessRate: number;
  }> {
    const userScrapers = await db
      .select()
      .from(scrapers)
      .where(eq(scrapers.userId, userId));
    
    const activeScrapers = userScrapers.filter(s => s.status === 'active').length;
    const totalDataCollected = userScrapers.reduce((sum, s) => sum + (s.itemsCollected || 0), 0);
    const totalApiCalls = Math.floor(totalDataCollected * 1.2); // Estimate API calls
    const averageSuccessRate = userScrapers.length > 0 
      ? userScrapers.reduce((sum, s) => sum + (s.successRate || 0), 0) / userScrapers.length
      : 0;
    
    return {
      activeScrapers,
      totalDataCollected,
      totalApiCalls,
      averageSuccessRate,
    };
  }
}

export const storage = new DatabaseStorage();
