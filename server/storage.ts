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
import { eq, desc, ilike, and, isNotNull, inArray, sql } from "drizzle-orm";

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
  
  // Subcategory operations - Admin panel as single source of truth
  getSubcategories(): Promise<Subcategory[]>;
  getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]>;
  getSubcategoryById(id: number): Promise<Subcategory | undefined>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;
  updateSubcategory(id: number, updates: Partial<InsertSubcategory>): Promise<Subcategory | undefined>;
  deleteSubcategory(id: number): Promise<boolean>;
  reorderSubcategories(updates: { id: number; sortOrder: number }[]): Promise<void>;
  
  // RSS Feed operations - Linked to subcategories only
  getRssFeeds(): Promise<RssFeed[]>;
  getRssFeedsBySubcategory(subcategoryId: number): Promise<RssFeed[]>;
  getRssFeedById(id: number): Promise<RssFeed | undefined>;
  createRssFeed(feed: InsertRssFeed): Promise<RssFeed>;
  updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed | undefined>;
  deleteRssFeed(id: number): Promise<boolean>;
  
  // Categories with subcategories for admin panel
  getCategoriesWithSubcategories(): Promise<Array<Category & { subcategories: Array<Subcategory & { rssFeeds: RssFeed[] }> }>>;
  
  // Weighted Round-Robin with Temporal Decay
  getNewsItemsWithWeightedRoundRobin(subcategoryId: number, limit: number): Promise<NewsItem[]>;
  getRssFeedById(id: number): Promise<RssFeed | undefined>;
  createRssFeed(rssFeed: InsertRssFeed): Promise<RssFeed>;
  updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed>;
  deleteRssFeed(id: number): Promise<void>;
  
  // Country operations
  getCountries(): Promise<Country[]>;
  getCountryById(id: number): Promise<Country | undefined>;
  getCountryByCode(code: string): Promise<Country | undefined>;
  createCountry(country: InsertCountry): Promise<Country>;
  
  // News operations
  getNewsItems(limit?: number, offset?: number): Promise<NewsItem[]>;
  getNewsItemsByCategory(categoryId: number, limit?: number): Promise<NewsItem[]>;
  getNewsItemsBySubcategory(subcategoryId: string, limit?: number): Promise<NewsItem[]>;
  getNewsItemsByCountry(countryId: number, limit?: number): Promise<NewsItem[]>;
  getNewsItemById(id: number): Promise<NewsItem | undefined>;
  createNewsItem(newsItem: InsertNewsItem): Promise<NewsItem>;
  searchNewsItems(query: string, limit?: number): Promise<NewsItem[]>;
  categorizeNewsItem(newsItemId: number, subcategoryId: string): Promise<NewsItem>;
  getCategoryRollupNews(categoryId: number, limit?: number): Promise<NewsItem[]>;
  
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

// Database-backed storage implementation
class DatabaseStorage implements IStorage {
  
