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
      
      // Update feed config with keywords and exclude keywords from database
      if (dbFeed) {
        if (dbFeed.keywords) {
          feed.keywords = dbFeed.keywords;
        }
        if (dbFeed.excludeKeywords) {
          feed.excludeKeywords = dbFeed.excludeKeywords;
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
        
        // Apply Enhanced Dual Keyword Filtering
        let includeArticle = true;
        const articleText = `${article.title} ${article.content || ''} ${article.excerpt || ''}`.toLowerCase();
        
        // Step 1: Include Keywords Filter (must contain at least one if specified)
        if (feedConfig.keywords && feedConfig.keywords.length > 0) {
          const hasKeywordMatch = feedConfig.keywords.some(keyword => 
            articleText.includes(keyword.toLowerCase())
          );
          includeArticle = hasKeywordMatch;
        }
        
        // Step 2: Exclude Keywords Filter (must NOT contain any if specified)
        if (includeArticle && feedConfig.excludeKeywords && feedConfig.excludeKeywords.length > 0) {
          const hasExcludedKeyword = feedConfig.excludeKeywords.some(keyword => 
            articleText.includes(keyword.toLowerCase())
          );
          includeArticle = !hasExcludedKeyword;
          
          if (hasExcludedKeyword) {
            console.log(`🚫 Excluding article "${article.title.substring(0, 50)}..." - contains excluded keyword`);
          }
        }
        
        if (includeArticle) {
          if (isFresh) {
            // Add to fresh articles (priority)
            articles.push(article);
          } else {
            // Add to fallback articles (in case no fresh content available)
            fallbackArticles.push(article);
          }
        }
        
      } catch (error) {
        console.error('Error parsing article:', error);
      }
    }
    
    // RSS Feed Fallback Rule: Never leave active feeds empty
    // If no fresh articles (24h rule), use latest 5 articles regardless of age and keyword restrictions
    if (articles.length === 0) {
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
    
    return articles;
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