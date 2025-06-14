import Parser from 'rss-parser';
import axios from 'axios';
import * as cron from 'node-cron';
import { storage } from './storage';

interface FeedConfig {
  id: string;
  name: string;
  url: string;
  categoryId: number;
  countryId?: number;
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

  private initializeFeeds() {
    // Major Arabic news sources
    this.feeds = [
      // Al Jazeera Arabic - Fixed URL
      {
        id: 'aljazeera-ar',
        name: 'الجزيرة',
        url: 'https://www.aljazeera.net/rss/all.xml',
        categoryId: 1, // General news
        isActive: true,
        language: 'ar'
      },
      
      // BBC Arabic
      {
        id: 'bbc-arabic',
        name: 'بي بي سي عربي',
        url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
        categoryId: 1,
        isActive: true,
        language: 'ar'
      },
      
      // Al Arabiya
      {
        id: 'alarabiya',
        name: 'العربية',
        url: 'https://www.alarabiya.net/Services/RSSFeeds/rss.xml',
        categoryId: 1,
        isActive: true,
        language: 'ar'
      },
      
      // Sky News Arabia
      {
        id: 'skynews-arabia',
        name: 'سكاي نيوز عربية',
        url: 'https://www.skynewsarabia.com/rss',
        categoryId: 1,
        isActive: true,
        language: 'ar'
      },
      
      // CNN Arabic
      {
        id: 'cnn-arabic',
        name: 'سي إن إن عربية',
        url: 'https://arabic.cnn.com/rss',
        categoryId: 1,
        isActive: true,
        language: 'ar'
      },
      
      // Sports feeds
      {
        id: 'aljazeera-sports',
        name: 'الجزيرة رياضة',
        url: 'https://www.aljazeera.net/rss/sport.xml',
        categoryId: 2, // Sports
        isActive: true,
        language: 'ar'
      },
      {
        id: 'bbc-sports',
        name: 'بي بي سي رياضة',
        url: 'https://feeds.bbci.co.uk/arabic/sport/rss.xml',
        categoryId: 2, // Sports
        isActive: true,
        language: 'ar'
      },
      
      // Technology feeds
      {
        id: 'aljazeera-tech',
        name: 'الجزيرة تكنولوجيا',
        url: 'https://www.aljazeera.net/rss/technology.xml',
        categoryId: 3, // Technology
        isActive: true,
        language: 'ar'
      },
      
      // Business feeds
      {
        id: 'aljazeera-business',
        name: 'الجزيرة اقتصاد',
        url: 'https://www.aljazeera.net/rss/economy.xml',
        categoryId: 4, // Business
        isActive: true,
        language: 'ar'
      },
      {
        id: 'bbc-business',
        name: 'بي بي سي اقتصاد',
        url: 'https://feeds.bbci.co.uk/arabic/business/rss.xml',
        categoryId: 4, // Business
        isActive: true,
        language: 'ar'
      },
      
      // Health feeds
      {
        id: 'bbc-health',
        name: 'بي بي سي صحة',
        url: 'https://feeds.bbci.co.uk/arabic/science/rss.xml',
        categoryId: 5, // Health
        isActive: true,
        language: 'ar'
      }
    ];
  }

  private startScheduledUpdates() {
    // Update feeds every 15 minutes
    cron.schedule('*/15 * * * *', async () => {
      console.log('Starting scheduled feed update...');
      await this.updateAllFeeds();
    });

    // Initial update on startup
    setTimeout(() => this.updateAllFeeds(), 5000);
  }

  async updateAllFeeds(): Promise<void> {
    const updatePromises = this.feeds
      .filter(feed => feed.isActive)
      .map(feed => this.updateFeed(feed));

    try {
      await Promise.allSettled(updatePromises);
      console.log('Feed update cycle completed');
    } catch (error) {
      console.error('Error in feed update cycle:', error);
    }
  }