  // Initialize database with comprehensive categories and subcategories
  async initializeDatabase(): Promise<void> {
    console.log("Initializing database with comprehensive news categorization...");

    try {
      // Check if initialization has already been done
      const existingCategories = await db.select().from(categories);
      if (existingCategories.length >= 9) {
        console.log("Database already initialized with categories, skipping category creation...");
      } else {
      // Create main categories only if not already present
      const categoryData = [
        { name: "politics", nameAr: "سياسة", description: "Politics and government", icon: "newspaper", sortOrder: 1 },
        { name: "sports", nameAr: "رياضة", description: "Sports news", icon: "trophy", sortOrder: 2 },
        { name: "technology", nameAr: "تكنولوجيا", description: "Technology news", icon: "smartphone", sortOrder: 3 },
        { name: "business", nameAr: "اقتصاد", description: "Business and economy", icon: "trending-up", sortOrder: 4 },
        { name: "entertainment", nameAr: "ترفيه", description: "Entertainment news", icon: "film", sortOrder: 5 },
        { name: "health", nameAr: "صحة", description: "Health and medical", icon: "heart", sortOrder: 6 },
        { name: "science", nameAr: "علوم", description: "Science and research", icon: "microscope", sortOrder: 7 },
        { name: "culture", nameAr: "ثقافة", description: "Culture and arts", icon: "book", sortOrder: 8 },
        { name: "religion", nameAr: "دين", description: "Religious content", icon: "star", sortOrder: 9 },
      ];

      for (const cat of categoryData) {
        await this.createCategory(cat);
      }
    }

    // Create subcategories with keywords for intelligent categorization
    const subcategoryData = [
      // Politics subcategories
      { name: "government", nameAr: "حكومة", categoryName: "politics", keywords: ["حكومة", "وزير", "وزارة", "مجلس الوزراء"] },
      { name: "elections", nameAr: "انتخابات", categoryName: "politics", keywords: ["انتخابات", "اقتراع", "صناديق", "مرشح"] },
      { name: "parliament", nameAr: "برلمان", categoryName: "politics", keywords: ["برلمان", "مجلس النواب", "الشورى", "تشريع"] },
      { name: "diplomacy", nameAr: "دبلوماسية", categoryName: "politics", keywords: ["دبلوماسية", "سفارة", "قنصلية", "علاقات خارجية"] },
      
      // Sports subcategories
      { name: "football", nameAr: "كرة القدم", categoryName: "sports", keywords: ["كرة القدم", "فوتبول", "ريال مدريد", "برشلونة", "الأهلي", "الزمالك"] },
      { name: "olympics", nameAr: "أولمبياد", categoryName: "sports", keywords: ["أولمبياد", "دورة ألعاب", "ميدالية", "بطولة عالمية"] },
      { name: "local-sports", nameAr: "رياضة محلية", categoryName: "sports", keywords: ["دوري", "محلي", "نادي"] },
      
      // Technology subcategories
      { name: "mobile", nameAr: "موبايل", categoryName: "technology", keywords: ["آيفون", "أندرويد", "سامسونج", "هواوي", "موبايل", "هاتف"] },
      { name: "ai", nameAr: "ذكاء اصطناعي", categoryName: "technology", keywords: ["ذكاء اصطناعي", "الذكاء الاصطناعي", "تعلم آلي", "روبوت"] },
      { name: "internet", nameAr: "إنترنت", categoryName: "technology", keywords: ["إنترنت", "فيسبوك", "تويتر", "يوتيوب", "واتساب"] },
      { name: "hardware", nameAr: "أجهزة", categoryName: "technology", keywords: ["كمبيوتر", "لابتوب", "معالج", "ذاكرة"] },
      
      // Business subcategories
      { name: "markets", nameAr: "أسواق", categoryName: "business", keywords: ["بورصة", "أسهم", "أسواق", "تداول"] },
      { name: "banking", nameAr: "مصارف", categoryName: "business", keywords: ["بنك", "مصرف", "قرض", "فائدة"] },
      { name: "oil", nameAr: "نفط", categoryName: "business", keywords: ["نفط", "بترول", "غاز", "طاقة"] },
      { name: "investment", nameAr: "استثمار", categoryName: "business", keywords: ["استثمار", "صندوق", "شركة"] },
      
      // Entertainment subcategories
      { name: "cinema", nameAr: "سينما", categoryName: "entertainment", keywords: ["فيلم", "سينما", "ممثل", "مخرج"] },
      { name: "music", nameAr: "موسيقى", categoryName: "entertainment", keywords: ["موسيقى", "مغني", "أغنية", "حفل"] },
      { name: "tv", nameAr: "تلفزيون", categoryName: "entertainment", keywords: ["مسلسل", "برنامج", "تلفزيون"] },
    ];

    // Create subcategories
    const categories = await this.getCategories();
    for (const subcat of subcategoryData) {
      const category = categories.find(c => c.name === subcat.categoryName);
      if (category) {
        await this.createSubcategory({
          name: subcat.name,
          nameAr: subcat.nameAr,
          categoryId: category.id,
          keywords: subcat.keywords,
          description: `${subcat.nameAr} subcategory`,
          isActive: true,
          sortOrder: 1,
        });
      }
    }

    // Create countries
    const countryData = [
      { name: "Egypt", nameAr: "مصر", code: "EG", flag: "🇪🇬" },
      { name: "Saudi Arabia", nameAr: "السعودية", code: "SA", flag: "🇸🇦" },
      { name: "UAE", nameAr: "الإمارات", code: "AE", flag: "🇦🇪" },
      { name: "Jordan", nameAr: "الأردن", code: "JO", flag: "🇯🇴" },
      { name: "Lebanon", nameAr: "لبنان", code: "LB", flag: "🇱🇧" },
      { name: "Iraq", nameAr: "العراق", code: "IQ", flag: "🇮🇶" },
      { name: "Syria", nameAr: "سوريا", code: "SY", flag: "🇸🇾" },
      { name: "Palestine", nameAr: "فلسطين", code: "PS", flag: "🇵🇸" },
      { name: "Morocco", nameAr: "المغرب", code: "MA", flag: "🇲🇦" },
      { name: "Algeria", nameAr: "الجزائر", code: "DZ", flag: "🇩🇿" },
      { name: "Tunisia", nameAr: "تونس", code: "TN", flag: "🇹🇳" },
      { name: "Libya", nameAr: "ليبيا", code: "LY", flag: "🇱🇾" },
      { name: "Sudan", nameAr: "السودان", code: "SD", flag: "🇸🇩" },
      { name: "Kuwait", nameAr: "الكويت", code: "KW", flag: "🇰🇼" },
      { name: "Qatar", nameAr: "قطر", code: "QA", flag: "🇶🇦" },
      { name: "Bahrain", nameAr: "البحرين", code: "BH", flag: "🇧🇭" },
      { name: "Oman", nameAr: "عمان", code: "OM", flag: "🇴🇲" },
      { name: "Yemen", nameAr: "اليمن", code: "YE", flag: "🇾🇪" },
      { name: "Somalia", nameAr: "الصومال", code: "SO", flag: "🇸🇴" },
      { name: "Djibouti", nameAr: "جيبوتي", code: "DJ", flag: "🇩🇯" },
      { name: "Mauritania", nameAr: "موريتانيا", code: "MR", flag: "🇲🇷" },
      { name: "Comoros", nameAr: "جزر القمر", code: "KM", flag: "🇰🇲" },
    ];

    for (const country of countryData) {
      await this.createCountry(country);
    }

    // Initialize default page settings for homepage
    const defaultPageSettings = {
      pageId: "main",
      name: "الصفحة الرئيسية",
      path: "/",
      categories: [
        {
          id: "politics",
          name: "سياسة",
          nameEn: "Politics",
          isActive: true,
          order: 1,
          articlesCount: 0,
          sources: ["الجزيرة", "العربية", "رويترز", "BBC عربي"],
          subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
        },
        {
          id: "sports",
          name: "رياضة",
          nameEn: "Sports",
          isActive: true,
          order: 2,
          articlesCount: 0,
          sources: ["بي إن سبورتس", "كورة", "جول", "سكاي سبورت"]
        },
        {
          id: "technology",
          name: "تكنولوجيا",
          nameEn: "Technology",
          isActive: true,
          order: 3,
          articlesCount: 0,
          sources: ["تك عربي", "وادي السيليكون", "عالم التقنية"]
        },
        {
          id: "business",
          name: "أعمال",
          nameEn: "Business",
          isActive: true,
          order: 4,
          articlesCount: 0,
          sources: ["بلومبرج", "العربية بيزنس", "اقتصاد الشرق"]
        },
        {
          id: "entertainment",
          name: "ترفيه",
          nameEn: "Entertainment",
          isActive: true,
          order: 5,
          articlesCount: 0,
          sources: ["العربية", "MBC", "روتانا"]
        },
        {
          id: "youtube",
          name: "يوتيوب",
          nameEn: "YouTube",
          isActive: true,
          order: 6,
          articlesCount: 0,
          sources: ["يوتيوب عربي"]
        },
        {
          id: "twitter",
          name: "تويتر",
          nameEn: "Twitter",
          isActive: true,
          order: 7,
          articlesCount: 0,
          sources: ["تويتر عربي"]
        },
        {
          id: "sponsored",
          name: "مدفوع",
          nameEn: "Sponsored",
          isActive: true,
          order: 8,
          articlesCount: 0,
          sources: ["إعلانات مدفوعة"]
        }
      ]
    };

    await this.savePageSettings(defaultPageSettings);

      console.log("Database initialization completed successfully!");
    } catch (error) {
      console.error("Database initialization error:", error);
      // Continue without throwing to allow the application to start
    }
  }

