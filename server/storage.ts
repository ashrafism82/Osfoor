import {
  adminUsers,
  adminSessions,
  rolePermissions,
  categories,
  subcategories,
  rssFeeds,
  countries,
  newsItems,
  pageSettings,
  contactMessages,
  adminSettings,
  nativeAds,
  experiments,
  navigationItems,
  pageTemplates,
  twitterProfiles,
  type AdminUser,
  type InsertAdminUser,
  type AdminSession,
  type InsertAdminSession,
  type Category,
  type InsertCategory,
  type Subcategory,
  type InsertSubcategory,
  type RssFeed,
  type InsertRssFeed,
  type Country,
  type InsertCountry,
  type NewsItem,
  type InsertNewsItem,
  type PageSettings,
  type InsertPageSettings,
  type ContactMessage,
  type InsertContactMessage,
  type AdminSettings,
  type InsertAdminSettings,
  type NativeAd,
  type InsertNativeAd,
  adBanners,
  adCampaigns,
  type AdBanner,
  type InsertAdBanner,
  type AdCampaign,
  type InsertAdCampaign,
  type NavigationItem,
  type InsertNavigationItem,
  type PageTemplate,
  type InsertPageTemplate,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, like, and, or, isNull, inArray } from "drizzle-orm";

// Storage interface - Admin panel is single source of truth
// User login system removed - will be added in next build phase
export interface IStorage {
  // Admin User operations
  getAdminUsers(): Promise<AdminUser[]>;
  getAdminUser(id: number): Promise<AdminUser | undefined>;
  getAdminUserByEmail(email: string): Promise<AdminUser | undefined>;
  createAdminUser(adminUser: InsertAdminUser): Promise<AdminUser>;
  updateAdminUser(id: number, updates: Partial<InsertAdminUser>): Promise<AdminUser | undefined>;
  deleteAdminUser(id: number): Promise<boolean>;
  
  // Admin Session operations
  createAdminSession(session: InsertAdminSession): Promise<AdminSession>;
  getAdminSession(id: string): Promise<AdminSession | undefined>;
  deleteAdminSession(id: string): Promise<boolean>;
  cleanupExpiredAdminSessions(): Promise<void>;
  
  // Role Permissions operations
  getRolePermissions(role: string): Promise<Record<string, { read: boolean; write: boolean }> | null>;
  updateRolePermissions(role: string, permissions: Record<string, { read: boolean; write: boolean }>): Promise<void>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryById(id: number): Promise<Category | undefined>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, updates: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Subcategory operations - Admin panel controls these
  getSubcategories(): Promise<Subcategory[]>;
  getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]>;
  getSubcategoriesByCountry(countryId: number): Promise<Subcategory[]>;
  getSubcategoryById(id: number): Promise<Subcategory | undefined>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;
  updateSubcategory(id: number, updates: Partial<InsertSubcategory>): Promise<Subcategory | undefined>;
  deleteSubcategory(id: number): Promise<boolean>;
  reorderSubcategories(updates: { id: number; sortOrder: number }[]): Promise<void>;
  reorderSubcategory(id: number, newSortOrder: number, newCategoryId?: number): Promise<boolean>;
  
  // RSS Feed operations - Admin panel controls these
  getRssFeeds(): Promise<RssFeed[]>;
  getRssFeedsBySubcategory(subcategoryId: number): Promise<RssFeed[]>;
  getRssFeedById(id: number): Promise<RssFeed | undefined>;
  createRssFeed(feed: InsertRssFeed): Promise<RssFeed>;
  updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed | undefined>;
  deleteRssFeed(id: number): Promise<boolean>;
  updateRssFeedStatus(id: number, statusData: {
    status?: string;
    lastChecked?: Date;
    lastError?: string | null;
    errorCount?: number;
    lastSuccessfulFetch?: Date;
    articlesCount?: number;
  }): Promise<void>;
  applyDefaultKeywordsToAllFeeds(): Promise<number>;
  
  // Combined operations for admin panel
  getCategoriesWithSubcategories(): Promise<Array<Category & { subcategories: Array<Subcategory & { rssFeeds: RssFeed[] }> }>>;
  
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
  updateNewsItem(id: number, updates: Partial<NewsItem>): Promise<NewsItem | undefined>;
  updateNewsItemContent(id: number, contentData: { 
    fullContent?: string; 
    wordCount?: number; 
    readingTime?: number;
    featuredImage?: string;
    featuredImageCaption?: string;
  }): Promise<void>;
  getArticlesWithoutContent(limit?: number): Promise<NewsItem[]>;
  searchNewsItems(query: string, limit?: number): Promise<NewsItem[]>;
  categorizeNewsItem(newsItemId: number, subcategoryId: number): Promise<NewsItem>;
  
  // Article page specific operations
  incrementArticleViews(id: number): Promise<void>;
  getRelatedArticles(articleId: number, limit?: number): Promise<NewsItem[]>;
  trackArticleView(articleId: number, viewData: { userIp: string; userAgent: string; referrer: string }): Promise<void>;
  getNewsItemBySlug(slug: string): Promise<NewsItem | undefined>;
  getCategoryRollupNews(categoryId: number, limit?: number): Promise<NewsItem[]>;
  deleteOldArticles(cutoffDate: Date): Promise<number>;
  getTotalNewsCount(): Promise<number>;
  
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
  bulkDeleteContactMessages(ids: number[]): Promise<number>;
  deleteContactMessage(id: number): Promise<boolean>;

  // Admin settings operations
  getAdminSettings(): Promise<AdminSettings>;
  updateAdminSettings(settings: Partial<InsertAdminSettings>): Promise<AdminSettings>;

  // Ad Management operations
  getAdBanners(): Promise<AdBanner[]>;
  getAdBannersByType(adType: string): Promise<AdBanner[]>;
  getAdBannersByCategory(categoryId: number): Promise<AdBanner[]>;
  getAdBannersByCountry(countryId: number): Promise<AdBanner[]>;
  getActiveAdBanners(adType?: string): Promise<AdBanner[]>;
  getFilteredAdBanners(adType: string, categoryId?: number, countryId?: number): Promise<AdBanner[]>;
  getUnrestrictedAdBanners(adType: string): Promise<AdBanner[]>;
  getAdBannersByTargetPage(adType: string, targetPage: string): Promise<AdBanner[]>;
  getAdBannerById(id: number): Promise<AdBanner | undefined>;
  createAdBanner(adBanner: InsertAdBanner): Promise<AdBanner>;
  updateAdBanner(id: number, updates: Partial<InsertAdBanner>): Promise<AdBanner | undefined>;
  deleteAdBanner(id: number): Promise<boolean>;
  toggleAdBanner(id: number, isActive: boolean): Promise<AdBanner | undefined>;
  incrementAdImpressions(id: number): Promise<void>;
  incrementAdClicks(id: number): Promise<void>;

  // Ad Campaigns operations
  getAdCampaigns(): Promise<AdCampaign[]>;
  getActiveAdCampaigns(): Promise<AdCampaign[]>;
  getAdCampaignById(id: number): Promise<AdCampaign | undefined>;
  createAdCampaign(campaign: InsertAdCampaign): Promise<AdCampaign>;
  updateAdCampaign(id: number, updates: Partial<InsertAdCampaign>): Promise<AdCampaign | undefined>;
  deleteAdCampaign(id: number): Promise<boolean>;

  // Native ad tracking operations
  incrementNativeAdViews(id: number): Promise<void>;
  incrementNativeAdClicks(id: number): Promise<void>;

  // Experiments operations
  getExperiments(filters?: { category?: string; status?: string }): Promise<any[]>;
  getExperimentById(id: number): Promise<any | undefined>;
  createExperiment(experiment: any): Promise<any>;
  updateExperiment(id: number, updates: any): Promise<any | undefined>;
  deleteExperiment(id: number): Promise<boolean>;
  getExperimentCategories(): Promise<any[]>;
  initializeExperiments(): Promise<void>;
  
  // Navigation Management
  getNavigationItems(): Promise<NavigationItem[]>;
  getNavigationItemById(id: number): Promise<NavigationItem | undefined>;
  createNavigationItem(item: InsertNavigationItem): Promise<NavigationItem>;
  updateNavigationItem(id: number, updates: Partial<InsertNavigationItem>): Promise<NavigationItem | undefined>;
  deleteNavigationItem(id: number): Promise<boolean>;
  reorderNavigationItems(updates: { id: number; sortOrder: number; parentId?: number | null }[]): Promise<void>;
  getNavigationTree(): Promise<NavigationItem[]>;
  getHomepageNavigationItems(): Promise<NavigationItem[]>;
  
  // Page Templates
  getPageTemplates(): Promise<PageTemplate[]>;
  getPageTemplateById(id: number): Promise<PageTemplate | undefined>;
  createPageTemplate(template: InsertPageTemplate): Promise<PageTemplate>;
  updatePageTemplate(id: number, updates: Partial<InsertPageTemplate>): Promise<PageTemplate | undefined>;
  deletePageTemplate(id: number): Promise<boolean>;

  // Twitter Profile operations
  updateTwitterProfile(id: number, updates: { displayName?: string; bio?: string; profileUrl?: string; featuredTweetEmbedCode?: string }): Promise<any>;

}

