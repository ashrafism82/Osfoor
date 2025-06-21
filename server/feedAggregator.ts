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
  subcategoryId?: string;
  countryId?: number;
  keywords?: string[];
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
  subcategoryId?: string;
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
      // Get current categories and countries from database
      const categories = await storage.getCategories();
      const countries = await storage.getCountries();
      
      console.log('Setting up comprehensive news feeds for all pages...');
      
      // Check if feeds already exist in database
      const existingFeeds = await storage.getRssFeeds();
      if (existingFeeds.length > 0) {
        console.log(`Loading ${existingFeeds.length} existing feeds from database...`);
        this.feeds = existingFeeds.map(feed => {
          const mappedFeed = {
            id: feed.id.toString(),
            name: feed.name,
            url: feed.url,
            categoryId: feed.categoryId || 1,
            subcategoryId: feed.subcategoryId || undefined,
            countryId: feed.countryId || undefined,
            keywords: feed.keywords || [],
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
      
      // Create feeds that will populate ALL category and country pages using correct IDs
      const feedsToCreate = [
        // Politics News Category (ID: 1)
        {
          id: 'cnn-arabic-news',
          name: 'سي إن إن عربية - أخبار',
          url: 'https://arabic.cnn.com/rss',
          categoryId: 1,
          isActive: true,
          language: 'ar'
        },
        {
          id: 'bbc-arabic-news',
          name: 'بي بي سي عربي - أخبار',
          url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
          categoryId: 1,
          isActive: true,
          language: 'ar'
        },
        
        // Sports Category (ID: 2)
        {
          id: 'bbc-sports-arabic',
          name: 'بي بي سي رياضة',
          url: 'https://feeds.bbci.co.uk/arabic/sport/rss.xml',
          categoryId: 2,
          isActive: true,
          language: 'ar'
        },
        
        // Technology Category (ID: 3)
        {
          id: 'bbc-tech-arabic',
          name: 'بي بي سي تكنولوجيا',
          url: 'https://feeds.bbci.co.uk/arabic/sci_tech/rss.xml',
          categoryId: 3,
          isActive: true,
          language: 'ar'
        },
        
        // Business Category (ID: 4)
        {
          id: 'bbc-business-arabic',
          name: 'بي بي سي اقتصاد',
          url: 'https://feeds.bbci.co.uk/arabic/business/rss.xml',
          categoryId: 4,
          isActive: true,
          language: 'ar'
        },
        
        // Health Category (ID: 5)
        {
          id: 'bbc-health-arabic',
          name: 'بي بي سي صحة',
          url: 'https://feeds.bbci.co.uk/arabic/health/rss.xml',
          categoryId: 5,
          isActive: true,
          language: 'ar'
        },
        
        // Entertainment Category (ID: 6)
        {
          id: 'general-entertainment',
          name: 'أخبار الترفيه',
          url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
          categoryId: 6,
          isActive: true,
          language: 'ar'
        },
        
        // Religion Category (ID: 7)
        {
          id: 'religion-news',
          name: 'الأخبار الدينية',
          url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
          categoryId: 7,
          isActive: true,
          language: 'ar'
        },
        
        // Science Category (ID: 8)
        {
          id: 'science-news',
          name: 'أخبار العلوم',
          url: 'https://feeds.bbci.co.uk/arabic/sci_tech/rss.xml',
          categoryId: 8,
          isActive: true,
          language: 'ar'
        },
        
        // Culture Category (ID: 9)
        {
          id: 'culture-news',
          name: 'أخبار الثقافة',
          url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
          categoryId: 9,
          isActive: true,
          language: 'ar'
        }
      ];
      
      // Add country-specific feeds for all 22 Arab countries
      const countryFeeds = countries.map((country: any) => ({
        id: `country-${country.code.toLowerCase()}`,
        name: `أخبار ${country.nameAr}`,
        url: 'https://feeds.bbci.co.uk/arabic/middleeast/rss.xml',
        categoryId: categories.find(c => c.name === 'politics')?.id || 1,
        countryId: country.id,
        isActive: true,
        language: 'ar' as const
      }));
      
      const allFeeds = [...feedsToCreate, ...countryFeeds];
      
      // Save all feeds to database so they appear in admin panel
      console.log('Saving feeds to database for admin panel access...');
      for (const feed of allFeeds) {
        try {
          await storage.createRssFeed({
            name: feed.name,
            url: feed.url,
            categoryId: feed.categoryId,
            countryId: feed.countryId || undefined,
            isActive: feed.isActive,
            language: feed.language
          });
        } catch (error) {
          console.log(`Feed ${feed.name} already exists in database`);
        }
      }
      
      // Load feeds from database into memory
      const dbFeeds = await storage.getRssFeeds();
      this.feeds = dbFeeds.map(feed => ({
        id: feed.id.toString(),
        name: feed.name,
        url: feed.url,
        categoryId: feed.categoryId || 1,
        countryId: feed.countryId || undefined,
        isActive: feed.isActive || true,
        language: (feed.language || 'ar') as 'ar' | 'en'
      }));
      
      console.log(`Initialized ${this.feeds.length} feeds for comprehensive coverage across all ${categories.length} categories and ${countries.length} countries`);
      
      // Start initial update
      await this.updateAllFeeds();
      
    } catch (error) {
      console.error('Error initializing feeds:', error);
    }
  }

  private startScheduledUpdates() {
    // Update feeds every 30 minutes
    cron.schedule('*/30 * * * *', () => {
      console.log('Starting scheduled feed update...');
      this.updateAllFeeds().catch(console.error);
    });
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
      
      // Get the database RSS feed ID for tracking
      const dbFeeds = await storage.getRssFeeds();
      const dbFeed = dbFeeds.find(f => f.url === feed.url);
      const feedDbId = dbFeed?.id;
      
      const response = await this.parser.parseURL(feed.url);
      const articles = await this.parseArticles(response, feed);
      
      for (const article of articles) {
        await this.saveArticle(article, feedDbId);
      }
      
      this.lastUpdateTime.set(feed.id, new Date());
      console.log(`Successfully updated ${feed.name}: ${articles.length} articles`);
      
    } catch (error: any) {
      console.error(`Error updating feed ${feed.name}:`, error.message);
    }
  }

  private async parseArticles(feedData: any, feedConfig: FeedConfig): Promise<ParsedArticle[]> {
    const articles: ParsedArticle[] = [];
    
    if (!feedData.items || !Array.isArray(feedData.items)) {
      return articles;
    }
    
    for (const item of feedData.items.slice(0, 30)) { // Limit to 30 articles per feed
      try {
        if (!item.title || !item.link) continue;
        
        const publishedAt = item.pubDate ? new Date(item.pubDate) : new Date();
        const content = item.content || item.description || '';
        const excerpt = this.cleanText(item.description || content || '').substring(0, 300);
        
        const article: ParsedArticle = {
          title: this.cleanText(item.title),
          content: this.cleanText(content),
          excerpt: excerpt,
          url: item.link,
          publishedAt,
          imageUrl: item.enclosure?.url || item.image?.url || undefined,
          author: item.author || item.creator || undefined,
          source: feedConfig.name,
          categoryId: feedConfig.categoryId,
          subcategoryId: feedConfig.subcategoryId,
          countryId: feedConfig.countryId
        };
        
        // Apply keyword filtering if keywords are specified for this feed
        if (feedConfig.keywords && feedConfig.keywords.length > 0) {
          const articleText = `${article.title} ${article.content || ''} ${article.excerpt || ''}`.toLowerCase();
          const hasKeywordMatch = feedConfig.keywords.some(keyword => 
            articleText.includes(keyword.toLowerCase())
          );
          
          // Only include article if it matches at least one keyword
          if (hasKeywordMatch) {
            articles.push(article);
          }
        } else {
          // If no keywords specified, include all articles
          articles.push(article);
        }
        
      } catch (error) {
        console.error('Error parsing article:', error);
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
          processedArticle = liveArabiaResult.translatedArticle;
          
          console.log(`LiveArabia: Translated ${article.source} -> ${processedArticle.source}`);
        } catch (liveArabiaError) {
          console.warn('LiveArabia processing failed, using original:', liveArabiaError.message);
          // Continue with original article if translation fails
        }
      }

      await storage.createNewsItem({
        title: processedArticle.title,
        url: processedArticle.url,
        excerpt: processedArticle.excerpt,
        content: processedArticle.content,
        source: processedArticle.source,
        sourceUrl: processedArticle.url,
        author: processedArticle.author,
        imageUrl: processedArticle.imageUrl,
        categoryId: processedArticle.categoryId,
        subcategoryId: processedArticle.subcategoryId,
        countryId: processedArticle.countryId,
        feedId: feedId, // Track which RSS feed this article came from
        publishedAt: processedArticle.publishedAt,
        isActive: true,
        // LiveArabia metadata
        language: processedArticle.language || 'ar',
        isTranslated: processedArticle.isTranslated || false,
        originalLanguage: processedArticle.originalLanguage,
        osfoorAISummary: processedArticle.osfoorAISummary,
        translationConfidence: processedArticle.translationConfidence ? String(processedArticle.translationConfidence) : undefined
      });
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
}

export const feedAggregator = new FeedAggregator();