  // Subcategory operations - Admin panel as single source of truth
  async getSubcategories(): Promise<Subcategory[]> {
    return await db.select().from(subcategories).orderBy(subcategories.sortOrder, subcategories.nameAr);
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories)
      .where(eq(subcategories.categoryId, categoryId))
      .orderBy(subcategories.sortOrder, subcategories.nameAr);
  }

  async getSubcategoryById(id: number): Promise<Subcategory | undefined> {
    const [result] = await db.select().from(subcategories).where(eq(subcategories.id, id));
    return result;
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    const [result] = await db.insert(subcategories).values(subcategory).returning();
    return result;
  }

  async updateSubcategory(id: number, updates: Partial<InsertSubcategory>): Promise<Subcategory | undefined> {
    const [result] = await db.update(subcategories)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subcategories.id, id))
      .returning();
    return result;
  }

  async deleteSubcategory(id: number): Promise<boolean> {
    // First delete all RSS feeds linked to this subcategory
    await db.delete(rssFeeds).where(eq(rssFeeds.subcategoryId, id));
    
    // Delete all news items linked to this subcategory
    await db.delete(newsItems).where(eq(newsItems.subcategoryId, id));
    
    // Delete the subcategory
    const result = await db.delete(subcategories).where(eq(subcategories.id, id));
    return result.rowCount > 0;
  }

  async reorderSubcategories(updates: { id: number; sortOrder: number }[]): Promise<void> {
    for (const update of updates) {
      await db.update(subcategories)
        .set({ sortOrder: update.sortOrder, updatedAt: new Date() })
        .where(eq(subcategories.id, update.id));
    }
  }

  // RSS Feed operations - Linked to subcategories only
  async getRssFeedsBySubcategory(subcategoryId: number): Promise<RssFeed[]> {
    return await db.select().from(rssFeeds)
      .where(eq(rssFeeds.subcategoryId, subcategoryId))
      .orderBy(rssFeeds.name);
  }

  async getRssFeedById(id: number): Promise<RssFeed | undefined> {
    const [result] = await db.select().from(rssFeeds).where(eq(rssFeeds.id, id));
    return result;
  }

  async createRssFeed(feed: InsertRssFeed): Promise<RssFeed> {
    const [result] = await db.insert(rssFeeds).values(feed).returning();
    return result;
  }

  async updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed | undefined> {
    const [result] = await db.update(rssFeeds)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(rssFeeds.id, id))
      .returning();
    return result;
  }

  async deleteRssFeed(id: number): Promise<boolean> {
    // Delete all news items from this feed
    await db.delete(newsItems).where(eq(newsItems.feedId, id));
    
    // Delete the RSS feed
    const result = await db.delete(rssFeeds).where(eq(rssFeeds.id, id));
    return result.rowCount > 0;
  }

  // Categories with subcategories for admin panel
  async getCategoriesWithSubcategories(): Promise<Array<Category & { subcategories: Array<Subcategory & { rssFeeds: RssFeed[] }> }>> {
    const categoriesData = await db.select().from(categories).orderBy(categories.sortOrder, categories.name);
    
    const result = [];
    for (const category of categoriesData) {
      const subcategoriesData = await this.getSubcategoriesByCategory(category.id);
      
      const subcategoriesWithFeeds = [];
      for (const subcategory of subcategoriesData) {
        const feeds = await this.getRssFeedsBySubcategory(subcategory.id);
        subcategoriesWithFeeds.push({ ...subcategory, rssFeeds: feeds });
      }
      
      result.push({ ...category, subcategories: subcategoriesWithFeeds });
    }
    
    return result;
  }

  // Weighted Round-Robin with Temporal Decay Algorithm
  async getNewsItemsWithWeightedRoundRobin(subcategoryId: number, limit: number = 5): Promise<NewsItem[]> {
    // Get all RSS feeds for this subcategory
    const feeds = await this.getRssFeedsBySubcategory(subcategoryId);
    
    if (feeds.length === 0) {
      return [];
    }

    const now = new Date();
    const selectedItems: NewsItem[] = [];
    const feedTracker = new Map<number, { weight: number; served: number; lastServed: Date | null }>();

    // Initialize feed tracker with weights and temporal decay
    feeds.forEach(feed => {
      const timeSinceLastServed = feed.lastServed 
        ? (now.getTime() - new Date(feed.lastServed).getTime()) / (1000 * 60 * 60) // hours
        : 24; // Default to 24 hours if never served
      
      // Temporal decay: older content gets higher priority
      const temporalBoost = Math.min(timeSinceLastServed / 6, 2); // Max 2x boost after 6 hours
      const adjustedWeight = (feed.feedWeight || 1.0) * (1 + temporalBoost);
      
      feedTracker.set(feed.id, {
        weight: adjustedWeight,
        served: 0,
        lastServed: feed.lastServed ? new Date(feed.lastServed) : null
      });
    });

    // Get news items for each feed
    const feedItems = new Map<number, NewsItem[]>();
    for (const feed of feeds) {
      const items = await db.select().from(newsItems)
        .where(and(
          eq(newsItems.feedId, feed.id),
          eq(newsItems.isActive, true)
        ))
        .orderBy(desc(newsItems.publishedAt))
        .limit(20); // Get more items to have options
      
      feedItems.set(feed.id, items);
    }

    // Weighted round-robin selection
    let totalWeight = Array.from(feedTracker.values()).reduce((sum, tracker) => sum + tracker.weight, 0);
    
    while (selectedItems.length < limit && totalWeight > 0) {
      let randomWeight = Math.random() * totalWeight;
      let selectedFeedId: number | null = null;

      // Select feed based on weighted probability
      for (const [feedId, tracker] of feedTracker.entries()) {
        randomWeight -= tracker.weight;
        if (randomWeight <= 0) {
          selectedFeedId = feedId;
          break;
        }
      }

      if (selectedFeedId !== null) {
        const items = feedItems.get(selectedFeedId);
        const tracker = feedTracker.get(selectedFeedId)!;
        
        if (items && items.length > tracker.served) {
          const selectedItem = items[tracker.served];
          selectedItems.push(selectedItem);
          
          // Update tracker
          tracker.served++;
          tracker.lastServed = now;
          
          // Reduce weight after serving to ensure rotation
          tracker.weight *= 0.8;
          
          // Update feed's last served time in database
          await this.updateRssFeed(selectedFeedId, { lastServed: now });
          
          // Update total weight
          totalWeight = Array.from(feedTracker.values()).reduce((sum, t) => sum + t.weight, 0);
        } else {
          // Remove feed from consideration if no more items
          feedTracker.delete(selectedFeedId);
          totalWeight = Array.from(feedTracker.values()).reduce((sum, t) => sum + t.weight, 0);
        }
      } else {
        break; // No more feeds to select from
      }
    }

    // Update display tracking for selected items
    for (const item of selectedItems) {
      await db.update(newsItems)
        .set({ 
          lastDisplayed: now, 
          displayCount: sql`${newsItems.displayCount} + 1` 
        })
        .where(eq(newsItems.id, item.id));
    }

    return selectedItems;
  }

  // Smart categorization based on content analysis
  private async smartCategorizeNews(title: string, content?: string): Promise<{ categoryId?: number; subcategoryId?: string }> {
    const text = `${title} ${content || ''}`.toLowerCase();
    
    // Get all subcategories with keywords
    const subcategories = await this.getSubcategories();
    
    for (const subcategory of subcategories) {
      if (subcategory.keywords && subcategory.keywords.length > 0) {
        const matchCount = subcategory.keywords.filter((keyword: string) => 
          text.includes(keyword.toLowerCase())
        ).length;
        
        if (matchCount > 0) {
          return {
            categoryId: subcategory.categoryId,
            subcategoryId: subcategory.id.toString()
          };
        }
      }
    }
    
    // Default to politics if no match found
    const politicsCategory = await this.getCategoryByName("politics");
    return politicsCategory ? { categoryId: politicsCategory.id } : {};
  }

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
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.sortOrder);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id));
    return result[0];
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.name, name));
    return result[0];
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    // Check if category already exists first
    const existing = await this.getCategoryByName(insertCategory.name);
    if (existing) return existing;
    
    try {
      const [category] = await db.insert(categories).values(insertCategory).returning();
      return category;
    } catch (error) {
      // Double-check in case of race condition
      const existingAfterError = await this.getCategoryByName(insertCategory.name);
      if (existingAfterError) return existingAfterError;
      throw error;
    }
  }

  // Subcategory operations
  async getSubcategories(): Promise<Subcategory[]> {
    return await db.select().from(subcategories).where(eq(subcategories.isActive, true)).orderBy(subcategories.sortOrder);
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories)
      .where(and(eq(subcategories.categoryId, categoryId), eq(subcategories.isActive, true)))
      .orderBy(subcategories.sortOrder);
  }

  async getSubcategoryById(id: number): Promise<Subcategory | undefined> {
    const result = await db.select().from(subcategories).where(eq(subcategories.id, id));
    return result[0];
  }

  async createSubcategory(insertSubcategory: InsertSubcategory): Promise<Subcategory> {
    try {
      const [subcategory] = await db.insert(subcategories).values([insertSubcategory]).returning();
      return subcategory;
    } catch (error) {
      // If exists, return existing
      const existing = await db.select().from(subcategories)
        .where(and(eq(subcategories.name, insertSubcategory.name), eq(subcategories.categoryId, insertSubcategory.categoryId)));
      if (existing[0]) return existing[0];
      throw error;
    }
  }

  // RSS Feed operations
  async getRssFeeds(): Promise<RssFeed[]> {
    return await db.select().from(rssFeeds).where(eq(rssFeeds.isActive, true));
  }

  async getRssFeedsByCategory(categoryId: number): Promise<RssFeed[]> {
    return await db.select().from(rssFeeds)
      .where(and(eq(rssFeeds.categoryId, categoryId), eq(rssFeeds.isActive, true)));
  }

  async getRssFeedById(id: number): Promise<RssFeed | undefined> {
    const result = await db.select().from(rssFeeds).where(eq(rssFeeds.id, id));
    return result[0];
  }

  async createRssFeed(insertRssFeed: InsertRssFeed): Promise<RssFeed> {
    try {
      const [rssFeed] = await db.insert(rssFeeds).values(insertRssFeed).returning();
      return rssFeed;
    } catch (error) {
      // If exists, return existing
      const existing = await db.select().from(rssFeeds).where(eq(rssFeeds.url, insertRssFeed.url));
      if (existing[0]) return existing[0];
      throw error;
    }
  }

  async updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed> {
    const [updated] = await db.update(rssFeeds).set(updates).where(eq(rssFeeds.id, id)).returning();
    return updated;
  }

  async deleteRssFeed(id: number): Promise<void> {
    await db.delete(rssFeeds).where(eq(rssFeeds.id, id));
  }

  // Country operations
  async getCountries(): Promise<Country[]> {
    return await db.select().from(countries).where(eq(countries.isActive, true));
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
    try {
      const [country] = await db.insert(countries).values(insertCountry).returning();
      return country;
    } catch (error) {
      // If exists, return existing
      const existing = await this.getCountryByCode(insertCountry.code);
      if (existing) return existing;
      throw error;
    }
  }

  // News operations with intelligent categorization
  async getNewsItems(limit = 50, offset = 0): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(eq(newsItems.isActive, true))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit)
      .offset(offset);
  }

  async getNewsItemsByCategory(categoryId: number, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(and(eq(newsItems.categoryId, categoryId), eq(newsItems.isActive, true)))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemsBySubcategory(subcategoryId: string, limit = 20): Promise<NewsItem[]> {
    // First, check if there are any active RSS feeds for this subcategory
    const activeFeeds = await db.select().from(rssFeeds)
      .where(and(
        eq(rssFeeds.subcategoryId, subcategoryId),
        eq(rssFeeds.isActive, true)
      ));
    
    // If no active RSS feeds exist for this subcategory, return empty array
    if (activeFeeds.length === 0) {
      return [];
    }
    
    // Get the RSS feed IDs to filter articles
    const feedIds = activeFeeds.map(feed => feed.id);
    
    // Only return articles that came from the configured RSS feeds for this subcategory
    return await db.select().from(newsItems)
      .where(and(
        eq(newsItems.subcategoryId, subcategoryId), 
        eq(newsItems.isActive, true),
        feedIds.length > 0 ? inArray(newsItems.feedId, feedIds) : sql`false`
      ))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemsByCountry(countryId: number, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(and(eq(newsItems.countryId, countryId), eq(newsItems.isActive, true)))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemById(id: number): Promise<NewsItem | undefined> {
    const result = await db.select().from(newsItems).where(eq(newsItems.id, id));
    return result[0];
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    // Apply smart categorization if category/subcategory not provided
    if (!insertNewsItem.categoryId || !insertNewsItem.subcategoryId) {
      const categorization = await this.smartCategorizeNews(insertNewsItem.title, insertNewsItem.content || insertNewsItem.excerpt || '');
      insertNewsItem.categoryId = insertNewsItem.categoryId || categorization.categoryId;
      insertNewsItem.subcategoryId = insertNewsItem.subcategoryId || categorization.subcategoryId;
    }

    try {
      const [newsItem] = await db.insert(newsItems).values([insertNewsItem]).returning();
      return newsItem;
    } catch (error) {
      // If duplicate URL, update existing article with new subcategory if provided
      const existing = await db.select().from(newsItems).where(eq(newsItems.url, insertNewsItem.url));
      if (existing[0]) {
        // Update subcategory if the new article has one and existing doesn't
        if (insertNewsItem.subcategoryId && !existing[0].subcategoryId) {
          const [updated] = await db.update(newsItems)
            .set({ subcategoryId: insertNewsItem.subcategoryId })
            .where(eq(newsItems.url, insertNewsItem.url))
            .returning();
          return updated;
        }
        return existing[0];
      }
      throw error;
    }
  }

  async searchNewsItems(query: string, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(and(
        ilike(newsItems.title, `%${query}%`),
        eq(newsItems.isActive, true)
      ))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  // Intelligent news categorization based on keywords
  async categorizeNewsItem(newsItemId: number, subcategoryId: string): Promise<NewsItem> {
    const [updatedNews] = await db
      .update(newsItems)
      .set({ subcategoryId })
      .where(eq(newsItems.id, newsItemId))
      .returning();
    return updatedNews;
  }

  // NewsBeat Protocol: Category rollup - latest 5 news from all subcategories with active RSS feeds
  async getCategoryRollupNews(categoryId: number, limit = 5): Promise<NewsItem[]> {
    // Get all active RSS feeds for this category
    const activeFeeds = await db.select().from(rssFeeds)
      .where(and(
        eq(rssFeeds.categoryId, categoryId),
        eq(rssFeeds.isActive, true)
      ));
    
    // If no active RSS feeds exist for this category, return empty array
    if (activeFeeds.length === 0) {
      return [];
    }
    
    // Get the RSS feed IDs to filter articles
    const feedIds = activeFeeds.map(feed => feed.id);
    
    // Only return articles that came from configured RSS feeds
    return await db.select().from(newsItems)
      .where(and(
        eq(newsItems.categoryId, categoryId),
        eq(newsItems.isActive, true),
        isNotNull(newsItems.subcategoryId),
        feedIds.length > 0 ? inArray(newsItems.feedId, feedIds) : sql`false`
      ))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getCategoryCountryNews(categoryId: number, countryId: string, limit = 5): Promise<NewsItem[]> {
    // Map country slug to country code
    const countryCodeMap: Record<string, string> = {
      'saudi-arabia': 'SA',
      'uae': 'AE', 
      'egypt': 'EG',
      'qatar': 'QA',
      'kuwait': 'KW',
      'bahrain': 'BH',
      'oman': 'OM',
      'jordan': 'JO',
      'lebanon': 'LB',
      'syria': 'SY',
      'palestine': 'PS',
      'iraq': 'IQ',
      'libya': 'LY',
      'tunisia': 'TN',
      'algeria': 'DZ',
      'morocco': 'MA',
      'sudan': 'SD',
      'somalia': 'SO',
      'djibouti': 'DJ',
      'comoros': 'KM',
      'mauritania': 'MR',
      'yemen': 'YE'
    };
    
    const countryCode = countryCodeMap[countryId] || countryId.toUpperCase();
    const country = await this.getCountryByCode(countryCode);
    const numericCountryId = country?.id;
    
    return await db.select().from(newsItems)
      .where(and(
        eq(newsItems.categoryId, categoryId),
        eq(newsItems.isActive, true),
        numericCountryId ? eq(newsItems.countryId, numericCountryId) : undefined
      ))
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
      const [updated] = await db.update(pageSettings)
        .set({ ...pageSettingsData, updatedAt: new Date() })
        .where(eq(pageSettings.pageId, pageSettingsData.pageId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(pageSettings).values([pageSettingsData]).returning();
      return created;
    }
  }

  async updatePageSettings(pageId: string, updates: Partial<InsertPageSettings>): Promise<PageSettings> {
    const [updated] = await db.update(pageSettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(pageSettings.pageId, pageId))
      .returning();
    return updated;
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
    const [message] = await db.insert(contactMessages).values(insertContactMessage).returning();
    return message;
  }

  async updateContactMessageStatus(id: number, status: string, adminNotes?: string): Promise<ContactMessage> {
    const updates: any = { status, updatedAt: new Date() };
    if (adminNotes) updates.adminNotes = adminNotes;
    
    const [updated] = await db.update(contactMessages)
      .set(updates)
      .where(eq(contactMessages.id, id))
      .returning();
    return updated;
  }

  async markContactMessageAsResolved(id: number, isResolved: boolean): Promise<ContactMessage> {
    const [updated] = await db.update(contactMessages)
      .set({ isResolved, updatedAt: new Date() })
      .where(eq(contactMessages.id, id))
      .returning();
    return updated;
  }

  // Blog Management Methods
  async getBlogCategories(): Promise<BlogCategory[]> {
    return await db.select().from(blogCategories).where(eq(blogCategories.isActive, true));
  }

  async createBlogCategory(category: InsertBlogCategory): Promise<BlogCategory> {
    const [newCategory] = await db.insert(blogCategories).values(category).returning();
    return newCategory;
  }

  async getBlogTags(): Promise<BlogTag[]> {
    return await db.select().from(blogTags);
  }

  async createBlogTag(tag: InsertBlogTag): Promise<BlogTag> {
    const [newTag] = await db.insert(blogTags).values(tag).returning();
    return newTag;
  }

  async getBlogPosts(status?: string, limit?: number): Promise<BlogPost[]> {
    let query = db.select().from(blogPosts);
    
    if (status) {
      query = query.where(eq(blogPosts.status, status));
    }
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return await query.orderBy(desc(blogPosts.publishedAt));
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post;
  }

  async createBlogPost(post: InsertBlogPost): Promise<BlogPost> {
    const [newPost] = await db.insert(blogPosts).values(post).returning();
    return newPost;
  }

  async updateBlogPost(id: number, updates: Partial<InsertBlogPost>): Promise<BlogPost> {
    const [updatedPost] = await db
      .update(blogPosts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(blogPosts.id, id))
      .returning();
    return updatedPost;
  }

  async deleteBlogPost(id: number): Promise<void> {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  }

  async incrementBlogPostViews(id: number): Promise<void> {
    await db
      .update(blogPosts)
      .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
      .where(eq(blogPosts.id, id));
  }

  async addBlogPostTags(postId: number, tagIds: number[]): Promise<void> {
    const postTags = tagIds.map(tagId => ({ postId, tagId }));
    await db.insert(blogPostTags).values(postTags);
  }

  async removeBlogPostTags(postId: number): Promise<void> {
    await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
  }

  async getBlogPostTags(postId: number): Promise<BlogTag[]> {
    const result = await db
      .select({
        id: blogTags.id,
        name: blogTags.name,
        slug: blogTags.slug,
        postCount: blogTags.postCount,
        createdAt: blogTags.createdAt,
      })
      .from(blogPostTags)
      .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
      .where(eq(blogPostTags.postId, postId));
    
    return result;
  }
}

// Initialize database and replace memory storage
const databaseStorage = new DatabaseStorage();

// Initialize the database on startup with error handling
(async () => {
  try {
    await databaseStorage.initializeDatabase();
    console.log('Database initialization completed successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
})();

export const storage = databaseStorage;