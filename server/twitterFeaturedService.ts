import Parser from 'rss-parser';
import { db } from './db';
import { twitterTweets, rssFeeds } from '../shared/schema';
import { eq, and, desc } from 'drizzle-orm';

export class TwitterFeaturedService {
  private parser: Parser;
  private feedUrl: string | null = null;

  constructor() {
    this.parser = new Parser({
      customFields: {
        item: [
          ['media:content', 'mediaContent'],
          ['dc:creator', 'creator'],
        ]
      }
    });
  }

  async initialize() {
    // Get the RSS feed URL for #osfoor_news tweets
    const feed = await db.select()
      .from(rssFeeds)
      .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'))
      .limit(1);
    
    if (feed.length > 0) {
      this.feedUrl = feed[0].url;
      console.log('Twitter Featured Service initialized with feed:', this.feedUrl);
    } else {
      console.log('Warning: #osfoor_news Twitter Feed not found in database');
    }
  }

  async fetchFeaturedTweets() {
    if (!this.feedUrl || this.feedUrl.includes('YOUR_FEED_ID_HERE')) {
      console.log('Twitter Featured Feed URL not properly configured');
      return [];
    }

    try {
      const feed = await this.parser.parseURL(this.feedUrl);
      const tweets = [];

      for (const item of feed.items.slice(0, 20)) {
        // Extract tweet data from RSS item
        const tweetUrl = item.link || '';
        const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
        const tweetId = tweetIdMatch ? tweetIdMatch[1] : `featured_${Date.now()}_${Math.random()}`;
        
        // Extract username from creator or URL
        const usernameMatch = tweetUrl.match(/twitter\.com\/([^\/]+)\//) || 
                            tweetUrl.match(/x\.com\/([^\/]+)\//);
        const username = item.creator || (usernameMatch ? usernameMatch[1] : 'osfoor_featured');
        
        // Parse content
        const content = item.contentSnippet || item.content || item.description || '';
        
        // Check if tweet already exists
        const existing = await db.select()
          .from(twitterTweets)
          .where(eq(twitterTweets.tweetId, tweetId))
          .limit(1);
        
        if (existing.length === 0) {
          // Save new featured tweet - starts as not approved
          await db.insert(twitterTweets).values({
            tweetId,
            username,
            handle: username,
            content,
            contentAr: content, // Assuming Arabic content
            tweetUrl,
            publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
            status: 'featured',
            isActive: true,
            hashtags: ['osfoor_news'],
            language: 'ar',
            source: 'rss',
            isApproved: false // New tweets need admin approval
          });
          
          tweets.push({
            tweetId,
            username,
            content,
            tweetUrl,
            publishedAt: item.pubDate
          });
        }
      }

      console.log(`Fetched ${tweets.length} new featured tweets with #osfoor_news`);
      return tweets;
    } catch (error) {
      console.error('Error fetching featured tweets from RSS:', error);
      return [];
    }
  }

  async getFeaturedTweets(limit: number = 10) {
    // Get featured tweets from database
    const tweets = await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.status, 'featured'),
        eq(twitterTweets.isActive, true)
      ))
      .orderBy(desc(twitterTweets.publishedAt))
      .limit(limit);
    
    return tweets;
  }

  async updateFeedUrl(newUrl: string) {
    // Update the RSS feed URL in database
    await db.update(rssFeeds)
      .set({ url: newUrl })
      .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'));
    
    this.feedUrl = newUrl;
    console.log('Updated Twitter Featured Feed URL to:', newUrl);
  }
}

export const twitterFeaturedService = new TwitterFeaturedService();