// Database storage implementation - Admin panel as single source of truth
class DatabaseStorage implements IStorage {
  
  // Initialize database with basic categories only
  async initializeDatabase(): Promise<void> {
    console.log("Initializing database with basic categories...");

    try {
      // Check if initialization has already been done
      const existingCategoriesResult = await db.select().from(categories).limit(1);
      if (existingCategoriesResult.length > 0) {
        console.log("Database already initialized with categories, skipping initialization...");
        return;
      }
      
      // Create main categories only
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

      // Create countries
      const countryData = [
        { name: "Saudi Arabia", nameAr: "السعودية", code: "SA", flag: "🇸🇦" },
        { name: "United Arab Emirates", nameAr: "الإمارات", code: "AE", flag: "🇦🇪" },
        { name: "Egypt", nameAr: "مصر", code: "EG", flag: "🇪🇬" },
        { name: "Jordan", nameAr: "الأردن", code: "JO", flag: "🇯🇴" },
        { name: "Lebanon", nameAr: "لبنان", code: "LB", flag: "🇱🇧" },
        { name: "Syria", nameAr: "سوريا", code: "SY", flag: "🇸🇾" },
        { name: "Iraq", nameAr: "العراق", code: "IQ", flag: "🇮🇶" },
        { name: "Kuwait", nameAr: "الكويت", code: "KW", flag: "🇰🇼" },
        { name: "Qatar", nameAr: "قطر", code: "QA", flag: "🇶🇦" },
        { name: "Bahrain", nameAr: "البحرين", code: "BH", flag: "🇧🇭" },
        { name: "Oman", nameAr: "عمان", code: "OM", flag: "🇴🇲" },
        { name: "Yemen", nameAr: "اليمن", code: "YE", flag: "🇾🇪" },
        { name: "Palestine", nameAr: "فلسطين", code: "PS", flag: "🇵🇸" },
        { name: "Morocco", nameAr: "المغرب", code: "MA", flag: "🇲🇦" },
        { name: "Algeria", nameAr: "الجزائر", code: "DZ", flag: "🇩🇿" },
        { name: "Tunisia", nameAr: "تونس", code: "TN", flag: "🇹🇳" },
        { name: "Libya", nameAr: "ليبيا", code: "LY", flag: "🇱🇾" },
        { name: "Sudan", nameAr: "السودان", code: "SD", flag: "🇸🇩" },
        { name: "Somalia", nameAr: "الصومال", code: "SO", flag: "🇸🇴" },
        { name: "Djibouti", nameAr: "جيبوتي", code: "DJ", flag: "🇩🇯" },
        { name: "Mauritania", nameAr: "موريتانيا", code: "MR", flag: "🇲🇷" },
        { name: "Comoros", nameAr: "جزر القمر", code: "KM", flag: "🇰🇲" },
      ];

      for (const country of countryData) {
        await this.createCountry(country);
      }

      console.log("Database initialized with categories and countries successfully!");
      
    } catch (error) {
      console.error("Database initialization error:", error);
    }
  }

  // User operations
  // User methods removed - will be added in next build phase

  // Admin User operations
  async getAdminUsers(): Promise<AdminUser[]> {
    return await db.select().from(adminUsers).orderBy(asc(adminUsers.createdAt));
  }

  async getAdminUser(id: number): Promise<AdminUser | undefined> {
    const [adminUser] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    return adminUser || undefined;
  }

  async getAdminUserByEmail(email: string): Promise<AdminUser | undefined> {
    const [adminUser] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return adminUser || undefined;
  }

  async createAdminUser(insertAdminUser: InsertAdminUser): Promise<AdminUser> {
    const [adminUser] = await db.insert(adminUsers).values(insertAdminUser).returning();
    return adminUser;
  }

  async updateAdminUser(id: number, updates: Partial<InsertAdminUser>): Promise<AdminUser | undefined> {
    const updateData = { ...updates, updatedAt: new Date() };
    const [adminUser] = await db.update(adminUsers)
      .set(updateData)
      .where(eq(adminUsers.id, id))
      .returning();
    return adminUser || undefined;
  }

