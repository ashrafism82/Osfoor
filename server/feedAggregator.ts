import Parser from 'rss-parser';
import axios from 'axios';
import * as cron from 'node-cron';
import { storage } from './storage';
import { liveArabiaProtocol } from './liveArabiaProtocol';

interface FeedConfig {
  id: string;
  name: string;
  url: string;
  categoryId: number;
  subcategoryId?: number;
  countryId?: number;
  keywords?: string[];
  excludeKeywords?: string[];
  isActive: boolean;
  language: 'ar' | 'en';
}

// Enhanced Dual Keyword System Phase 2 - AI-based contextual filtering
const CATEGORY_CONTEXT_INDICATORS = {
  // Politics (سياسة) - Category ID 1
  1: {
    indicators: ['انتخابات', 'مؤتمر', 'قمة', 'دبلوماسية', 'معاهدة', 'اتفاقية', 'مجلس الأمن', 'الأمم المتحدة', 'وزير الخارجية', 'سفير', 'قنصل'],
    qualityFilters: ['إعلان تجاري', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'شائعة', 'كذب']
  },
  // Sports (رياضة) - Category ID 2  
  2: {
    indicators: ['مباراة', 'فريق', 'لاعب', 'هدف', 'تدريب', 'مدرب', 'بطولة', 'ملعب', 'أولمبياد', 'جري', 'سباحة'],
    qualityFilters: ['إعلان تجاري', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'شائعة', 'كذب']
  },
  // Technology (تكنولوجيا) - Category ID 3
  3: {
    indicators: ['كمبيوتر', 'انترنت', 'ذكي', 'رقمي', 'برمجة', 'ذكاء اصطناعي', 'روبوت', 'إلكتروني', 'شبكة', 'بيانات', 'أمان'],
    qualityFilters: ['إعلان تجاري', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'شائعة', 'كذب']
  },
  // General News (أخبار عامة) - For feeds without specific category assignment
  'general': {
    indicators: ['أخبار', 'جديد', 'عاجل', 'حدث', 'تطور', 'إعلان', 'بيان', 'قرار', 'مشروع', 'برنامج', 'خطة', 'اجتماع', 'زيارة'],
    qualityFilters: ['إعلان تجاري', 'رقص شرقي', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'عاري', 'مسيء', 'شتم', 'سب', 'ازدراء', 'تحريض', 'كراهية', 'عنصرية', 'تطرف', 'إرهاب مزعوم', 'شائعة', 'كذب']
  }
};

interface ParsedArticle {
  title: string;
  content?: string;
  excerpt?: string;
  url: string;
  publishedAt: Date;
  imageUrl?: string;
  author?: string;
  source: string;
  categoryId?: number;
  subcategoryId?: number;
  countryId?: number;
  language?: string;
  isTranslated?: boolean;
  originalTitle?: string;
  originalLanguage?: string;
  translationConfidence?: number;
  osfoorAISummary?: string;
}

class FeedAggregator {
  private parser: Parser;
  private feeds: FeedConfig[] = [];
  private lastUpdateTime: Map<string, Date> = new Map();
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {
    this.parser = new Parser({
      timeout: 10000,
      requestOptions: {
        headers: {
          'User-Agent': 'Osfoor News Aggregator/1.0 (https://osfoor.com)',
        },
      },
    });
  }

  static async create(): Promise<FeedAggregator> {
    const instance = new FeedAggregator();
    await instance.initialize();
    return instance;
  }

  private async initialize(): Promise<void> {
    try {
      console.log('Initializing FeedAggregator with proper async pattern...');
      await this.initializeFeeds();
      this.startScheduledUpdates();
      this.isInitialized = true;
      console.log('FeedAggregator initialization completed successfully');
    } catch (error) {
      console.error('FeedAggregator initialization failed:', error);
      throw error;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      if (!this.initializationPromise) {
        this.initializationPromise = this.initialize();
      }
      await this.initializationPromise;
    }
  }

