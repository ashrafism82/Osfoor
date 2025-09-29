import Parser from 'rss-parser';
import axios from 'axios';
import * as cron from 'node-cron';
import { storage } from './storage';
import { liveArabiaProtocol } from './liveArabiaProtocol';
import { ContentExtractor } from './contentExtractor';
import type { NewsItem } from '@shared/schema';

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

// Keyword filtering is now handled by rss.app feed configuration

interface ParsedArticle {
  title: string;
  content?: string;
  fullContent?: string;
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
  isFresh?: boolean;
  priority?: string;
}

class FeedAggregator {
  private parser: Parser;
  private feeds: FeedConfig[] = [];
  private lastUpdateTime: Map<string, Date> = new Map();
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;
  private contentExtractor: ContentExtractor;
  private extractionQueue: Set<number> = new Set(); // Track articles being extracted

  private constructor() {
    this.parser = new Parser({
      timeout: 10000,
      requestOptions: {
        headers: {
          'User-Agent': 'Osfoor News Aggregator/1.0 (https://osfoor.com)',
        },
      },
    });
    this.contentExtractor = new ContentExtractor();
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
      
      // Add retry logic for database connection issues
      let retryCount = 0;
      const maxRetries = 3;
      let existingFeeds: any[] = [];
      
      while (retryCount < maxRetries) {
        try {
          existingFeeds = await storage.getRssFeeds();
          break; // Success, exit retry loop
        } catch (dbError: any) {
          retryCount++;
          console.warn(`Database connection attempt ${retryCount}/${maxRetries} failed:`, dbError?.message || 'Unknown error');
          
          if (retryCount >= maxRetries) {
            throw dbError;
          }
          
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 2000 * retryCount));
        }
      }
      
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
      
    } catch (error: any) {
      console.error('❌ Error loading feeds from database:', error?.message || error);
      this.feeds = [];
      
      // For critical initialization failure, don't retry automatically
      // The server initialization will handle retries at a higher level
      if (error?.message?.includes('WebSocket') || error?.message?.includes('connection')) {
        console.log('🔄 Database connection issue detected, will be handled by server initialization retry');
      }
      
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

  /**
   * Extract content for articles that don't have fullContent yet
   */
  async extractMissingContent(limit: number = 100): Promise<void> {
    try {
      console.log(`🔍 Looking for articles without full content (limit: ${limit})...`);
      
      // Get articles without fullContent
      const articles = await storage.getArticlesWithoutContent(limit);
      
      if (articles.length === 0) {
        console.log('✅ All articles have full content!');
        return;
      }
      
      console.log(`📥 Found ${articles.length} articles needing content extraction`);
      
      // Process articles in parallel batches of 10
      const batchSize = 10;
      for (let i = 0; i < articles.length; i += batchSize) {
        const batch = articles.slice(i, i + batchSize);
        
        await Promise.all(batch.map(async (article: NewsItem) => {
          if (article.id && article.url) {
            try {
              console.log(`Extracting content for article ${article.id}: ${article.title?.substring(0, 50)}...`);
              
              // Use the ContentExtractor to get full article content
              const extractedContent = await this.contentExtractor.extractArticleContent(
                article.url, 
                article.content || undefined
              );
              
              if (extractedContent.fullContent && extractedContent.fullContent.length > 0) {
                // Update article with extracted content
                await storage.updateNewsItemContent(article.id, {
                  fullContent: extractedContent.fullContent,
                  wordCount: extractedContent.wordCount,
                  readingTime: extractedContent.readingTime,
                  featuredImage: extractedContent.featuredImage || undefined,
                  featuredImageCaption: extractedContent.featuredImageCaption || undefined
                });
                
                console.log(`✅ Extracted ${extractedContent.wordCount} words for article ${article.id} (${extractedContent.extractionMethod})`);
              } else if (article.content) {
                // Fallback to RSS content if extraction failed
                const wordCount = this.countWords(article.content);
                await storage.updateNewsItemContent(article.id, {
                  fullContent: article.content,
                  wordCount: wordCount,
                  readingTime: Math.ceil(wordCount / 200)
                });
                console.log(`📰 Used RSS content fallback for article ${article.id}`);
              }
            } catch (error: any) {
              console.error(`Failed to extract content for article ${article.id}:`, error?.message || error);
              
              // Apply RSS fallback on error
              if (article.content) {
                try {
                  const wordCount = this.countWords(article.content);
                  await storage.updateNewsItemContent(article.id, {
                    fullContent: article.content,
                    wordCount: wordCount,
                    readingTime: Math.ceil(wordCount / 200)
                  });
                  console.log(`📰 Applied RSS fallback after error for article ${article.id}`);
                } catch (fallbackError) {
                  console.error(`Failed to apply fallback for article ${article.id}:`, fallbackError);
                }
              }
            }
          }
        }));
        
        // Small delay between batches to avoid overwhelming servers
        if (i + batchSize < articles.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      console.log(`✅ Content extraction completed for ${articles.length} articles`);
    } catch (error) {
      console.error('Error in batch content extraction:', error);
    }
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
      
      // After updating feeds, extract content for articles that don't have it yet
      console.log('Starting background content extraction for articles...');
      this.extractMissingContent(50).then(() => {
        console.log('Background content extraction completed');
      }).catch(error => {
        console.error('Background content extraction failed:', error);
      });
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
      
      // RSS content filtering handled by rss.app configuration
      
      console.log(`Parsing RSS URL: ${feed.url}`);
      const response = await this.parser.parseURL(feed.url);
      console.log(`RSS response items count: ${response?.items?.length || 0}`);
      
      const articles = await this.parseArticles(response, feed);
      console.log(`Parsed articles count: ${articles.length} for ${feed.name} (RSS feed filtering handled by rss.app)`);
      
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
      console.log(`Successfully updated ${feed.name}: ${articles.length} articles (RSS filtering by rss.app)`);
      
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
        
        // RSS content should go to content field for summaries, NOT fullContent
        // fullContent should only be populated by actual article extraction
        const rssContent = item['content:encoded'] || item.contentEncoded || item.content || item.description || '';
        // Create a summary for listing pages (content field) - max 500 chars
        const summaryText = this.cleanText(item.description || item.summary || rssContent || '');
        const content = summaryText.substring(0, 500);
        const excerpt = summaryText.substring(0, 300);
        
        // Clean and validate URL
        const cleanedUrl = this.cleanUrl(item.link);
        if (!cleanedUrl || !this.isValidUrl(cleanedUrl)) {
          console.log(`Skipping article with invalid URL: ${item.link}`);
          continue;
        }
        
        const article: ParsedArticle = {
          title: this.cleanText(item.title),
          content: content,  // Summary for listing pages
          fullContent: undefined,  // fullContent should only come from article extraction, not RSS
          excerpt: excerpt,
          url: cleanedUrl,
          publishedAt,
          // Extract image from multiple possible RSS sources
          imageUrl: item.enclosure?.url || item.image?.url || item['media:thumbnail']?.$ ?.url || item['media:content']?.[0]?.$ ?.url || undefined,
          author: item.author || item.creator || undefined,
          source: feedConfig.name,
          categoryId: feedConfig.categoryId,
          subcategoryId: feedConfig.subcategoryId,
          countryId: feedConfig.countryId
        };
        
        // Basic quality filtering only - content filtering handled by rss.app
        let includeArticle = true;
        
        // Basic quality checks for valid content
        if (article.title.length < 10) {
          console.log(`⚠️ Title too short: "${article.title}"`);
          includeArticle = false;
        }
        
        if (includeArticle) {
          const enhancedArticle = {
            ...article,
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
    
    // Simple duplicate detection and chronological sorting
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
    
    // Sort articles by publication date (newest first)
    let sortedArticles: any[] = [];
    try {
      sortedArticles = removeDuplicates(articles).sort((a, b) => {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });
    } catch (error) {
      console.log(`⚠️ Error in sorting articles for ${feedConfig.name}, using original order`);
      sortedArticles = articles;
    }
    
    // RSS Feed Fallback Rule: Never leave active feeds empty
    // If no fresh articles (24h rule), use latest 5 articles regardless of age
    if (sortedArticles.length === 0) {
      console.log(`⚠️ No fresh articles for ${feedConfig.name}, applying fallback rule...`);
      
      // For fallback, collect recent articles regardless of age
      const fallbackArticles: ParsedArticle[] = [];
      
      for (const item of feedData.items.slice(0, 10)) { // Latest 10 items
        try {
          if (!item.title || !item.link) continue;
          
          const publishedAt = item.pubDate ? new Date(item.pubDate) : new Date();
          // RSS content should go to content field for summaries, NOT fullContent
          // fullContent should only be populated by actual article extraction
          const rssContent = item['content:encoded'] || item.contentEncoded || item.content || item.description || '';
          // Create a summary for listing pages (content field) - max 500 chars
          const summaryText = this.cleanText(item.description || item.summary || rssContent || '');
          const content = summaryText.substring(0, 500);
          const excerpt = summaryText.substring(0, 300);
          
          const cleanedUrl = this.cleanUrl(item.link);
          if (!cleanedUrl || !this.isValidUrl(cleanedUrl)) continue;
          
          const article: ParsedArticle = {
            title: this.cleanText(item.title),
            content: content,  // Summary for listing pages
            fullContent: undefined,  // fullContent should only come from article extraction, not RSS
            excerpt: excerpt,
            url: cleanedUrl,
            publishedAt,
            // Extract image from multiple possible RSS sources
          imageUrl: item.enclosure?.url || item.image?.url || item['media:thumbnail']?.$ ?.url || item['media:content']?.[0]?.$ ?.url || undefined,
            author: item.author || item.creator || undefined,
            source: feedConfig.name,
            categoryId: feedConfig.categoryId,
            subcategoryId: feedConfig.subcategoryId,
            countryId: feedConfig.countryId
          };
          
          // Basic quality check for fallback content
          if (article.title.length >= 10) {
            fallbackArticles.push({
              ...article,
              isFresh: false,
              priority: 'fallback'
            });
          }
          
          if (fallbackArticles.length >= 5) break; // Only need 5 for fallback
          
        } catch (error) {
          console.error('Error parsing fallback article:', error);
        }
      }
      
      if (fallbackArticles.length > 0) {
        console.log(`✅ Using ${fallbackArticles.length} fallback articles for ${feedConfig.name} (RSS Fallback Rule applied)`);
        return fallbackArticles;
      }
    }
    
    return sortedArticles;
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
        fullContent: undefined,  // Will be populated by content extraction below
        source: processedArticle.source,
        sourceUrl: processedArticle.url,
        author: processedArticle.author,
        imageUrl: processedArticle.imageUrl,

        subcategoryId: processedArticle.subcategoryId || 993, // Default to بي بي سي بالعربی subcategory if not specified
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

      // Save the article first with basic RSS data
      const savedArticle = await storage.createNewsItem(articleData);
      
      // Schedule content extraction asynchronously (non-blocking)
      // This ensures RSS aggregation stays fast while full content is extracted in background
      if (savedArticle && savedArticle.id && processedArticle.url) {
        console.log(`Saved article: ${savedArticle.title?.substring(0, 50)}...`);
        this.scheduleContentExtraction(savedArticle.id, processedArticle.url, processedArticle.content);
      }
      
    } catch (error: any) {
      // Log only non-duplicate errors
      if (!error?.message?.includes('duplicate') && !error?.message?.includes('unique')) {
        console.error('Error saving article:', error?.message || error);
      }
    }
  }

  /**
   * Schedule content extraction to run asynchronously
   * This allows RSS aggregation to complete quickly while full content is extracted in background
   */
  private async scheduleContentExtraction(articleId: number, url: string, rssContent?: string): Promise<void> {
    // Prevent duplicate extraction attempts
    if (this.extractionQueue.has(articleId)) {
      return;
    }
    
    this.extractionQueue.add(articleId);
    
    // Execute extraction asynchronously (non-blocking)
    setImmediate(async () => {
      try {
        console.log(`📥 Extracting full content for article ${articleId} from ${url}`);
        
        // Use the ContentExtractor to get full article content
        const extractedContent = await this.contentExtractor.extractArticleContent(url, rssContent);
        
        if (extractedContent.fullContent && extractedContent.fullContent.length > 0) {
          // Update article with extracted content
          await storage.updateNewsItemContent(articleId, {
            fullContent: extractedContent.fullContent,
            wordCount: extractedContent.wordCount,
            readingTime: extractedContent.readingTime,
            featuredImage: extractedContent.featuredImage || undefined,
            featuredImageCaption: extractedContent.featuredImageCaption || undefined
          });
          
          console.log(`✅ Extracted ${extractedContent.wordCount} words for article ${articleId} (${extractedContent.extractionMethod})`);
        } else if (rssContent) {
          // Fallback to RSS content if extraction failed
          const wordCount = this.countWords(rssContent);
          await storage.updateNewsItemContent(articleId, {
            fullContent: rssContent,
            wordCount: wordCount,
            readingTime: Math.ceil(wordCount / 200) // Arabic reading speed
          });
          console.log(`📰 Using RSS content fallback for article ${articleId} (${rssContent.length} chars)`);
        }
      } catch (error: any) {
        console.error(`Failed to extract content for article ${articleId}:`, error?.message || error);
        
        // If extraction fails completely, use RSS content as fallback
        if (rssContent) {
          try {
            const wordCount = this.countWords(rssContent);
            await storage.updateNewsItemContent(articleId, {
              fullContent: rssContent,
              wordCount: wordCount,
              readingTime: Math.ceil(wordCount / 200)
            });
            console.log(`📰 Applied RSS fallback after extraction error for article ${articleId}`);
          } catch (fallbackError) {
            console.error(`Failed to apply RSS fallback for article ${articleId}:`, fallbackError);
          }
        }
      } finally {
        this.extractionQueue.delete(articleId);
      }
    });
  }
  
  /**
   * Count words in text (used for fallback content)
   */
  private countWords(text: string): number {
    if (!text) return 0;
    // Remove HTML tags and count words
    const plainText = text.replace(/<[^>]*>/g, '').trim();
    const words = plainText.split(/\s+/).filter(word => word.length > 0);
    return words.length;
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