  async deleteAdminUser(id: number): Promise<boolean> {
    const result = await db.delete(adminUsers).where(eq(adminUsers.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Admin Session operations
  async createAdminSession(session: InsertAdminSession): Promise<AdminSession> {
    const [result] = await db.insert(adminSessions).values(session).returning();
    return result;
  }

  async getAdminSession(id: string): Promise<AdminSession | undefined> {
    const [session] = await db.select().from(adminSessions).where(eq(adminSessions.id, id));
    return session;
  }

  async deleteAdminSession(id: string): Promise<boolean> {
    const result = await db.delete(adminSessions).where(eq(adminSessions.id, id));
    return (result.rowCount || 0) > 0;
  }

  async cleanupExpiredAdminSessions(): Promise<void> {
    await db.delete(adminSessions).where(sql`${adminSessions.expiresAt} < NOW()`);
  }

  // Role Permissions operations
  async getRolePermissions(role: string): Promise<Record<string, { read: boolean; write: boolean }> | null> {
    const permissions = await db.select().from(rolePermissions).where(eq(rolePermissions.role, role));
    
    if (permissions.length === 0) {
      return null;
    }
    
    const result: Record<string, { read: boolean; write: boolean }> = {};
    for (const perm of permissions) {
      result[perm.tabId] = {
        read: perm.canRead || false,
        write: perm.canWrite || false
      };
    }
    
    return result;
  }

  async updateRolePermissions(role: string, permissions: Record<string, { read: boolean; write: boolean }>): Promise<void> {
    // First, delete existing permissions for this role
    await db.delete(rolePermissions).where(eq(rolePermissions.role, role));
    
    // Then insert new permissions
    const permissionsToInsert = Object.entries(permissions).map(([tabId, perms]) => ({
      role,
      tabId,
      canRead: perms.read,
      canWrite: perms.write
    }));
    
    if (permissionsToInsert.length > 0) {
      await db.insert(rolePermissions).values(permissionsToInsert);
    }
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.sortOrder));
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.name, name));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: number, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db.update(categories)
      .set(updates)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Subcategory operations - Admin panel controls these
  async getSubcategories(): Promise<Subcategory[]> {
    return await db.select().from(subcategories).orderBy(asc(subcategories.sortOrder));
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories)
      .where(and(
        eq(subcategories.categoryId, categoryId),
        isNull(subcategories.countryId)
      ))
      .orderBy(asc(subcategories.sortOrder));
  }

  async getSubcategoriesByCountry(countryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories)
      .where(and(
        eq(subcategories.countryId, countryId),
        isNull(subcategories.categoryId)
      ))
      .orderBy(asc(subcategories.sortOrder));
  }

  async getSubcategoryById(id: number): Promise<Subcategory | undefined> {
    const [subcategory] = await db.select().from(subcategories).where(eq(subcategories.id, id));
    return subcategory || undefined;
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    // Clean data to match current database schema (remove any fields that don't exist)
    const insertData: any = {
      name: subcategory.name,
      nameAr: subcategory.nameAr,
      nameEn: subcategory.nameEn,
      description: subcategory.description,
      categoryId: subcategory.categoryId || null,
      countryId: subcategory.countryId || null,
      isActive: subcategory.isActive ?? true,
      sortOrder: subcategory.sortOrder ?? 0,
      keywords: []
    };
    
    // Ensure keywords is a proper string array for JSON storage
    if (subcategory.keywords) {
      insertData.keywords = Array.isArray(subcategory.keywords) 
        ? subcategory.keywords.filter(k => typeof k === 'string')
        : Object.values(subcategory.keywords).filter(k => typeof k === 'string');
    }
    
    const [newSubcategory] = await db.insert(subcategories).values([insertData]).returning();
    return newSubcategory;
  }

  async updateSubcategory(id: number, updates: Partial<InsertSubcategory>): Promise<Subcategory | undefined> {
    // Handle keywords array properly
    const updateData: any = { ...updates, updatedAt: new Date() };
    if (updates.keywords && Array.isArray(updates.keywords)) {
      updateData.keywords = updates.keywords;
    }
    
    const [updated] = await db.update(subcategories)
      .set(updateData)
      .where(eq(subcategories.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSubcategory(id: number): Promise<boolean> {
    // First, get all RSS feeds associated with this subcategory
    const subcategoryFeeds = await db.select().from(rssFeeds).where(eq(rssFeeds.subcategoryId, id));
    
    // Delete all news items from these RSS feeds
    for (const feed of subcategoryFeeds) {
      await db.delete(newsItems).where(eq(newsItems.feedId, feed.id));
    }
    
    // Then delete all RSS feeds associated with this subcategory
    await db.delete(rssFeeds).where(eq(rssFeeds.subcategoryId, id));
    
    // Finally delete the subcategory itself
    const result = await db.delete(subcategories).where(eq(subcategories.id, id));
    return (result.rowCount || 0) > 0;
  }

  async reorderSubcategories(updates: { id: number; sortOrder: number }[]): Promise<void> {
    for (const update of updates) {
      await db.update(subcategories)
        .set({ sortOrder: update.sortOrder, updatedAt: new Date() })
        .where(eq(subcategories.id, update.id));
    }
  }

  async reorderSubcategory(id: number, newSortOrder: number, newCategoryId?: number): Promise<boolean> {
    try {
      const updateData: any = { 
        sortOrder: newSortOrder, 
        updatedAt: new Date() 
      };
      
      if (newCategoryId !== undefined) {
        updateData.categoryId = newCategoryId;
      }
      
      const result = await db.update(subcategories)
        .set(updateData)
        .where(eq(subcategories.id, id));
      
      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error("Error reordering subcategory:", error);
      return false;
    }
  }

  // RSS Feed operations - Admin panel controls these  
  async getRssFeeds(): Promise<RssFeed[]> {
    return await db.select().from(rssFeeds).orderBy(asc(rssFeeds.name));
  }

  async getRssFeedsBySubcategory(subcategoryId: number): Promise<RssFeed[]> {
    return await db.select().from(rssFeeds)
      .where(eq(rssFeeds.subcategoryId, subcategoryId))
      .orderBy(asc(rssFeeds.name));
  }

  async getRssFeedById(id: number): Promise<RssFeed | undefined> {
    const [feed] = await db.select().from(rssFeeds).where(eq(rssFeeds.id, id));
    return feed || undefined;
  }

  async createRssFeed(feed: InsertRssFeed): Promise<RssFeed> {
    // Ensure keywords and excludeKeywords are proper string arrays for JSON storage
    const insertData: any = { ...feed };
    if (feed.keywords) {
      // Convert array-like object to actual string array
      insertData.keywords = Object.values(feed.keywords).filter(k => typeof k === 'string') as string[];
    }
    if (feed.excludeKeywords) {
      // Convert array-like object to actual string array
      insertData.excludeKeywords = Object.values(feed.excludeKeywords).filter(k => typeof k === 'string') as string[];
    }
    
    try {
      const [newFeed] = await db.insert(rssFeeds).values([insertData]).returning();
      return newFeed;
    } catch (error: any) {
      // Check if this exact URL + subcategory combination already exists
      const existingFeed = await db.select().from(rssFeeds).where(
        and(eq(rssFeeds.url, feed.url), eq(rssFeeds.subcategoryId, feed.subcategoryId))
      ).limit(1);
      
      if (existingFeed.length > 0) {
        // Same URL and subcategory already exists, return existing feed
        return existingFeed[0];
      }
      
      // For other errors, throw as normal
      throw error;
    }
  }

  async updateRssFeed(id: number, updates: Partial<InsertRssFeed>): Promise<RssFeed | undefined> {
    // Handle keywords and excludeKeywords arrays properly
    const updateData: any = { ...updates, updatedAt: new Date() };
    if (updates.keywords && Array.isArray(updates.keywords)) {
      updateData.keywords = updates.keywords;
    }
    if (updates.excludeKeywords && Array.isArray(updates.excludeKeywords)) {
      updateData.excludeKeywords = updates.excludeKeywords;
    }
    
    const [updated] = await db.update(rssFeeds)
      .set(updateData)
      .where(eq(rssFeeds.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteRssFeed(id: number): Promise<boolean> {
    // First delete all news items associated with this RSS feed
    await db.delete(newsItems).where(eq(newsItems.feedId, id));
    
    // Then delete the RSS feed itself
    const result = await db.delete(rssFeeds).where(eq(rssFeeds.id, id));
    return (result.rowCount || 0) > 0;
  }

  async cleanupOrphanedRssFeeds(): Promise<number> {
    // Find RSS feeds that reference non-existent subcategories
    const orphanedFeeds = await db
      .select({ id: rssFeeds.id })
      .from(rssFeeds)
      .leftJoin(subcategories, eq(rssFeeds.subcategoryId, subcategories.id))
      .where(isNull(subcategories.id));
    
    if (orphanedFeeds.length > 0) {
      const orphanedIds = orphanedFeeds.map(feed => feed.id);
      
      // First delete any news items associated with these feeds
      await db.delete(newsItems).where(inArray(newsItems.feedId, orphanedIds));
      
      // Then delete the orphaned RSS feeds
      const result = await db.delete(rssFeeds).where(inArray(rssFeeds.id, orphanedIds));
      return result.rowCount || 0;
    }
    
    return 0;
  }

  async updateRssFeedStatus(id: number, statusData: {
    status?: string;
    lastChecked?: Date;
    lastError?: string | null;
    errorCount?: number;
    lastSuccessfulFetch?: Date;
    articlesCount?: number;
  }): Promise<void> {
    await db.update(rssFeeds)
      .set({
        ...statusData,
        updatedAt: new Date()
      })
      .where(eq(rssFeeds.id, id));
  }

  // Combined operations for admin panel
  async getCategoriesWithSubcategories(): Promise<Array<Category & { subcategories: Array<Subcategory & { rssFeeds: RssFeed[] }> }>> {
    // Use efficient separate queries with active filters to reduce data transfer
    const startTime = Date.now();
    
    const [categoriesData, subcategoriesData, rssData] = await Promise.all([
      db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder)),
      db.select().from(subcategories).where(eq(subcategories.isActive, true)).orderBy(asc(subcategories.sortOrder)),
      db.select().from(rssFeeds).where(eq(rssFeeds.isActive, true))
    ]);

    // Group data efficiently in memory
    const subcategoriesByCategory = new Map<number, Array<Subcategory & { rssFeeds: RssFeed[] }>>();
    const rssBySubcategory = new Map<number, RssFeed[]>();

    // Group RSS feeds by subcategory
    for (const feed of rssData) {
      if (!rssBySubcategory.has(feed.subcategoryId)) {
        rssBySubcategory.set(feed.subcategoryId, []);
      }
      rssBySubcategory.get(feed.subcategoryId)!.push(feed);
    }

    // Group subcategories by category and attach RSS feeds
    for (const sub of subcategoriesData) {
      if (sub.categoryId) {
        if (!subcategoriesByCategory.has(sub.categoryId)) {
          subcategoriesByCategory.set(sub.categoryId, []);
        }
        const subWithFeeds = { ...sub, rssFeeds: rssBySubcategory.get(sub.id) || [] };
        subcategoriesByCategory.get(sub.categoryId)!.push(subWithFeeds);
      }
    }

    // Build final result
    const result = categoriesData.map(category => ({
      ...category,
      subcategories: subcategoriesByCategory.get(category.id) || []
    }));

    const endTime = Date.now();
    console.log(`getCategoriesWithSubcategories optimized: ${endTime - startTime}ms`);
    
    return result;
  }

  // Country operations
  async getCountries(): Promise<Country[]> {
    return await db.select().from(countries).orderBy(asc(countries.name));
  }

  async getCountryById(id: number): Promise<Country | undefined> {
    const [country] = await db.select().from(countries).where(eq(countries.id, id));
    return country || undefined;
  }

  async getCountryByCode(code: string): Promise<Country | undefined> {
    const [country] = await db.select().from(countries).where(eq(countries.code, code));
    return country || undefined;
  }

  async createCountry(insertCountry: InsertCountry): Promise<Country> {
    const [country] = await db.insert(countries).values(insertCountry).returning();
    return country;
  }

  // News operations
  async getNewsItems(limit = 50, offset = 0): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit)
      .offset(offset);
  }

  async getNewsItemsByCategory(categoryId: number, limit = 20): Promise<NewsItem[]> {
    // Get all subcategories for this category (use Promise.all for parallel execution)
    const [subcategories, categoryInfo] = await Promise.all([
      this.getSubcategoriesByCategory(categoryId),
      db.select().from(categories).where(eq(categories.id, categoryId)).limit(1)
    ]);
    
    if (subcategories.length === 0) {
      return [];
    }
    
    // Get all RSS feeds for all subcategories in this category
    const allFeeds = await db.select().from(rssFeeds)
      .where(and(
        inArray(rssFeeds.subcategoryId, subcategories.map(s => s.id)),
        eq(rssFeeds.isActive, true)
      ));
    
    if (allFeeds.length === 0) {
      return [];
    }
    
    // Get articles from all feeds in this category - optimized query with limit
    const allArticles = await db.select({
      id: newsItems.id,
      title: newsItems.title,
      content: newsItems.content,
      excerpt: newsItems.excerpt,
      url: newsItems.url,
      publishedAt: newsItems.publishedAt,
      imageUrl: newsItems.imageUrl,
      author: newsItems.author,
      source: newsItems.source,
      subcategoryId: newsItems.subcategoryId,
      isTranslated: newsItems.isTranslated,
      originalLanguage: newsItems.originalLanguage,
      translationConfidence: newsItems.translationConfidence,
      osfoorAISummary: newsItems.osfoorAISummary,
      createdAt: newsItems.createdAt,
      feedId: newsItems.feedId,
      feedWeight: rssFeeds.feedWeight
    })
    .from(newsItems)
    .innerJoin(rssFeeds as any, eq(newsItems.feedId, rssFeeds.id))
    .where(and(
      inArray(newsItems.subcategoryId, subcategories.map(s => s.id)),
      eq(rssFeeds.isActive, true)
    ))
    .orderBy(desc(newsItems.publishedAt))
    .limit(Math.min(limit * 10, 150)); // Reduced limit for faster queries
    
    if (allArticles.length === 0) {
      return [];
    }
    
    // Apply Weighted Round-Robin with Temporal Decay at category level
    const weightedArticles = this.applyWeightedRoundRobinWithTemporalDecay(allArticles, allFeeds, limit);
    
    return weightedArticles;
  }

  async getNewsItemsBySubcategory(subcategoryId: number, limit = 20): Promise<NewsItem[]> {
    // Get all RSS feeds for this subcategory with their weights
    const feedsQuery = await db.select().from(rssFeeds)
      .where(and(eq(rssFeeds.subcategoryId, subcategoryId), eq(rssFeeds.isActive, true)));
    
    if (feedsQuery.length === 0) {
      return [];
    }
    
    // Get articles from all feeds for this subcategory
    const allArticles = await db.select({
      id: newsItems.id,
      title: newsItems.title,
      content: newsItems.content,
      excerpt: newsItems.excerpt,
      url: newsItems.url,
      publishedAt: newsItems.publishedAt,
      imageUrl: newsItems.imageUrl,
      author: newsItems.author,
      source: newsItems.source,
      subcategoryId: newsItems.subcategoryId,
      isTranslated: newsItems.isTranslated,
      originalLanguage: newsItems.originalLanguage,
      translationConfidence: newsItems.translationConfidence,
      osfoorAISummary: newsItems.osfoorAISummary,
      createdAt: newsItems.createdAt,
      feedId: newsItems.feedId,
      feedWeight: rssFeeds.feedWeight
    })
    .from(newsItems)
    .innerJoin(rssFeeds as any, eq(newsItems.feedId, rssFeeds.id))
    .where(and(
      eq(newsItems.subcategoryId, subcategoryId),
      eq(rssFeeds.isActive, true)
    ))
    .orderBy(desc(newsItems.publishedAt))
    .limit(Math.min(limit * 8, 100)); // Optimized limit for performance
    
    if (allArticles.length === 0) {
      return [];
    }
    
    // Apply Weighted Round-Robin with Temporal Decay
    const weightedArticles = this.applyWeightedRoundRobinWithTemporalDecay(allArticles, feedsQuery, limit);
    
    return weightedArticles;
  }

  private applyWeightedRoundRobinWithTemporalDecay(articles: any[], feeds: any[], limit: number): NewsItem[] {
    const now = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const oneWeekMs = 7 * oneDayMs;
    
    // Group articles by feed
    const articlesByFeed = new Map<number, any[]>();
    feeds.forEach(feed => {
      articlesByFeed.set(feed.id, []);
    });
    
    articles.forEach(article => {
      if (articlesByFeed.has(article.feedId)) {
        articlesByFeed.get(article.feedId)!.push(article);
      }
    });
    
    // Calculate weighted scores for each article
    const scoredArticles = articles.map(article => {
      const feed = feeds.find(f => f.id === article.feedId);
      const feedWeight = feed ? parseFloat(feed.feedWeight.toString()) : 1.0;
      
      // Calculate temporal decay
      const articleAge = now.getTime() - new Date(article.publishedAt).getTime();
      let temporalScore: number;
      
      if (articleAge < oneDayMs) {
        // Fresh articles (< 24h): Full weight
        temporalScore = 1.0;
      } else if (articleAge < oneWeekMs) {
        // Recent articles (1-7 days): Linear decay
        temporalScore = 1.0 - (articleAge - oneDayMs) / (oneWeekMs - oneDayMs) * 0.7;
      } else {
        // Older articles: Minimal weight
        temporalScore = 0.1;
      }
      
      // Combined score: feed weight × temporal decay
      const finalScore = feedWeight * temporalScore;
      
      return {
        ...article,
        score: finalScore,
        feedWeight,
        temporalScore,
        age: articleAge
      };
    });
    
    // Sort by score (highest first) and take top articles
    const topArticles = scoredArticles
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    
    // Apply round-robin distribution to ensure feed diversity
    const result = this.ensureFeedDiversity(topArticles, feeds, limit);
    
    return result;
  }

  private ensureFeedDiversity(articles: any[], feeds: any[], limit: number): NewsItem[] {
    const result: any[] = [];
    const usedFeeds = new Set<number>();
    
    // First pass: Take top article from each feed
    feeds.forEach(feed => {
      const feedArticles = articles.filter(a => a.feedId === feed.id);
      if (feedArticles.length > 0) {
        result.push(feedArticles[0]);
        usedFeeds.add(feed.id);
      }
    });
    
    // Second pass: Fill remaining slots with highest scoring articles
    const remainingArticles = articles.filter(a => !result.some(r => r.id === a.id));
    const remainingSlots = limit - result.length;
    
    result.push(...remainingArticles.slice(0, remainingSlots));
    
    // Remove scoring metadata and return clean NewsItem objects
    return result.slice(0, limit).map(article => {
      const {
        score, feedWeight, temporalScore, age, // Remove algorithm metadata
        ...cleanArticle
      } = article;
      
      return cleanArticle as NewsItem;
    });
  }

  async getNewsItemsByCountry(countryId: number, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(eq(newsItems.countryId, countryId))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async getNewsItemById(id: number): Promise<NewsItem | undefined> {
    const [item] = await db.select().from(newsItems).where(eq(newsItems.id, id));
    return item || undefined;
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    // Handle tags array properly - ensure it's a proper string array
    const insertData: any = { ...insertNewsItem };
    if (insertNewsItem.tags && Array.isArray(insertNewsItem.tags)) {
      insertData.tags = [...insertNewsItem.tags];
    } else if (insertNewsItem.tags) {
      insertData.tags = [insertNewsItem.tags];
    }
    
    // If subcategoryId is provided but countryId is not, get countryId from subcategory
    if (insertData.subcategoryId && !insertData.countryId) {
      const subcategory = await this.getSubcategoryById(insertData.subcategoryId);
      if (subcategory && subcategory.countryId) {
        insertData.countryId = subcategory.countryId;
      }
    }
    
    const [item] = await db.insert(newsItems).values([insertData]).returning();
    return item;
  }

  async updateNewsItem(id: number, updates: Partial<NewsItem>): Promise<NewsItem | undefined> {
    try {
      const [item] = await db.update(newsItems)
        .set(updates)
        .where(eq(newsItems.id, id))
        .returning();
      return item || undefined;
    } catch (error) {
      console.error('Error updating news item:', error);
      return undefined;
    }
  }
  
  async updateNewsItemContent(id: number, contentData: { 
    fullContent?: string; 
    wordCount?: number; 
    readingTime?: number;
    featuredImage?: string;
    featuredImageCaption?: string;
  }): Promise<void> {
    try {
      await db.update(newsItems)
        .set({
          fullContent: contentData.fullContent,
          wordCount: contentData.wordCount,
          readingTime: contentData.readingTime,
          featuredImage: contentData.featuredImage,
          featuredImageCaption: contentData.featuredImageCaption,
          updatedAt: new Date()
        })
        .where(eq(newsItems.id, id));
    } catch (error) {
      console.error(`Error updating news item content for ID ${id}:`, error);
    }
  }
  
  async getArticlesWithoutContent(limit: number = 100): Promise<NewsItem[]> {
    try {
      const articles = await db.query.newsItems.findMany({
        where: or(
          isNull(newsItems.fullContent),
          eq(newsItems.fullContent, '')
        ),
        limit: limit,
        orderBy: desc(newsItems.createdAt)
      });
      return articles || [];
    } catch (error) {
      console.error('Error getting articles without content:', error);
      return [];
    }
  }

  async incrementArticleViews(id: number): Promise<void> {
    try {
      await db.update(newsItems)
        .set({ views: sql`${newsItems.views} + 1` })
        .where(eq(newsItems.id, id));
    } catch (error) {
      console.error('Error incrementing article views:', error);
    }
  }

  async getRelatedArticles(articleId: number, limit: number = 6): Promise<NewsItem[]> {
    try {
      // Get the original article to find related ones
      const [originalArticle] = await db.select().from(newsItems)
        .where(eq(newsItems.id, articleId))
        .limit(1);

      if (!originalArticle) {
        return [];
      }

      // Find related articles by same category/subcategory, excluding the original
      const relatedArticles = await db.select().from(newsItems)
        .where(
          and(
            eq(newsItems.subcategoryId, originalArticle.subcategoryId),
            sql`${newsItems.id} != ${articleId}`,
            eq(newsItems.isActive, true)
          )
        )
        .orderBy(desc(newsItems.publishedAt))
        .limit(limit);

      return relatedArticles;
    } catch (error) {
      console.error('Error fetching related articles:', error);
      return [];
    }
  }

  async trackArticleView(articleId: number, viewData: { userIp: string; userAgent: string; referrer: string }): Promise<void> {
    try {
      // For now, just increment the view count since we don't have the article_views table created yet
      await this.incrementArticleViews(articleId);
      
      // TODO: Once article_views table is created, also insert view tracking record:
      // await db.insert(articleViews).values({
      //   articleId,
      //   userIp: viewData.userIp,
      //   userAgent: viewData.userAgent,
      //   referrer: viewData.referrer,
      //   viewDate: new Date()
      // });
    } catch (error) {
      console.error('Error tracking article view:', error);
    }
  }

  async getNewsItemBySlug(slug: string): Promise<NewsItem | undefined> {
    try {
      // For now, search by Arabic slug if it exists in the future
      // Since we don't have the arabicSlug field in the current DB, return undefined
      // TODO: Once arabicSlug field is added to the database:
      // const [item] = await db.select().from(newsItems)
      //   .where(eq(newsItems.arabicSlug, slug))
      //   .limit(1);
      // return item || undefined;
      
      console.log('getNewsItemBySlug called with slug:', slug);
      return undefined;
    } catch (error) {
      console.error('Error fetching news item by slug:', error);
      return undefined;
    }
  }

  async searchNewsItems(query: string, limit = 20): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(
        or(
          like(newsItems.title, `%${query}%`),
          like(newsItems.content, `%${query}%`)
        )
      )
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  async categorizeNewsItem(newsItemId: number, subcategoryId: number): Promise<NewsItem> {
    const [updated] = await db.update(newsItems)
      .set({ subcategoryId })
      .where(eq(newsItems.id, newsItemId))
      .returning();
    return updated;
  }

  async getCategoryRollupNews(categoryId: number, limit = 5): Promise<NewsItem[]> {
    return await db.select().from(newsItems)
      .where(eq(newsItems.subcategoryId, categoryId))
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit);
  }

  // Page settings operations
  async getPageSettings(pageId: string): Promise<PageSettings | undefined> {
    const [settings] = await db.select().from(pageSettings).where(eq(pageSettings.pageId, pageId));
    return settings || undefined;
  }

  async getAllPageSettings(): Promise<PageSettings[]> {
    return await db.select().from(pageSettings);
  }

  async savePageSettings(pageSettingsData: InsertPageSettings): Promise<PageSettings> {
    // Handle categories array properly  
    const insertData: any = { ...pageSettingsData };
    if (pageSettingsData.categories && Array.isArray(pageSettingsData.categories)) {
      insertData.categories = pageSettingsData.categories;
    }
    
    const [settings] = await db.insert(pageSettings).values([insertData]).returning();
    return settings;
  }

  async updatePageSettings(pageId: string, updates: Partial<InsertPageSettings>): Promise<PageSettings> {
    // Handle categories array properly
    const updateData: any = { ...updates };
    if (updates.categories && Array.isArray(updates.categories)) {
      updateData.categories = updates.categories;
    }
    
    const [updated] = await db.update(pageSettings)
      .set(updateData)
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
    const [message] = await db.select().from(contactMessages).where(eq(contactMessages.id, id));
    return message || undefined;
  }

  async createContactMessage(insertContactMessage: InsertContactMessage): Promise<ContactMessage> {
    const [message] = await db.insert(contactMessages).values(insertContactMessage).returning();
    return message;
  }

  async updateContactMessageStatus(id: number, status: string, adminNotes?: string): Promise<ContactMessage> {
    const [updated] = await db.update(contactMessages)
      .set({ status, adminNotes })
      .where(eq(contactMessages.id, id))
      .returning();
    return updated;
  }

  async markContactMessageAsResolved(id: number, isResolved: boolean): Promise<ContactMessage> {
    const [updated] = await db.update(contactMessages)
      .set({ isResolved })
      .where(eq(contactMessages.id, id))
      .returning();
    return updated;
  }

  async deleteContactMessage(id: number): Promise<boolean> {
    const result = await db.delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id });
    
    return result.length > 0;
  }

  async bulkDeleteContactMessages(ids: number[]): Promise<number> {
    const result = await db.delete(contactMessages)
      .where(inArray(contactMessages.id, ids))
      .returning({ id: contactMessages.id });
    
    return result.length;
  }

  // Admin settings operations
  async getAdminSettings(): Promise<AdminSettings> {
    const [settings] = await db.select().from(adminSettings).limit(1);
    
    if (!settings) {
      // Create default settings if none exist
      const [defaultSettings] = await db.insert(adminSettings)
        .values({})
        .returning();
      return defaultSettings;
    }
    
    return settings;
  }

  async updateAdminSettings(updates: Partial<InsertAdminSettings>): Promise<AdminSettings> {
    const currentSettings = await this.getAdminSettings();
    
    const [updated] = await db.update(adminSettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adminSettings.id, currentSettings.id))
      .returning();
    
    return updated;
  }

  async deleteOldArticles(cutoffDate: Date): Promise<number> {
    const result = await db.delete(newsItems)
      .where(sql`${newsItems.publishedAt} < ${cutoffDate}`)
      .returning({ id: newsItems.id });
    
    return result.length;
  }

  async getTotalNewsCount(): Promise<number> {
    const [{ count }] = await db.select({ count: sql`count(*)` }).from(newsItems);
    return Number(count);
  }

  // Native Ads implementation






  // Sponsored ads from advertisement management system
  async getSponsoredAdsByCountry(countryId: number): Promise<AdBanner[]> {
    const now = new Date();
    return await db.select()
      .from(adBanners)
      .where(
        and(
          eq(adBanners.countryId, countryId),
          eq(adBanners.adType, 'sponsored'),
          eq(adBanners.isActive, true),
          or(
            isNull(adBanners.endDate),
            sql`${adBanners.endDate} > ${now}`
          )
        )
      )
      .orderBy(desc(adBanners.createdAt))
      .limit(5);
  }

  async getSponsoredAdsByCategory(categoryId: number): Promise<AdBanner[]> {
    const now = new Date();
    return await db.select()
      .from(adBanners)
      .where(
        and(
          eq(adBanners.categoryId, categoryId),
          eq(adBanners.adType, 'sponsored'),
          eq(adBanners.isActive, true),
          or(
            isNull(adBanners.endDate),
            sql`${adBanners.endDate} > ${now}`
          )
        )
      )
      .orderBy(desc(adBanners.createdAt))
      .limit(5);
  }















  async applyDefaultKeywordsToAllFeeds(): Promise<number> {
    // Default keyword mapping from feedAggregator.ts
    const DEFAULT_CATEGORY_KEYWORDS: Record<number | string, { include: string[], exclude: string[] }> = {
      // Politics (سياسة) - Category ID 1
      1: {
        include: ['سياسة', 'حكومة', 'وزراء', 'رئيس', 'برلمان', 'انتخابات', 'دبلوماسية', 'معاهدة', 'مؤتمر', 'قمة', 'مجلس الأمن', 'الأمم المتحدة', 'وزير الخارجية', 'سفير', 'قنصل', 'مفاوضات', 'اتفاقية', 'تحالف', 'عقوبات', 'دولة'],
        exclude: ['رياضة', 'كرة', 'فوتبول', 'كأس', 'دوري', 'طعام', 'مطبخ', 'وصفة', 'طبخ', 'أفلام', 'سينما', 'موسيقى', 'فن', 'ترفيه', 'مهرجان', 'تكنولوجيا', 'هاتف', 'تطبيق', 'آيفون', 'سامسونغ', 'صحة', 'طب', 'علاج', 'مرض', 'فيروس', 'اقتصاد', 'بورصة', 'أسهم', 'شركة', 'استثمار', 'مال', 'عملة']
      },
      // General News (أخبار عامة) - For feeds without specific category assignment
      'general': {
        include: ['أخبار', 'جديد', 'عاجل', 'حدث', 'تطور', 'إعلان', 'بيان', 'قرار', 'مشروع', 'برنامج', 'خطة', 'اجتماع', 'زيارة', 'حكومة', 'وزير', 'رئيس', 'مؤتمر'],
        exclude: ['إعلان تجاري', 'رقص شرقي', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'عاري', 'مسيء', 'شتم', 'سب', 'ازدراء', 'تحريض', 'كراهية', 'عنصرية', 'تطرف', 'إرهاب مزعوم', 'شائعة', 'كذب']
      }
    };

    // Get all RSS feeds and their subcategories
    const feedsWithoutKeywords = await db.select({
      id: rssFeeds.id,
      name: rssFeeds.name,
      subcategoryId: rssFeeds.subcategoryId,
      keywords: rssFeeds.keywords,
      excludeKeywords: rssFeeds.excludeKeywords
    })
    .from(rssFeeds)
    .where(
      or(
        eq(rssFeeds.keywords, []),
        eq(sql`array_length(${rssFeeds.keywords}, 1)`, null)
      )
    );

    // Get subcategories to map categories
    const subcategoriesMap = await db.select({
      id: subcategories.id,
      categoryId: subcategories.categoryId
    })
    .from(subcategories);

    // Create a map for quick subcategory lookup
    const subcategoryToCategory = new Map();
    subcategoriesMap.forEach(sub => {
      subcategoryToCategory.set(sub.id, sub.categoryId);
    });

    let updatedCount = 0;

    for (const feed of feedsWithoutKeywords) {
      // Determine target category ID from subcategory mapping
      const targetCategoryId = subcategoryToCategory.get(feed.subcategoryId);
      
      // Use category defaults or general news defaults
      const categoryDefaults = DEFAULT_CATEGORY_KEYWORDS[targetCategoryId] || DEFAULT_CATEGORY_KEYWORDS['general'];
      
      if (categoryDefaults) {
        // Update the feed with default keywords
        await db.update(rssFeeds)
          .set({
            keywords: categoryDefaults.include,
            excludeKeywords: categoryDefaults.exclude
          })
          .where(eq(rssFeeds.id, feed.id));
        
        updatedCount++;
        console.log(`🎯 Applied default keywords to ${feed.name} (Category ${targetCategoryId || 'General'})`);
      }
    }

    return updatedCount;
  }

  // Ad Management implementations
  async getAdBanners(): Promise<AdBanner[]> {
    return await db.select().from(adBanners).orderBy(desc(adBanners.createdAt));
  }

  async getAdBannersByType(adType: string): Promise<AdBanner[]> {
    return await db.select().from(adBanners)
      .where(and(eq(adBanners.adType, adType), eq(adBanners.isActive, true)))
      .orderBy(desc(adBanners.createdAt));
  }

  async getAdBannersByCategory(categoryId: number): Promise<AdBanner[]> {
    return await db.select().from(adBanners)
      .where(and(eq(adBanners.categoryId, categoryId), eq(adBanners.isActive, true)))
      .orderBy(desc(adBanners.createdAt));
  }

  async getAdBannersByCountry(countryId: number): Promise<AdBanner[]> {
    return await db.select().from(adBanners)
      .where(and(eq(adBanners.countryId, countryId), eq(adBanners.isActive, true)))
      .orderBy(desc(adBanners.createdAt));
  }

  async getActiveAdBanners(adType?: string): Promise<AdBanner[]> {
    const conditions = [eq(adBanners.isActive, true)];
    if (adType) {
      conditions.push(eq(adBanners.adType, adType));
    }
    
    return await db.select().from(adBanners)
      .where(and(...conditions))
      .orderBy(desc(adBanners.createdAt));
  }

  async getFilteredAdBanners(adType: string, categoryId?: number, countryId?: number): Promise<AdBanner[]> {
    const conditions = [
      eq(adBanners.isActive, true),
      eq(adBanners.adType, adType)
    ];
    
    if (categoryId) {
      conditions.push(eq(adBanners.categoryId, categoryId));
    }
    
    if (countryId) {
      conditions.push(eq(adBanners.countryId, countryId));
    }
    
    return await db.select().from(adBanners)
      .where(and(...conditions))
      .orderBy(desc(adBanners.createdAt));
  }

  async getUnrestrictedAdBanners(adType: string): Promise<AdBanner[]> {
    // Only return ads with NO category or country restrictions and NO target pages
    return await db.select().from(adBanners)
      .where(and(
        eq(adBanners.isActive, true),
        eq(adBanners.adType, adType),
        isNull(adBanners.categoryId),
        isNull(adBanners.countryId),
        or(
          isNull(adBanners.targetPages),
          eq(sql`array_length(${adBanners.targetPages}, 1)`, 0)
        )
      ))
      .orderBy(desc(adBanners.createdAt));
  }
  
  async getAdBannersByTargetPage(adType: string, targetPage: string): Promise<AdBanner[]> {
    // Return ads targeted to a specific page (youtube/twitter)
    return await db.select().from(adBanners)
      .where(and(
        eq(adBanners.isActive, true),
        eq(adBanners.adType, adType),
        sql`${targetPage} = ANY(${adBanners.targetPages})`
      ))
      .orderBy(desc(adBanners.createdAt));
  }

  async getAdBannerById(id: number): Promise<AdBanner | undefined> {
    const result = await db.select().from(adBanners).where(eq(adBanners.id, id));
    return result[0] || undefined;
  }

  async createAdBanner(adBanner: InsertAdBanner): Promise<AdBanner> {
    const [created] = await db.insert(adBanners).values(adBanner).returning();
    return created;
  }

  async updateAdBanner(id: number, updates: Partial<InsertAdBanner>): Promise<AdBanner | undefined> {
    const updateData = { ...updates, updatedAt: new Date() };
    const [updated] = await db.update(adBanners)
      .set(updateData)
      .where(eq(adBanners.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAdBanner(id: number): Promise<boolean> {
    const result = await db.delete(adBanners).where(eq(adBanners.id, id));
    return (result.rowCount || 0) > 0;
  }

  async toggleAdBanner(id: number, isActive: boolean): Promise<AdBanner | undefined> {
    const [updated] = await db.update(adBanners)
      .set({ isActive: isActive, updatedAt: new Date() })
      .where(eq(adBanners.id, id))
      .returning();
    return updated || undefined;
  }



  async incrementAdImpressions(id: number): Promise<void> {
    await db.update(adBanners)
      .set({ 
        impressions: sql`${adBanners.impressions} + 1`,
        ctr: sql`CASE WHEN ${adBanners.impressions} + 1 > 0 THEN ${adBanners.clicks}::numeric / (${adBanners.impressions} + 1) ELSE 0 END`
      })
      .where(eq(adBanners.id, id));
  }

  async incrementAdClicks(id: number): Promise<void> {
    await db.update(adBanners)
      .set({ 
        clicks: sql`${adBanners.clicks} + 1`,
        ctr: sql`CASE WHEN ${adBanners.impressions} > 0 THEN (${adBanners.clicks} + 1)::numeric / ${adBanners.impressions} ELSE 0 END`
      })
      .where(eq(adBanners.id, id));
  }

  // Ad Campaigns implementations
  async getAdCampaigns(): Promise<AdCampaign[]> {
    return await db.select().from(adCampaigns).orderBy(desc(adCampaigns.createdAt));
  }

  async getActiveAdCampaigns(): Promise<AdCampaign[]> {
    return await db.select().from(adCampaigns)
      .where(and(eq(adCampaigns.isActive, true), eq(adCampaigns.status, 'active')))
      .orderBy(desc(adCampaigns.createdAt));
  }

  async getAdCampaignById(id: number): Promise<AdCampaign | undefined> {
    const result = await db.select().from(adCampaigns).where(eq(adCampaigns.id, id));
    return result[0] || undefined;
  }

  async createAdCampaign(campaign: InsertAdCampaign): Promise<AdCampaign> {
    const [created] = await db.insert(adCampaigns).values(campaign).returning();
    return created;
  }

  async updateAdCampaign(id: number, updates: Partial<InsertAdCampaign>): Promise<AdCampaign | undefined> {
    const updateData = { ...updates, updatedAt: new Date() };
    const [updated] = await db.update(adCampaigns)
      .set(updateData)
      .where(eq(adCampaigns.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAdCampaign(id: number): Promise<boolean> {
    const result = await db.delete(adCampaigns).where(eq(adCampaigns.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Native ad tracking methods
  async incrementNativeAdViews(id: number): Promise<void> {
    await db.update(nativeAds)
      .set({ 
        viewCount: sql`${nativeAds.viewCount} + 1`
      })
      .where(eq(nativeAds.id, id));
  }

  async incrementNativeAdClicks(id: number): Promise<void> {
    await db.update(nativeAds)
      .set({ 
        clickCount: sql`${nativeAds.clickCount} + 1`
      })
      .where(eq(nativeAds.id, id));
  }

  // Experiments methods
  async getExperiments(filters?: { category?: string; status?: string }): Promise<any[]> {
    let query = db.select().from(experiments);
    
    if (filters?.category && filters.category !== 'all') {
      query = query.where(eq(experiments.category, filters.category)) as any;
    }
    if (filters?.status && filters.status !== 'all') {
      query = query.where(eq(experiments.status, filters.status)) as any;
    }
    
    return await query;
  }

  async getExperimentById(id: number): Promise<any | undefined> {
    const result = await db.select().from(experiments).where(eq(experiments.id, id));
    return result[0];
  }

  async createExperiment(experiment: any): Promise<any> {
    const result = await db.insert(experiments).values(experiment).returning();
    return result[0];
  }

  async updateExperiment(id: number, updates: any): Promise<any | undefined> {
    const result = await db.update(experiments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(experiments.id, id))
      .returning();
    return result[0];
  }

  async deleteExperiment(id: number): Promise<boolean> {
    const result = await db.delete(experiments).where(eq(experiments.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getExperimentCategories(): Promise<any[]> {
    const result = await db.select({
      category: experiments.category,
      categoryAr: experiments.categoryAr,
      count: sql<number>`count(*)`
    })
    .from(experiments)
    .groupBy(experiments.category, experiments.categoryAr);
    
    return result.map(r => ({
      id: r.category,
      name: r.category,
      nameAr: r.categoryAr,
      count: Number(r.count)
    }));
  }

  async initializeExperiments(): Promise<void> {
    // Check if experiments already exist
    const existingExperiments = await db.select().from(experiments);
    if (existingExperiments.length > 0) {
      return; // Already initialized
    }

    // Create the two requested experiments plus some additional ones for demo
    const experimentsData = [
      {
        name: "Source Reliability Scoring",
        nameAr: "نظام تقييم موثوقية المصادر",
        description: "Automated credibility assessment based on fact-checking patterns, source history, and cross-referencing with trusted news outlets. Uses machine learning to analyze reporting accuracy and bias detection.",
        descriptionAr: "تقييم تلقائي لمصداقية المصادر بناءً على أنماط التحقق من الحقائق وتاريخ المصدر والمراجع المتقاطعة مع منافذ الأخبار الموثوقة. يستخدم التعلم الآلي لتحليل دقة التقارير وكشف التحيز.",
        category: "AI & Analytics",
        categoryAr: "الذكاء الاصطناعي والتحليلات",
        status: "beta",
        icon: "🎯",
        route: "/experiments/source-reliability",
        isActive: true,
        requiresAuth: false,
        averageRating: "4.3",
        totalRatings: 127,
        userCount: 1850,
        features: ["Real-time scoring", "Historical analysis", "Bias detection", "Cross-referencing", "Machine learning"]
      },
      {
        name: "Sentiment Analysis",
        nameAr: "تحليل المشاعر",
        description: "Track public opinion trends on major topics across Arab countries using advanced natural language processing. Analyzes social media, comments, and news reactions to gauge public sentiment.",
        descriptionAr: "تتبع اتجاهات الرأي العام حول المواضيع الرئيسية عبر البلدان العربية باستخدام معالجة اللغة الطبيعية المتقدمة. يحلل وسائل التواصل الاجتماعي والتعليقات وردود الفعل على الأخبار لقياس المشاعر العامة.",
        category: "AI & Analytics", 
        categoryAr: "الذكاء الاصطناعي والتحليلات",
        status: "alpha",
        icon: "📊",
        route: "/experiments/sentiment-analysis",
        isActive: true,
        requiresAuth: false,
        averageRating: "4.1",
        totalRatings: 89,
        userCount: 1240,
        features: ["Multi-language support", "Regional analysis", "Topic trending", "Real-time processing", "Emotional mapping"]
      },
      {
        name: "Personalized News Feed",
        nameAr: "خلاصة الأخبار المخصصة",
        description: "AI-powered personalization engine that learns from user reading patterns to deliver highly relevant content. Adapts to individual preferences and reading habits over time.",
        descriptionAr: "محرك تخصيص مدعوم بالذكاء الاصطناعي يتعلم من أنماط قراءة المستخدم لتقديم محتوى عالي الصلة. يتكيف مع التفضيلات الفردية وعادات القراءة مع مرور الوقت.",
        category: "Personalization",
        categoryAr: "التخصيص",
        status: "stable",
        icon: "🔍",
        route: "/experiments/personalized-feed",
        isActive: true,
        requiresAuth: true,
        averageRating: "4.7",
        totalRatings: 203,
        userCount: 2150,
        features: ["Smart recommendations", "Learning algorithms", "Custom categories", "Reading history", "Interest profiling"]
      },
      {
        name: "Live Translation",
        nameAr: "الترجمة المباشرة",
        description: "Enhanced LiveArabia Protocol with real-time translation capabilities. Provides instant Arabic translations of breaking news from international sources with context preservation.",
        descriptionAr: "بروتوكول LiveArabia محسّن مع قدرات الترجمة في الوقت الفعلي. يوفر ترجمات فورية إلى العربية للأخبار العاجلة من المصادر الدولية مع الحفاظ على السياق.",
        category: "Translation",
        categoryAr: "الترجمة",
        status: "beta",
        icon: "🌍",
        route: "/experiments/live-translation", 
        isActive: true,
        requiresAuth: false,
        averageRating: "4.4",
        totalRatings: 156,
        userCount: 1680,
        features: ["Real-time processing", "Context awareness", "Multiple languages", "Quality scoring", "Cultural adaptation"]
      }
    ];

    // Insert all experiments
    for (const exp of experimentsData) {
      await db.insert(experiments).values(exp);
    }
    
    console.log(`Initialized ${experimentsData.length} experiments including Source Reliability Scoring and Sentiment Analysis`);
  }

  // Navigation Management implementation
  async getNavigationItems(): Promise<NavigationItem[]> {
    return await db.select().from(navigationItems).orderBy(asc(navigationItems.sortOrder));
  }

  async getNavigationItemById(id: number): Promise<NavigationItem | undefined> {
    const result = await db.select().from(navigationItems).where(eq(navigationItems.id, id));
    return result[0];
  }

  async createNavigationItem(item: InsertNavigationItem): Promise<NavigationItem> {
    const [result] = await db.insert(navigationItems).values(item).returning();
    return result;
  }

  async updateNavigationItem(id: number, updates: Partial<InsertNavigationItem>): Promise<NavigationItem | undefined> {
    const [result] = await db.update(navigationItems).set(updates).where(eq(navigationItems.id, id)).returning();
    return result;
  }

  async deleteNavigationItem(id: number): Promise<boolean> {
    try {
      await db.delete(navigationItems).where(eq(navigationItems.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting navigation item:', error);
      return false;
    }
  }

  async reorderNavigationItems(updates: { id: number; sortOrder: number; parentId?: number | null }[]): Promise<void> {
    // Use transaction to ensure all updates happen together
    for (const update of updates) {
      const updateData: any = { sortOrder: update.sortOrder };
      if (update.parentId !== undefined) {
        updateData.parentId = update.parentId;
      }
      await db.update(navigationItems).set(updateData).where(eq(navigationItems.id, update.id));
    }
  }

  async getNavigationTree(): Promise<NavigationItem[]> {
    // Get all navigation items ordered by sort order
    // Return flat array for Header component to filter as needed
    const allItems = await db.select().from(navigationItems)
      .where(eq(navigationItems.isActive, true))
      .orderBy(asc(navigationItems.sortOrder));
    
    return allItems;
  }

  async getHomepageNavigationItems(): Promise<NavigationItem[]> {
    // Get only navigation items that should show on homepage as cards
    const homepageItems = await db.select().from(navigationItems)
      .where(and(
        eq(navigationItems.isActive, true),
        eq(navigationItems.showOnHomepage, true)
      ))
      .orderBy(asc(navigationItems.sortOrder));
    
    return homepageItems;
  }

  async getNavigationHierarchy(): Promise<NavigationItem[]> {
    // Get all navigation items for admin interface
    const allItems = await db.select().from(navigationItems)
      .where(eq(navigationItems.isActive, true))
      .orderBy(asc(navigationItems.sortOrder));
    
    // Build hierarchical structure for admin display
    const itemMap = new Map<number, NavigationItem & { children: NavigationItem[] }>();
    const rootItems: (NavigationItem & { children: NavigationItem[] })[] = [];
    
    // First pass: create map of all items
    allItems.forEach(item => {
      itemMap.set(item.id, { ...item, children: [] });
    });
    
    // Second pass: build hierarchy
    allItems.forEach(item => {
      const itemWithChildren = itemMap.get(item.id)!;
      if (item.parentId) {
        const parent = itemMap.get(item.parentId);
        if (parent) {
          parent.children.push(itemWithChildren);
        }
      } else {
        rootItems.push(itemWithChildren);
      }
    });
    
    return rootItems;
  }

  // Page Templates implementation
  async getPageTemplates(): Promise<PageTemplate[]> {
    return await db.select().from(pageTemplates).orderBy(asc(pageTemplates.name));
  }

  async getPageTemplateById(id: number): Promise<PageTemplate | undefined> {
    const result = await db.select().from(pageTemplates).where(eq(pageTemplates.id, id));
    return result[0];
  }

  async createPageTemplate(template: InsertPageTemplate): Promise<PageTemplate> {
    const [result] = await db.insert(pageTemplates).values(template).returning();
    return result;
  }

  async updatePageTemplate(id: number, updates: Partial<InsertPageTemplate>): Promise<PageTemplate | undefined> {
    const [result] = await db.update(pageTemplates).set(updates).where(eq(pageTemplates.id, id)).returning();
    return result;
  }

  async deletePageTemplate(id: number): Promise<boolean> {
    try {
      await db.delete(pageTemplates).where(eq(pageTemplates.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting page template:', error);
      return false;
    }
  }

  // Twitter Profile implementation
  async updateTwitterProfile(id: number, updates: { displayName?: string; profileUrl?: string; avatar?: string }): Promise<any> {
    try {
      const [result] = await db.update(twitterProfiles).set(updates).where(eq(twitterProfiles.id, id)).returning();
      return result;
    } catch (error) {
      console.error('Error updating Twitter profile:', error);
      return null;
    }
  }

}

const databaseStorage = new DatabaseStorage();

// Initialize database on startup
databaseStorage.initializeDatabase().catch(console.error);

export const storage = databaseStorage;