  async initializeFeeds(): Promise<void> {
    try {
      console.log('🔄 Loading RSS feeds from database...');
      
      // Verify database connection first
      const existingFeeds = await storage.getRssFeeds();
      
      if (existingFeeds.length > 0) {
        console.log(`📡 Found ${existingFeeds.length} RSS feeds in database`);
        
        this.feeds = existingFeeds
          .filter(feed => feed.isActive) // Only load active feeds
          .map(feed => {
            const mappedFeed: FeedConfig = {
              id: feed.id.toString(),
              name: feed.name,
              url: feed.url,
              categoryId: 1, // Default, will be updated from subcategory
              subcategoryId: feed.subcategoryId || undefined,
              countryId: feed.countryId || undefined,
              keywords: feed.keywords || [],
              excludeKeywords: feed.excludeKeywords || [],
              isActive: feed.isActive || true,
              language: (feed.language || 'ar') as 'ar' | 'en'
            };
            
            console.log(`✅ Loaded feed: ${feed.name} (ID: ${feed.id}, Active: ${feed.isActive})`);
            return mappedFeed;
          });
        
        console.log(`🎯 Successfully loaded ${this.feeds.length} active feeds out of ${existingFeeds.length} total feeds`);
      } else {
        console.log('⚠️  No RSS feeds found in database. Please create feeds via admin panel.');
        this.feeds = [];
      }
      
    } catch (error) {
      console.error('❌ Error loading feeds from database:', error);
      this.feeds = [];
      
      // Retry initialization after delay
      console.log('🔄 Retrying feed initialization in 10 seconds...');
      setTimeout(() => {
        this.initializeFeeds().catch(console.error);
      }, 10000);
      
      throw error;
    }
  }

  private startScheduledUpdates() {
    if (this.feeds.length === 0) {
      console.log('No feeds loaded - skipping scheduled updates setup');
      return;
    }
    
    console.log(`Setting up scheduled updates for ${this.feeds.length} feeds (every 10 minutes)`);
    
    // Update feeds every 10 minutes for better freshness
    cron.schedule('*/10 * * * *', () => {
      console.log('🕐 Scheduled feed update triggered (10-minute cycle)');
      this.updateAllFeeds().catch((error) => {
        console.error('Scheduled feed update failed:', error);
      });
    });
    
    // Run initial update immediately after initialization
    setTimeout(() => {
      console.log('🚀 Running initial feed update after startup...');
      this.updateAllFeeds().catch((error) => {
        console.error('Initial feed update failed:', error);
      });
    }, 2000); // Shorter delay since we're already initialized
  }

  async updateAllFeeds(): Promise<void> {
    await this.ensureInitialized();
    
    console.log(`Updating all feeds for comprehensive news distribution... (${this.feeds.length} feeds loaded)`);
    
    const activeFeeds = this.feeds.filter(feed => feed.isActive);
    console.log(`Processing ${activeFeeds.length} active feeds out of ${this.feeds.length} total feeds`);
    
    if (activeFeeds.length === 0) {
      console.log('No active feeds found to update');
      return;
    }
    
    const updatePromises = activeFeeds.map(feed => this.updateFeed(feed));
    
    try {
      await Promise.allSettled(updatePromises);
      console.log(`Feed update cycle completed - processed ${activeFeeds.length} feeds`);
    } catch (error) {
      console.error('Error updating feeds:', error);
    }
  }

  private async updateFeed(feed: FeedConfig): Promise<void> {
    try {
      console.log(`Updating feed: ${feed.name}`);
      
      // Get the database RSS feed ID and keywords for filtering
      const dbFeeds = await storage.getRssFeeds();
      const dbFeed = dbFeeds.find(f => f.url === feed.url);
      const feedDbId = dbFeed?.id;
      
      // Enhanced Dual Keyword System Phase 2: AI-based contextual filtering
      if (dbFeed) {
        // Get the subcategory's category ID for contextual analysis
        let targetCategoryId = feed.categoryId;
        if (dbFeed.subcategoryId) {
          const subcategories = await storage.getSubcategories();
          const subcategory = subcategories.find(s => s.id === dbFeed.subcategoryId);
          if (subcategory?.categoryId) {
            targetCategoryId = subcategory.categoryId;
          }
        }
        
        // Update feed's category ID for AI-based filtering
        feed.categoryId = targetCategoryId;
        
        const categoryType = targetCategoryId ? `Category ${targetCategoryId}` : 'General News';
        console.log(`🤖 AI-based filtering for ${feed.name} (${categoryType}): Using contextual analysis instead of manual keywords`);
      }
      
      console.log(`Parsing RSS URL: ${feed.url}`);
      const response = await this.parser.parseURL(feed.url);
      console.log(`RSS response items count: ${response?.items?.length || 0}`);
      
      const articles = await this.parseArticles(response, feed);
      console.log(`Parsed articles count: ${articles.length} for ${feed.name} (AI-based contextual filtering applied)`);
      
      for (const article of articles) {
        console.log(`Saving article: ${article.title.substring(0, 50)}...`);
        await this.saveArticle(article, feedDbId, dbFeed);
      }
      
      // Update feed status as successful
      if (feedDbId) {
        await storage.updateRssFeedStatus(feedDbId, {
          status: 'active',
          lastChecked: new Date(),
          lastSuccessfulFetch: new Date(),
          errorCount: 0,
          lastError: null,
          articlesCount: articles.length
        });
      }
      
      this.lastUpdateTime.set(feed.id, new Date());
      console.log(`Successfully updated ${feed.name}: ${articles.length} articles (AI-based contextual filtering)`);
      
    } catch (error: any) {
      console.error(`Error updating feed ${feed.name}:`, error.message);
      
      // Update feed status with error information
      const dbFeeds = await storage.getRssFeeds();
      const dbFeed = dbFeeds.find(f => f.url === feed.url);
      
      if (dbFeed?.id) {
        const status = error.message.includes('403') ? 'blocked' : 'error';
        const errorCount = (dbFeed.errorCount || 0) + 1;
        
        await storage.updateRssFeedStatus(dbFeed.id, {
          status,
          lastChecked: new Date(),
          lastError: error.message,
          errorCount
        });
        
        if (status === 'blocked') {
          console.log(`🚫 Feed ${feed.name} is BLOCKED (403 error) - website is preventing access`);
        } else {
          console.log(`⚠️ Feed ${feed.name} has ERROR: ${error.message}`);
        }
      }
    }
  }

