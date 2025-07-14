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

// Enhanced Dual Keyword System - Default filtering for all categories
const DEFAULT_CATEGORY_KEYWORDS = {
  // Politics (سياسة) - Category ID 1
  1: {
    include: ['سياسة', 'حكومة', 'وزراء', 'رئيس', 'برلمان', 'انتخابات', 'دبلوماسية', 'معاهدة', 'مؤتمر', 'قمة', 'مجلس الأمن', 'الأمم المتحدة', 'وزير الخارجية', 'سفير', 'قنصل', 'مفاوضات', 'اتفاقية', 'تحالف', 'عقوبات', 'دولة'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'كأس', 'دوري', 'طعام', 'مطبخ', 'وصفة', 'طبخ', 'أفلام', 'سينما', 'موسيقى', 'فن', 'ترفيه', 'مهرجان', 'تكنولوجيا', 'هاتف', 'تطبيق', 'آيفون', 'سامسونغ', 'صحة', 'طب', 'علاج', 'مرض', 'فيروس', 'اقتصاد', 'بورصة', 'أسهم', 'شركة', 'استثمار', 'مال', 'عملة']
  },
  // Sports (رياضة) - Category ID 2  
  2: {
    include: ['رياضة', 'كرة', 'فوتبول', 'كأس', 'دوري', 'مباراة', 'فريق', 'لاعب', 'هدف', 'تدريب', 'مدرب', 'بطولة', 'ملعب', 'أولمبياد', 'جري', 'سباحة', 'تنس', 'كرة السلة', 'كرة اليد', 'الكرة الطائرة'],
    exclude: ['سياسة', 'حكومة', 'وزراء', 'انتخابات', 'دبلوماسية', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'تكنولوجيا', 'هاتف', 'تطبيق', 'صحة', 'طب', 'علاج', 'اقتصاد', 'بورصة', 'أسهم', 'شركة']
  },
  // Technology (تكنولوجيا) - Category ID 3
  3: {
    include: ['تكنولوجيا', 'هاتف', 'تطبيق', 'آيفون', 'سامسونغ', 'كمبيوتر', 'انترنت', 'ذكي', 'رقمي', 'برمجة', 'ذكاء اصطناعي', 'روبوت', 'إلكتروني', 'شبكة', 'بيانات', 'أمان', 'حاسوب', 'لابتوب', 'جهاز', 'نظام'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'وزراء', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'صحة', 'طب', 'علاج', 'اقتصاد', 'بورصة']
  },
  // Business (أعمال) - Category ID 4
  4: {
    include: ['اقتصاد', 'بورصة', 'أسهم', 'شركة', 'استثمار', 'مال', 'عملة', 'تجارة', 'أعمال', 'صناعة', 'مصرف', 'بنك', 'تمويل', 'ربح', 'خسارة', 'مشروع', 'رأس المال', 'سوق', 'صرف', 'دولار'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'تكنولوجيا', 'هاتف', 'صحة', 'طب', 'علاج']
  },
  // Health (صحة) - Category ID 6
  6: {
    include: ['صحة', 'طب', 'علاج', 'مرض', 'فيروس', 'طبيب', 'مستشفى', 'دواء', 'عقار', 'جراحة', 'تطعيم', 'لقاح', 'وباء', 'عدوى', 'تشخيص', 'أعراض', 'مريض', 'عيادة', 'صيدلية', 'غذاء صحي'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'تكنولوجيا', 'هاتف', 'اقتصاد', 'بورصة']
  },
  // Culture (ثقافة) - Category ID 7
  7: {
    include: ['ثقافة', 'فن', 'أدب', 'كتاب', 'رواية', 'شعر', 'مسرح', 'معرض', 'متحف', 'تراث', 'حضارة', 'تاريخ', 'لغة', 'ترجمة', 'مؤلف', 'كاتب', 'شاعر', 'فنان', 'لوحة', 'نحت'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'تكنولوجيا', 'هاتف', 'تطبيق', 'اقتصاد', 'بورصة', 'صحة', 'طب']
  },
  // Science (علوم) - Category ID 8
  8: {
    include: ['علوم', 'علمي', 'بحث', 'دراسة', 'جامعة', 'باحث', 'اكتشاف', 'تجربة', 'مختبر', 'فيزياء', 'كيمياء', 'أحياء', 'رياضيات', 'فضاء', 'فلك', 'جغرافيا', 'علم النفس', 'طبيعة', 'بيئة', 'مناخ'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'تكنولوجيا', 'اقتصاد', 'بورصة']
  },
  // Religion (دين) - Category ID 9
  9: {
    include: ['دين', 'إسلام', 'مسيحية', 'يهودية', 'قرآن', 'إنجيل', 'توراة', 'مسجد', 'كنيسة', 'معبد', 'صلاة', 'عبادة', 'حج', 'رمضان', 'عيد', 'روحاني', 'إيمان', 'فقه', 'شريعة', 'رجل دين'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'طعام', 'مطبخ', 'أفلام', 'سينما', 'موسيقى', 'تكنولوجيا', 'اقتصاد', 'بورصة', 'صحة', 'طب']
  },
  // Entertainment (ترفيه) - Category ID 10
  10: {
    include: ['ترفيه', 'أفلام', 'سينما', 'موسيقى', 'مهرجان', 'حفل', 'نجم', 'ممثل', 'مخرج', 'مسلسل', 'برنامج', 'تلفزيون', 'إذاعة', 'غناء', 'رقص', 'كوميديا', 'دراما', 'مسرحية', 'عرض', 'جائزة'],
    exclude: ['رياضة', 'كرة', 'فوتبول', 'سياسة', 'حكومة', 'تكنولوجيا', 'هاتف', 'تطبيق', 'اقتصاد', 'بورصة', 'صحة', 'طب', 'علاج']
  },
  // General News (أخبار عامة) - For feeds without specific category assignment
  'general': {
    include: ['أخبار', 'جديد', 'عاجل', 'حدث', 'تطور', 'إعلان', 'بيان', 'قرار', 'مشروع', 'برنامج', 'خطة', 'اجتماع', 'زيارة', 'حكومة', 'وزير', 'رئيس', 'مؤتمر'],
    exclude: ['إعلان تجاري', 'رقص شرقي', 'فضائح', 'مثير', 'جنسي', 'إباحي', 'عاري', 'مسيء', 'شتم', 'سب', 'ازدراء', 'تحريض', 'كراهية', 'عنصرية', 'تطرف', 'إرهاب مزعوم', 'شائعة', 'كذب']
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
  originalLanguage?: string;
  translationConfidence?: number;
  osfoorAISummary?: string;
}

class FeedAggregator {
  private parser: Parser;
  private feeds: FeedConfig[] = [];
  private lastUpdateTime: Map<string, Date> = new Map();

  constructor() {
    this.parser = new Parser({
      timeout: 10000,
      requestOptions: {
        headers: {
          'User-Agent': 'Osfoor News Aggregator/1.0 (https://osfoor.com)',
        },
      },
    });
    
    this.initializeFeeds();
    this.startScheduledUpdates();
  }

  private async initializeFeeds() {
    try {
      console.log('Loading RSS feeds from admin panel configuration...');
      
      // Only load feeds that exist in database (created via admin panel)
      const existingFeeds = await storage.getRssFeeds();
      if (existingFeeds.length > 0) {
        console.log(`Loading ${existingFeeds.length} admin-controlled feeds from database...`);
        this.feeds = existingFeeds.map(feed => {
          const mappedFeed = {
            id: feed.id.toString(),
            name: feed.name,
            url: feed.url,
            categoryId: 1, // We'll get category from subcategory
            subcategoryId: feed.subcategoryId || undefined,
            countryId: feed.countryId || undefined,
            keywords: feed.keywords || [],
            excludeKeywords: feed.excludeKeywords || [],
            isActive: feed.isActive || true,
            language: (feed.language || 'ar') as 'ar' | 'en'
          };
          if (feed.subcategoryId) {
            console.log(`Feed ${feed.name} configured for subcategory: ${feed.subcategoryId}`);
          }
          return mappedFeed;
        });
        return;
      }
      
      console.log('No RSS feeds found. Please create feeds via the admin panel.');
      this.feeds = [];
      
      // Start initial update
      await this.updateAllFeeds();
      
    } catch (error) {
      console.error('Error initializing feeds:', error);
    }
  }

  private startScheduledUpdates() {
    // Update feeds every 10 minutes for better freshness
    cron.schedule('*/10 * * * *', () => {
      console.log('Starting scheduled feed update...');
      this.updateAllFeeds().catch(console.error);
    });
    
    // Run initial update immediately on startup
    setTimeout(() => {
      console.log('Running initial feed update...');
      this.updateAllFeeds().catch(console.error);
    }, 5000); // 5 second delay to ensure database is ready
  }

  async updateAllFeeds(): Promise<void> {
    console.log('Updating all feeds for comprehensive news distribution...');
    
    const updatePromises = this.feeds
      .filter(feed => feed.isActive)
      .map(feed => this.updateFeed(feed));
    
    try {
      await Promise.allSettled(updatePromises);
      console.log('Feed update cycle completed');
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
      
      // Enhanced Dual Keyword System: Apply keywords (admin-configured or category defaults)
      if (dbFeed) {
        // Get the subcategory's category ID for proper filtering
        let targetCategoryId = feed.categoryId;
        if (dbFeed.subcategoryId) {
          const subcategories = await storage.getSubcategories();
          const subcategory = subcategories.find(s => s.id === dbFeed.subcategoryId);
          if (subcategory?.categoryId) {
            targetCategoryId = subcategory.categoryId;
          }
        }
        
        // Use admin-configured keywords if available, otherwise use category defaults or general news defaults
        const categoryDefaults = DEFAULT_CATEGORY_KEYWORDS[targetCategoryId] || DEFAULT_CATEGORY_KEYWORDS['general'];
        
        feed.keywords = dbFeed.keywords && dbFeed.keywords.length > 0 
          ? dbFeed.keywords 
          : categoryDefaults?.include || [];
          
        feed.excludeKeywords = dbFeed.excludeKeywords && dbFeed.excludeKeywords.length > 0
          ? dbFeed.excludeKeywords
          : categoryDefaults?.exclude || [];
          
        const categoryType = targetCategoryId ? `Category ${targetCategoryId}` : 'General News';
        console.log(`🎯 Enhanced filtering for ${feed.name} (${categoryType}): Include [${feed.keywords.slice(0, 5).join(', ')}${feed.keywords.length > 5 ? '...' : ''}], Exclude [${feed.excludeKeywords.slice(0, 3).join(', ')}${feed.excludeKeywords.length > 3 ? '...' : ''}]`);
      } else {
        // Apply category defaults for feeds without database configuration
        const categoryDefaults = DEFAULT_CATEGORY_KEYWORDS[feed.categoryId];
        if (categoryDefaults) {
          feed.keywords = categoryDefaults.include;
          feed.excludeKeywords = categoryDefaults.exclude;
          console.log(`🎯 Default filtering for ${feed.name}: Category ${feed.categoryId} keywords applied`);
        }
      }
      
      console.log(`Parsing RSS URL: ${feed.url}`);
      const response = await this.parser.parseURL(feed.url);
      console.log(`RSS response items count: ${response?.items?.length || 0}`);
      
      const articles = await this.parseArticles(response, feed);
      console.log(`Parsed articles count: ${articles.length} for ${feed.name} (keywords: ${feed.keywords?.join(', ') || 'none'})`);
      
      for (const article of articles) {
        console.log(`Saving article: ${article.title.substring(0, 50)}...`);
        await this.saveArticle(article, feedDbId);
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
      console.log(`Successfully updated ${feed.name}: ${articles.length} articles (include: ${feed.keywords?.join(', ') || 'none'}, exclude: ${feed.excludeKeywords?.join(', ') || 'none'})`);
      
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
        
        // Enhanced Dual Keyword System Phase 2 - Advanced Content Filtering
        let includeArticle = true;
        const articleTitle = article.title.toLowerCase();
        const articleContent = `${article.content || ''} ${article.excerpt || ''}`.toLowerCase();
        const articleText = `${articleTitle} ${articleContent}`;
        
        // Phase 2 Enhancement: Relevance scoring with weighted keywords
        let relevanceScore = 0;
        let politicsRelevance = 0;
        
        // Step 1: Enhanced Include Keywords Filter with scoring
        if (feedConfig.keywords && feedConfig.keywords.length > 0) {
          let hasKeywordMatch = false;
          
          for (const keyword of feedConfig.keywords) {
            const keywordLower = keyword.toLowerCase();
            
            // Count matches in title (higher weight) and content
            const titleMatches = (articleTitle.match(new RegExp(keywordLower, 'g')) || []).length;
            const contentMatches = (articleContent.match(new RegExp(keywordLower, 'g')) || []).length;
            
            if (titleMatches > 0 || contentMatches > 0) {
              hasKeywordMatch = true;
              
              // Weight title matches 3x more than content matches
              relevanceScore += (titleMatches * 3) + (contentMatches * 1);
              
              // Special scoring for politics keywords
              if (['سياسة', 'حكومة', 'وزراء', 'رئيس', 'برلمان'].includes(keywordLower)) {
                politicsRelevance += titleMatches * 2 + contentMatches;
              }
            }
          }
          
          includeArticle = hasKeywordMatch;
        }
        
        // Step 2: Enhanced Exclude Keywords Filter with detailed logging
        if (includeArticle && feedConfig.excludeKeywords && feedConfig.excludeKeywords.length > 0) {
          let excludedKeywords: string[] = [];
          
          for (const keyword of feedConfig.excludeKeywords) {
            const keywordLower = keyword.toLowerCase();
            
            if (articleText.includes(keywordLower)) {
              excludedKeywords.push(keyword);
              includeArticle = false;
            }
          }
          
          if (excludedKeywords.length > 0) {
            console.log(`🚫 Excluding "${article.title.substring(0, 50)}..." - contains: ${excludedKeywords.join(', ')}`);
          }
        }
        
        // Phase 2: Advanced relevance analysis for politics feeds
        if (includeArticle && feedConfig.name.includes('سياسة')) {
          // Political context indicators
          const politicalIndicators = [
            'انتخابات', 'مؤتمر', 'قمة', 'دبلوماسية', 'معاهدة', 'اتفاقية',
            'مجلس الأمن', 'الأمم المتحدة', 'وزير الخارجية', 'سفير', 'قنصل'
          ];
          
          let contextScore = 0;
          for (const indicator of politicalIndicators) {
            if (articleText.includes(indicator)) {
              contextScore += 1;
            }
          }
          
          const totalRelevance = relevanceScore + contextScore;
          
          if (totalRelevance < 2) {
            console.log(`⚖️ Low relevance (${totalRelevance}) for politics: "${article.title.substring(0, 50)}..."`);
            includeArticle = false;
          } else {
            console.log(`✅ High relevance (${totalRelevance}) politics article: "${article.title.substring(0, 50)}..."`);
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
            politicsRelevance: politicsRelevance || 0,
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

  private async saveArticle(article: ParsedArticle, feedId?: number): Promise<void> {
    try {
      let processedArticle = article;

      // LiveArabia Protocol: Auto-translate English news sources
      if (liveArabiaProtocol.isEnglishNews(article)) {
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

  getFeeds(): FeedConfig[] {
    return this.feeds;
  }

  getFeedStats(): any {
    const activeFeeds = this.feeds.filter(f => f.isActive).length;
    const totalFeeds = this.feeds.length;
    const lastUpdate = Math.max(...Array.from(this.lastUpdateTime.values()).map(d => d.getTime()));
    
    return {
      totalFeeds,
      activeFeeds,
      inactiveFeeds: totalFeeds - activeFeeds,
      lastUpdate: lastUpdate ? new Date(lastUpdate) : null,
      categoryCoverage: this.feeds.reduce((acc, feed) => {
        acc[feed.categoryId] = (acc[feed.categoryId] || 0) + 1;
        return acc;
      }, {} as Record<number, number>)
    };
  }

  async refreshFeeds(): Promise<void> {
    console.log('Manual feed refresh triggered...');
    await this.initializeFeeds();
    await this.updateAllFeeds();
  }

  async updateSingleFeed(feedId: number): Promise<void> {
    console.log(`Manual refresh for feed ID: ${feedId}`);
    
    // Reload feeds to get the latest configuration
    await this.initializeFeeds();
    
    // Find and update the specific feed
    const feed = this.feeds.find(f => f.id === feedId.toString());
    if (feed && feed.isActive) {
      await this.updateFeed(feed);
      console.log(`Feed ${feed.name} updated successfully`);
    } else {
      console.log(`Feed with ID ${feedId} not found or inactive`);
    }
  }
}

export const feedAggregator = new FeedAggregator();