  private async updateFeed(feed: FeedConfig): Promise<void> {
    try {
      console.log(`Updating feed: ${feed.name}`);
      
      const response = await this.parser.parseURL(feed.url);
      const articles = await this.parseArticles(response, feed);
      
      for (const article of articles) {
        await this.saveArticle(article);
      }
      
      this.lastUpdateTime.set(feed.id, new Date());
      console.log(`Successfully updated ${feed.name}: ${articles.length} articles`);
      
    } catch (error) {
      console.error(`Error updating feed ${feed.name}:`, error);
    }
  }

  private async parseArticles(feedData: any, feedConfig: FeedConfig): Promise<ParsedArticle[]> {
    const articles: ParsedArticle[] = [];
    
    for (const item of feedData.items || []) {
      try {
        // Extract image from content or enclosure
        let imageUrl = '';
        if (item.enclosure?.url) {
          imageUrl = item.enclosure.url;
        } else if (item.content) {
          const imgMatch = item.content.match(/<img[^>]+src="([^">]+)"/);
          if (imgMatch) imageUrl = imgMatch[1];
        }

        // Clean and truncate content for excerpt
        const cleanContent = item.contentSnippet || item.content || '';
        const excerpt = this.truncateText(this.stripHtml(cleanContent), 200);

        const article: ParsedArticle = {
          title: this.cleanText(item.title || ''),
          content: item.content || '',
          excerpt,
          url: item.link || '',
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
          imageUrl: imageUrl || undefined,
          author: item.creator || item.author || undefined,
          source: feedConfig.name,
          categoryId: feedConfig.categoryId,
          countryId: feedConfig.countryId
        };

        if (article.title && article.url) {
          articles.push(article);
        }
      } catch (error) {
        console.error('Error parsing article:', error);
      }
    }
    
    return articles;
  }

  private async saveArticle(article: ParsedArticle): Promise<void> {
    try {
      // Check for duplicates by URL
      const existingNews = await storage.getNewsItems(1000, 0);
      const duplicate = existingNews.find(news => news.url === article.url);
      
      if (duplicate) {
        return; // Skip duplicate
      }

      await storage.createNewsItem({
        title: article.title,
        content: article.content,
        excerpt: article.excerpt,
        url: article.url,
        publishedAt: article.publishedAt,
        imageUrl: article.imageUrl,
        author: article.author,
        source: article.source,
        categoryId: article.categoryId,
        countryId: article.countryId,
        tags: [],
        isActive: true
      });
      
    } catch (error) {
      console.error('Error saving article:', error);
    }
  }

  private cleanText(text: string): string {
    return text.replace(/\s+/g, ' ').trim();
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
  }

  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
  }

  // Admin methods
  async addFeed(feedConfig: Omit<FeedConfig, 'id'>): Promise<void> {
    const id = `custom-${Date.now()}`;
    this.feeds.push({ ...feedConfig, id });
  }

  async removeFeed(feedId: string): Promise<void> {
    const index = this.feeds.findIndex(feed => feed.id === feedId);
    if (index > -1) {
      this.feeds.splice(index, 1);
    }
  }

  async updateFeedStatus(feedId: string, isActive: boolean): Promise<void> {
    const feed = this.feeds.find(f => f.id === feedId);
    if (feed) {
      feed.isActive = isActive;
    }
  }

  getFeeds(): FeedConfig[] {
    return this.feeds;
  }

  getFeedStats(): any {
    return {
      totalFeeds: this.feeds.length,
      activeFeeds: this.feeds.filter(f => f.isActive).length,
      lastUpdate: Math.max(...Array.from(this.lastUpdateTime.values()).map(d => d.getTime())),
      feedDetails: this.feeds.map(feed => ({
        id: feed.id,
        name: feed.name,
        isActive: feed.isActive,
        lastUpdate: this.lastUpdateTime.get(feed.id)
      }))
    };
  }
}

export const feedAggregator = new FeedAggregator();