  private async parseArticles(feedData: any, feedConfig: FeedConfig): Promise<ParsedArticle[]> {
    const articles: ParsedArticle[] = [];
    const fallbackArticles: ParsedArticle[] = [];
    
    if (!feedData.items || !Array.isArray(feedData.items)) {
      return articles;
    }
    
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
    
    for (const item of feedData.items.slice(0, 30)) { // Limit to 30 articles per feed
      try {
        if (!item.title || !item.link) continue;
        
        const publishedAt = item.pubDate ? new Date(item.pubDate) : new Date();
        const isFresh = publishedAt >= twentyFourHoursAgo;
        
        if (!isFresh) {
          console.log(`Old article from ${publishedAt.toLocaleString()}: ${item.title?.substring(0, 50)}...`);
        }
        
        const content = item.content || item.description || '';
        const excerpt = this.cleanText(item.description || content || '').substring(0, 300);
        
        // Clean and validate URL
        const cleanedUrl = this.cleanUrl(item.link);
        if (!cleanedUrl || !this.isValidUrl(cleanedUrl)) {
          console.log(`Skipping article with invalid URL: ${item.link}`);
          continue;
        }
        
        const article: ParsedArticle = {
          title: this.cleanText(item.title),
          content: this.cleanText(content),
          excerpt: excerpt,
          url: cleanedUrl,
          publishedAt,
          imageUrl: item.enclosure?.url || item.image?.url || undefined,
          author: item.author || item.creator || undefined,
          source: feedConfig.name,
          categoryId: feedConfig.categoryId,
          subcategoryId: feedConfig.subcategoryId,
          countryId: feedConfig.countryId
        };
        
        // Enhanced Dual Keyword System Phase 2 - AI-based contextual filtering
        let includeArticle = true;
        const articleTitle = article.title.toLowerCase();
        const articleContent = `${article.content || ''} ${article.excerpt || ''}`.toLowerCase();
        const articleText = `${articleTitle} ${articleContent}`;
        
        // AI-based contextual relevance analysis
        let relevanceScore = 0;
        let contextScore = 0;
        
        // Get category context indicators from the configuration
        const categoryConfig = CATEGORY_CONTEXT_INDICATORS[feedConfig.categoryId as keyof typeof CATEGORY_CONTEXT_INDICATORS] || CATEGORY_CONTEXT_INDICATORS['general'];
        
        // Phase 2: AI-based contextual analysis
        if (categoryConfig) {
          // Count contextual indicators in the article
          for (const indicator of categoryConfig.indicators) {
            const indicatorLower = indicator.toLowerCase();
            const titleMatches = (articleTitle.match(new RegExp(indicatorLower, 'g')) || []).length;
            const contentMatches = (articleContent.match(new RegExp(indicatorLower, 'g')) || []).length;
            
            if (titleMatches > 0 || contentMatches > 0) {
              // Weight title matches 3x more than content matches
              contextScore += (titleMatches * 3) + (contentMatches * 1);
            }
          }
          
          // Apply quality filters to exclude low-quality content
          for (const filter of categoryConfig.qualityFilters) {
            if (articleText.includes(filter.toLowerCase())) {
              console.log(`🚫 Quality filter triggered for "${article.title.substring(0, 50)}..." - contains: ${filter}`);
              includeArticle = false;
              break;
            }
          }
        }
        
        // Calculate total relevance score
        relevanceScore = contextScore;
        
        // For politics feeds, apply minimum relevance threshold
        if (includeArticle && feedConfig.categoryId === 1) {
          if (relevanceScore < 2) {
            console.log(`⚖️ Low relevance (${relevanceScore}) for politics: "${article.title.substring(0, 50)}..."`);
            includeArticle = false;
          } else {
            console.log(`✅ High relevance (${relevanceScore}) politics article: "${article.title.substring(0, 50)}..."`);
          }
        }
        
        // Phase 2: Enhanced quality filtering - avoid very short or low-quality content
        if (includeArticle) {
          if (article.title.length < 20) {
            console.log(`⚠️ Title too short: "${article.title}"`);
            includeArticle = false;
          } else if (!article.excerpt || article.excerpt.length < 30) {
            console.log(`⚠️ Insufficient content: "${article.title.substring(0, 50)}..."`);
            includeArticle = false;
          }
        }
        
        if (includeArticle) {
          // Phase 2: Add article priority metadata for better ranking
          const enhancedArticle = {
            ...article,
            relevanceScore: relevanceScore || 1,
            isFresh,
            priority: isFresh ? 'high' : 'low'
          };
          
          if (isFresh) {
            // Add to fresh articles (priority)
            articles.push(enhancedArticle);
          } else {
            // Add to fallback articles (in case no fresh content available)
            fallbackArticles.push(enhancedArticle);
          }
        }
        
      } catch (error) {
        console.error('Error parsing article:', error);
      }
    }
    
    // Phase 2: Advanced duplicate detection and relevance-based sorting
    const removeDuplicates = (articlesList: any[]) => {
      const seen = new Set();
      return articlesList.filter(article => {
        const normalizedTitle = article.title.toLowerCase().replace(/[^\w\s]/g, '').trim();
        if (seen.has(normalizedTitle)) {
          console.log(`🔄 Duplicate detected: "${article.title.substring(0, 50)}..."`);
          return false;
        }
        seen.add(normalizedTitle);
        return true;
      });
    };
    
    // Sort articles by relevance score for better quality
    let sortedArticles: any[] = [];
    try {
      sortedArticles = removeDuplicates(articles).sort((a, b) => {
        if (a.relevanceScore !== b.relevanceScore) {
          return (b.relevanceScore || 1) - (a.relevanceScore || 1);
        }
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });
    } catch (error) {
      console.log(`⚠️ Error in sorting articles for ${feedConfig.name}, using original order`);
      sortedArticles = articles;
    }
    
    // RSS Feed Fallback Rule: Never leave active feeds empty
    // If no fresh articles (24h rule), use latest 5 articles regardless of age and keyword restrictions
    if (sortedArticles.length === 0) {
      console.log(`⚠️ No fresh articles for ${feedConfig.name}, applying fallback rule...`);
      
      // For fallback, collect articles regardless of keyword filtering to ensure content availability
      const fallbackIgnoreKeywords: ParsedArticle[] = [];
      
      for (const item of feedData.items.slice(0, 10)) { // Latest 10 items
        try {
          if (!item.title || !item.link) continue;
          
          const publishedAt = item.pubDate ? new Date(item.pubDate) : new Date();
          const content = item.content || item.description || '';
          const excerpt = this.cleanText(item.description || content || '').substring(0, 300);
          
          const cleanedUrl = this.cleanUrl(item.link);
          if (!cleanedUrl || !this.isValidUrl(cleanedUrl)) continue;
          
          const article: ParsedArticle = {
            title: this.cleanText(item.title),
            content: this.cleanText(content),
            excerpt: excerpt,
            url: cleanedUrl,
            publishedAt,
            imageUrl: item.enclosure?.url || item.image?.url || undefined,
            author: item.author || item.creator || undefined,
            source: feedConfig.name,
            categoryId: feedConfig.categoryId,
            subcategoryId: feedConfig.subcategoryId,
            countryId: feedConfig.countryId
          };
          
          fallbackIgnoreKeywords.push(article);
          
          if (fallbackIgnoreKeywords.length >= 5) break; // Only need 5 for fallback
          
        } catch (error) {
          console.error('Error parsing fallback article:', error);
        }
      }
      
      if (fallbackIgnoreKeywords.length > 0) {
        console.log(`✅ Using ${fallbackIgnoreKeywords.length} fallback articles for ${feedConfig.name} (ignoring keyword restrictions to ensure content)`);
        return fallbackIgnoreKeywords;
      }
    }
    
    return sortedArticles.length > 0 ? sortedArticles : fallbackArticles;
  }

