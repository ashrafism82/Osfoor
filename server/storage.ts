import {
  users,
  categories,
  subcategories,
  rssFeeds,
  countries,
  newsItems,
  pageSettings,
  contactMessages,
  type User,
  type InsertUser,
  type Category,
  type Subcategory,
  type RssFeed,
  type Country,
  type NewsItem,
  type PageSettings,
  type ContactMessage,
  type InsertCategory,
  type InsertSubcategory,
  type InsertRssFeed,
  type InsertCountry,
  type InsertNewsItem,
  type InsertPageSettings,
  type InsertContactMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryById(id: number): Promise<Category | undefined>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Subcategory operations
  getSubcategories(): Promise<Subcategory[]>;
  getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]>;
  getSubcategoryById(id: number): Promise<Subcategory | undefined>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;
  
  // RSS Feed operations
  getRssFeeds(): Promise<RssFeed[]>;
  getRssFeedsByCategory(categoryId: number): Promise<RssFeed[]>;
  getRssFeedById(id: number): Promise<RssFeed | undefined>;
  createRssFeed(rssFeed: InsertRssFeed): Promise<RssFeed>;
  updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed>;
  
  // Country operations
  getCountries(): Promise<Country[]>;
  getCountryById(id: number): Promise<Country | undefined>;
  getCountryByCode(code: string): Promise<Country | undefined>;
  createCountry(country: InsertCountry): Promise<Country>;
  
  // News operations
  getNewsItems(limit?: number, offset?: number): Promise<NewsItem[]>;
  getNewsItemsByCategory(categoryId: number, limit?: number): Promise<NewsItem[]>;
  getNewsItemsBySubcategory(subcategoryId: number, limit?: number): Promise<NewsItem[]>;
  getNewsItemsByCountry(countryId: number, limit?: number): Promise<NewsItem[]>;
  getNewsItemById(id: number): Promise<NewsItem | undefined>;
  createNewsItem(newsItem: InsertNewsItem): Promise<NewsItem>;
  searchNewsItems(query: string, limit?: number): Promise<NewsItem[]>;
  categorizeNewsItem(newsItemId: number, subcategoryId: number): Promise<NewsItem>;
  
  // Page settings operations
  getPageSettings(pageId: string): Promise<PageSettings | undefined>;
  getAllPageSettings(): Promise<PageSettings[]>;
  savePageSettings(pageSettings: InsertPageSettings): Promise<PageSettings>;
  updatePageSettings(pageId: string, pageSettings: Partial<InsertPageSettings>): Promise<PageSettings>;
  
  // Contact message operations
  getContactMessages(limit?: number, offset?: number): Promise<ContactMessage[]>;
  getContactMessageById(id: number): Promise<ContactMessage | undefined>;
  createContactMessage(contactMessage: InsertContactMessage): Promise<ContactMessage>;
  updateContactMessageStatus(id: number, status: string, adminNotes?: string): Promise<ContactMessage>;
  markContactMessageAsResolved(id: number, isResolved: boolean): Promise<ContactMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private countries: Map<number, Country>;
  private newsItems: Map<number, NewsItem>;
  private pageSettingsMap: Map<string, PageSettings>;
  private contactMessages: Map<number, ContactMessage>;
  private currentUserId: number;
  private currentCategoryId: number;
  private currentCountryId: number;
  private currentNewsId: number;
  private currentPageSettingsId: number;
  private currentContactMessageId: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.countries = new Map();
    this.newsItems = new Map();
    this.pageSettingsMap = new Map();
    this.contactMessages = new Map();
    this.currentUserId = 1;
    this.currentCategoryId = 1;
    this.currentCountryId = 1;
    this.currentNewsId = 1;
    this.currentPageSettingsId = 1;
    this.currentContactMessageId = 1;
    
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample categories based on provided designs
    const sampleCategories = [
      { name: 'Breaking News', nameAr: 'أخبار عاجلة', description: 'Latest breaking news', icon: 'AlertCircle' },
      { name: 'Sports', nameAr: 'رياضة', description: 'Sports news and updates', icon: 'Trophy' },
      { name: 'Technology', nameAr: 'تكنولوجيا', description: 'Technology news', icon: 'Laptop' },
      { name: 'Entertainment', nameAr: 'ترفيه', description: 'Entertainment news', icon: 'Film' },
      { name: 'Business', nameAr: 'أعمال', description: 'Business news', icon: 'Briefcase' },
      { name: 'Religion', nameAr: 'دين', description: 'Religious news', icon: 'BookOpen' },
      { name: 'Science', nameAr: 'علوم', description: 'Science news', icon: 'FlaskConical' },
      { name: 'Health', nameAr: 'صحة', description: 'Health news', icon: 'HeartPulse' },
      { name: 'Culture', nameAr: 'ثقافة', description: 'Cultural news', icon: 'Palette' },
    ];

    sampleCategories.forEach((cat, index) => {
      const category: Category = {
        id: this.currentCategoryId++,
        name: cat.name,
        nameAr: cat.nameAr,
        description: cat.description,
        icon: cat.icon,
        isActive: true,
        sortOrder: index,
        createdAt: new Date(),
      };
      this.categories.set(category.id, category);
    });

    // Sample countries from provided data
    const sampleCountries = [
      { name: 'Egypt', nameAr: 'مصر', code: 'EG', flag: '🇪🇬' },
      { name: 'UAE', nameAr: 'الإمارات', code: 'AE', flag: '🇦🇪' },
      { name: 'Saudi Arabia', nameAr: 'السعودية', code: 'SA', flag: '🇸🇦' },
      { name: 'Jordan', nameAr: 'الأردن', code: 'JO', flag: '🇯🇴' },
      { name: 'Kuwait', nameAr: 'الكويت', code: 'KW', flag: '🇰🇼' },
      { name: 'Qatar', nameAr: 'قطر', code: 'QA', flag: '🇶🇦' },
    ];

    sampleCountries.forEach(country => {
      const countryData: Country = {
        id: this.currentCountryId++,
        name: country.name,
        nameAr: country.nameAr,
        code: country.code,
        flag: country.flag,
        isActive: true,
        createdAt: new Date(),
      };
      this.countries.set(countryData.id, countryData);
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id,
      isAuthenticated: false,
      preferences: null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    for (const category of this.categories.values()) {
      if (category.nameAr === name || category.name === name) {
        return category;
      }
    }
    return undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.currentCategoryId++;
    const category: Category = {
      ...insertCategory,
      id,
      isActive: true,
      sortOrder: 0,
      createdAt: new Date(),
    };
    this.categories.set(id, category);
    return category;
  }

  // Country operations
  async getCountries(): Promise<Country[]> {
    return Array.from(this.countries.values());
  }

  async getCountryById(id: number): Promise<Country | undefined> {
    return this.countries.get(id);
  }

  async getCountryByCode(code: string): Promise<Country | undefined> {
    for (const country of this.countries.values()) {
      if (country.code === code) {
        return country;
      }
    }
    return undefined;
  }

  async createCountry(insertCountry: InsertCountry): Promise<Country> {
    const id = this.currentCountryId++;
    const country: Country = {
      ...insertCountry,
      id,
      isActive: true,
      createdAt: new Date(),
    };
    this.countries.set(id, country);
    return country;
  }

  // News operations
  async getNewsItems(limit = 50, offset = 0): Promise<NewsItem[]> {
    const items = Array.from(this.newsItems.values())
      .filter(item => item.isActive)
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
      .slice(offset, offset + limit);
    return items;
  }

  async getNewsItemsByCategory(categoryId: number, limit = 20): Promise<NewsItem[]> {
    const items = Array.from(this.newsItems.values())
      .filter(item => item.isActive && item.categoryId === categoryId)
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
      .slice(0, limit);
    return items;
  }

  async getNewsItemsByCountry(countryId: number, limit = 20): Promise<NewsItem[]> {
    const items = Array.from(this.newsItems.values())
      .filter(item => item.isActive && item.countryId === countryId)
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
      .slice(0, limit);
    return items;
  }

  async getNewsItemById(id: number): Promise<NewsItem | undefined> {
    return this.newsItems.get(id);
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    const id = this.currentNewsId++;
    const newsItem: NewsItem = {
      ...insertNewsItem,
      id,
      views: 0,
      isActive: true,
      createdAt: new Date(),
    };
    this.newsItems.set(id, newsItem);
    return newsItem;
  }

  async searchNewsItems(query: string, limit = 20): Promise<NewsItem[]> {
    const searchTerm = query.toLowerCase();
    const items = Array.from(this.newsItems.values())
      .filter(item => 
        item.isActive && 
        (item.title.toLowerCase().includes(searchTerm) || 
         item.excerpt?.toLowerCase().includes(searchTerm) ||
         item.content?.toLowerCase().includes(searchTerm))
      )
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
      .slice(0, limit);
    return items;
  }

  // Page settings operations
  async getPageSettings(pageId: string): Promise<PageSettings | undefined> {
    return this.pageSettingsMap.get(pageId);
  }

  async getAllPageSettings(): Promise<PageSettings[]> {
    return Array.from(this.pageSettingsMap.values());
  }

  async savePageSettings(pageSettingsData: InsertPageSettings): Promise<PageSettings> {
    const existing = this.pageSettingsMap.get(pageSettingsData.pageId);
    
    if (existing) {
      // Update existing
      const updated: PageSettings = {
        ...existing,
        ...pageSettingsData,
        updatedAt: new Date(),
      };
      this.pageSettingsMap.set(pageSettingsData.pageId, updated);
      return updated;
    } else {
      // Create new
      const id = this.currentPageSettingsId++;
      const pageSettings: PageSettings = {
        id,
        ...pageSettingsData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.pageSettingsMap.set(pageSettingsData.pageId, pageSettings);
      return pageSettings;
    }
  }

  async updatePageSettings(pageId: string, updates: Partial<InsertPageSettings>): Promise<PageSettings> {
    const existing = this.pageSettingsMap.get(pageId);
    if (!existing) {
      throw new Error(`Page settings not found for pageId: ${pageId}`);
    }

    const updated: PageSettings = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.pageSettingsMap.set(pageId, updated);
    return updated;
  }

  // Contact message operations
  async getContactMessages(limit = 50, offset = 0): Promise<ContactMessage[]> {
    const messages = Array.from(this.contactMessages.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(offset, offset + limit);
    return messages;
  }

  async getContactMessageById(id: number): Promise<ContactMessage | undefined> {
    return this.contactMessages.get(id);
  }

  async createContactMessage(insertContactMessage: InsertContactMessage): Promise<ContactMessage> {
    const contactMessage: ContactMessage = {
      id: this.currentContactMessageId++,
      ...insertContactMessage,
      status: "unread",
      isResolved: false,
      adminNotes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.contactMessages.set(contactMessage.id, contactMessage);
    return contactMessage;
  }

  async updateContactMessageStatus(id: number, status: string, adminNotes?: string): Promise<ContactMessage> {
    const existing = this.contactMessages.get(id);
    if (!existing) {
      throw new Error(`Contact message not found with id: ${id}`);
    }

    const updated: ContactMessage = {
      ...existing,
      status,
      adminNotes: adminNotes || existing.adminNotes,
      updatedAt: new Date(),
    };
    
    this.contactMessages.set(id, updated);
    return updated;
  }

  async markContactMessageAsResolved(id: number, isResolved: boolean): Promise<ContactMessage> {
    const existing = this.contactMessages.get(id);
    if (!existing) {
      throw new Error(`Contact message not found with id: ${id}`);
    }

    const updated: ContactMessage = {
      ...existing,
      isResolved,
      updatedAt: new Date(),
    };
    
    this.contactMessages.set(id, updated);
    return updated;
  }
}

// Database-backed storage implementation
class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.sortOrder);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id));
    return result[0];
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(
      eq(categories.name, name)
    );
    return result[0];
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(insertCategory).returning();
    return result[0];
  }

  // Country operations
  async getCountries(): Promise<Country[]> {
    return await db.select().from(countries);
  }

  async getCountryById(id: number): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.id, id));
    return result[0];
  }

  async getCountryByCode(code: string): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.code, code));
    return result[0];
  }

  async createCountry(insertCountry: InsertCountry): Promise<Country> {
    const result = await db.insert(countries).values(insertCountry).returning();
    return result[0];
  }

  // News operations
  async getNewsItems(limit = 50, offset = 0): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit)
      .offset(offset);
  }

  async getNewsItemsByCategory(categoryId: number, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(eq(newsItems.categoryId, categoryId))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemsByCountry(countryId: number, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(eq(newsItems.countryId, countryId))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemById(id: number): Promise<NewsItem | undefined> {
    const result = await db.select().from(newsItems).where(eq(newsItems.id, id));
    return result[0];
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    const result = await db.insert(newsItems).values(insertNewsItem).returning();
    return result[0];
  }

  async searchNewsItems(query: string, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(ilike(newsItems.title, `%${query}%`))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  // Page settings operations
  async getPageSettings(pageId: string): Promise<PageSettings | undefined> {
    const result = await db.select().from(pageSettings).where(eq(pageSettings.pageId, pageId));
    return result[0];
  }

  async getAllPageSettings(): Promise<PageSettings[]> {
    return await db.select().from(pageSettings);
  }

  async savePageSettings(pageSettingsData: InsertPageSettings): Promise<PageSettings> {
    const existing = await this.getPageSettings(pageSettingsData.pageId);
    if (existing) {
      const result = await db.update(pageSettings)
        .set(pageSettingsData)
        .where(eq(pageSettings.pageId, pageSettingsData.pageId))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(pageSettings).values(pageSettingsData).returning();
      return result[0];
    }
  }

  async updatePageSettings(pageId: string, updates: Partial<InsertPageSettings>): Promise<PageSettings> {
    const result = await db.update(pageSettings)
      .set(updates)
      .where(eq(pageSettings.pageId, pageId))
      .returning();
    return result[0];
  }

  // Contact message operations
  async getContactMessages(limit = 50, offset = 0): Promise<ContactMessage[]> {
    return await db.select().from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getContactMessageById(id: number): Promise<ContactMessage | undefined> {
    const result = await db.select().from(contactMessages).where(eq(contactMessages.id, id));
    return result[0];
  }

  async createContactMessage(insertContactMessage: InsertContactMessage): Promise<ContactMessage> {
    const result = await db.insert(contactMessages).values(insertContactMessage).returning();
    return result[0];
  }

  async updateContactMessageStatus(id: number, status: string, adminNotes?: string): Promise<ContactMessage> {
    const result = await db.update(contactMessages)
      .set({ status, adminNotes })
      .where(eq(contactMessages.id, id))
      .returning();
    return result[0];
  }

  async markContactMessageAsResolved(id: number, isResolved: boolean): Promise<ContactMessage> {
    const result = await db.update(contactMessages)
      .set({ isResolved })
      .where(eq(contactMessages.id, id))
      .returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