  private async saveArticle(article: ParsedArticle, feedId?: number, feedConfig?: any): Promise<void> {
    try {
      let processedArticle = article;

      // LiveArabia Protocol: Auto-translate English news sources
      // IMPORTANT: Skip translation completely if RSS feed language is set to Arabic
      const isArabicFeed = feedConfig?.language === 'ar';
      
      if (isArabicFeed) {
        console.log(`LiveArabia: Skipping translation for ${article.source} - RSS feed marked as Arabic language`);
        // No translation processing at all for Arabic feeds
      } else if (liveArabiaProtocol.isEnglishNews(article)) {
        try {
          const liveArabiaResult = await liveArabiaProtocol.processEnglishNews(article);
          processedArticle = liveArabiaResult; // Direct response, not wrapped
          
          console.log(`LiveArabia: Translated ${article.source} -> ${processedArticle.source}`);
        } catch (liveArabiaError: any) {
          console.warn('LiveArabia processing failed, using original:', liveArabiaError?.message || 'Unknown error');
          // Continue with original article if translation fails
        }
      }

      const articleData = {
        title: processedArticle.title,
        url: processedArticle.url,
        excerpt: processedArticle.excerpt,
        content: processedArticle.content,
        source: processedArticle.source,
        sourceUrl: processedArticle.url,
        author: processedArticle.author,
        imageUrl: processedArticle.imageUrl,

        subcategoryId: processedArticle.subcategoryId || 993, // Default to بي بي سي بالعربي subcategory if not specified
        countryId: processedArticle.countryId,
        feedId: feedId, // Track which RSS feed this article came from
        publishedAt: processedArticle.publishedAt,
        isActive: true,
        // LiveArabia metadata 
        language: processedArticle.language || 'ar',
        isTranslated: processedArticle.isTranslated || false,
        originalTitle: processedArticle.originalTitle, // Store original English title
        originalLanguage: processedArticle.originalLanguage,
        osfoorAISummary: processedArticle.osfoorAISummary,
        translationConfidence: processedArticle.translationConfidence ? processedArticle.translationConfidence.toString() : null
      };
      
      // Debug translated articles
      if (processedArticle.isTranslated) {
        console.log('DEBUG: Saving translated article:', {
          title: articleData.title?.substring(0, 50),
          originalLanguage: articleData.originalLanguage,
          isTranslated: articleData.isTranslated,
          translationConfidence: articleData.translationConfidence
        });
      }

      await storage.createNewsItem(articleData);
    } catch (error) {
      // Ignore duplicates, just continue
    }
  }

  private cleanText(text: string): string {
    if (!text) return '';
    
    // Remove HTML tags
    const withoutHtml = this.stripHtml(text);
    
    // Clean up whitespace and special characters
    return withoutHtml
      .replace(/\s+/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }

  private cleanUrl(url: string): string {
    if (!url) return '';
    
    // Remove HTML tags first
    let cleanedUrl = this.stripHtml(url);
    
    // Extract actual URL if it's wrapped in HTML anchor tags
    const anchorMatch = cleanedUrl.match(/href="([^"]+)"/);
    if (anchorMatch) {
      cleanedUrl = anchorMatch[1];
    }
    
    // Decode URL encoding step by step
    try {
      // First decode the outer URL encoding
      if (cleanedUrl.includes('%')) {
        cleanedUrl = decodeURIComponent(cleanedUrl);
        
        // If there's still encoding, decode again
        if (cleanedUrl.includes('%')) {
          cleanedUrl = decodeURIComponent(cleanedUrl);
        }
      }
    } catch (e) {
      // If decoding fails, use the original
    }
    
    // Remove any remaining HTML artifacts
    cleanedUrl = cleanedUrl.replace(/<[^>]*>/g, '');
    
    return cleanedUrl.trim();
  }

  private isValidUrl(url: string): boolean {
    if (!url) return false;
    
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '');
  }

  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  }

  async addFeed(feedConfig: Omit<FeedConfig, 'id'>): Promise<void> {
    const id = `custom-${Date.now()}`;
    const newFeed: FeedConfig = { ...feedConfig, id };
    this.feeds.push(newFeed);
    console.log(`Added new feed: ${newFeed.name}`);
  }

  async removeFeed(feedId: string): Promise<void> {
    this.feeds = this.feeds.filter(feed => feed.id !== feedId);
    console.log(`Removed feed: ${feedId}`);
  }

  async updateFeedStatus(feedId: string, isActive: boolean): Promise<void> {
    const feed = this.feeds.find(f => f.id === feedId);
    if (feed) {
      feed.isActive = isActive;
      console.log(`Updated feed ${feedId} status to: ${isActive ? 'active' : 'inactive'}`);
    }
  }

  async getFeeds(): Promise<FeedConfig[]> {
    await this.ensureInitialized();
    return this.feeds;
  }

  async getFeedStats(): Promise<any> {
    await this.ensureInitialized();
    
    const activeFeeds = this.feeds.filter(f => f.isActive).length;
    const totalFeeds = this.feeds.length;
    const lastUpdate = Math.max(...Array.from(this.lastUpdateTime.values()).map(d => d.getTime()));
    
    return {
      totalFeeds,
      activeFeeds,
      inactiveFeeds: totalFeeds - activeFeeds,
      lastUpdate: lastUpdate > 0 ? new Date(lastUpdate) : null,
      categoryCoverage: this.feeds.reduce((acc, feed) => {
        acc[feed.categoryId] = (acc[feed.categoryId] || 0) + 1;
        return acc;
      }, {} as Record<number, number>)
    };
  }

  async refreshFeeds(): Promise<void> {
    console.log('🔄 Manual feed refresh triggered...');
    await this.initializeFeeds();
    await this.updateAllFeeds();
  }

  async updateSingleFeed(feedId: number): Promise<void> {
    await this.ensureInitialized();
    
    console.log(`🔄 Manual refresh for feed ID: ${feedId}`);
    
    // Reload feeds to get the latest configuration
    await this.initializeFeeds();
    
    // Find and update the specific feed
    const feed = this.feeds.find(f => f.id === feedId.toString());
    if (feed && feed.isActive) {
      await this.updateFeed(feed);
      console.log(`✅ Feed ${feed.name} updated successfully`);
    } else {
      console.log(`⚠️ Feed with ID ${feedId} not found or inactive`);
    }
  }
}

// Export function to create feedAggregator instance using factory pattern
let feedAggregatorInstance: FeedAggregator | null = null;

export const feedAggregator = {
  getInstance: async (): Promise<FeedAggregator> => {
    if (!feedAggregatorInstance) {
      try {
        console.log('🏭 Creating FeedAggregator instance using factory pattern...');
        feedAggregatorInstance = await FeedAggregator.create();
        console.log('✅ FeedAggregator instance created and initialized successfully');
      } catch (error) {
        console.error('❌ Failed to create FeedAggregator instance:', error);
        throw error;
      }
    }
    return feedAggregatorInstance;
  },
  
  // Expose methods for backward compatibility (now async)
  async getFeeds() { 
    const instance = await this.getInstance();
    return instance.getFeeds();
  },
  
  async initializeFeeds() {
    const instance = await this.getInstance();
    return instance.initializeFeeds();
  },
  
  async updateAllFeeds() {
    const instance = await this.getInstance();
    return instance.updateAllFeeds();
  },
  
  async addFeed(feedConfig: Omit<FeedConfig, 'id'>) {
    const instance = await this.getInstance();
    return instance.addFeed(feedConfig);
  },
  
  async removeFeed(feedId: string) {
    const instance = await this.getInstance();
    return instance.removeFeed(feedId);
  },
  
  async updateFeedStatus(feedId: string, isActive: boolean) {
    const instance = await this.getInstance();
    return instance.updateFeedStatus(feedId, isActive);
  },
  
  getFeeds() {
    return feedAggregatorInstance?.getFeeds() || [];
  },
  
  getFeedStats() {
    return feedAggregatorInstance?.getFeedStats() || { totalFeeds: 0, activeFeeds: 0, inactiveFeeds: 0, lastUpdate: null, categoryCoverage: {} };
  },
  
  async refreshFeeds() {
    const instance = await this.getInstance();
    return instance.refreshFeeds();
  },
  
  async updateSingleFeed(feedId: number) {
    const instance = await this.getInstance();
    return instance.updateSingleFeed(feedId);
  }
};