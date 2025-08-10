/**
 * Twitter API Integration Service
 * Handles real-time data fetching from Twitter API v2
 */

interface TwitterApiConfig {
  apiKey: string;
  apiSecret: string;
  bearerToken: string;
}

interface TwitterUser {
  id: string;
  username: string;
  name: string;
  description?: string;
  profile_image_url?: string;
  public_metrics: {
    followers_count: number;
    following_count: number;
    tweet_count: number;
  };
  verified?: boolean;
  location?: string;
}

interface TwitterTweetData {
  id: string;
  text: string;
  author_id: string;
  created_at: string;
  public_metrics: {
    retweet_count: number;
    like_count: number;
    reply_count: number;
    quote_count: number;
  };
  context_annotations?: Array<{
    domain: { name: string };
    entity: { name: string };
  }>;
  entities?: {
    hashtags?: Array<{ tag: string }>;
    mentions?: Array<{ username: string }>;
  };
  attachments?: {
    media_keys?: string[];
  };
}

interface TwitterSearchResponse {
  data?: TwitterTweetData[];
  includes?: {
    users?: TwitterUser[];
    media?: Array<{
      media_key: string;
      type: string;
      url?: string;
    }>;
  };
  meta: {
    result_count: number;
    next_token?: string;
  };
}

class TwitterApiService {
  private config: TwitterApiConfig;
  private baseUrl = 'https://api.twitter.com/2';
  private rateLimits: Map<string, { requests: number; resetTime: number; limit: number }> = new Map();
  private requestQueue: Array<{ resolve: Function; reject: Function; request: () => Promise<any> }> = [];
  private isProcessingQueue = false;

  constructor() {
    this.config = {
      apiKey: process.env.TWITTER_API_KEY || '',
      apiSecret: process.env.TWITTER_API_SECRET || '',
      bearerToken: process.env.TWITTER_BEARER_TOKEN || ''
    };

    // Validate that required credentials are provided
    if (!this.config.bearerToken) {
      console.warn('TwitterApiService: TWITTER_BEARER_TOKEN not found in environment variables. Twitter features will be disabled.');
    }
    
    // Initialize rate limits for different endpoints
    this.rateLimits.set('search', { requests: 0, resetTime: 0, limit: 180 }); // 180 requests per 15 minutes
    this.rateLimits.set('users', { requests: 0, resetTime: 0, limit: 75 }); // 75 requests per 15 minutes
    this.rateLimits.set('tweets', { requests: 0, resetTime: 0, limit: 75 }); // 75 requests per 15 minutes
  }

  private getEndpointType(endpoint: string): string {
    if (endpoint.includes('/search/')) return 'search';
    if (endpoint.includes('/users/')) return 'users';
    if (endpoint.includes('/tweets/')) return 'tweets';
    return 'general';
  }

  private async checkRateLimit(endpointType: string): Promise<boolean> {
    const limit = this.rateLimits.get(endpointType);
    if (!limit) return true;

    const now = Date.now();
    
    // Reset counter if 15 minutes have passed
    if (now > limit.resetTime) {
      limit.requests = 0;
      limit.resetTime = now + (15 * 60 * 1000); // 15 minutes from now
    }

    return limit.requests < limit.limit;
  }

  private updateRateLimit(endpointType: string): void {
    const limit = this.rateLimits.get(endpointType);
    if (limit) {
      limit.requests++;
    }
  }

  private async waitForRateLimit(endpointType: string): Promise<void> {
    const limit = this.rateLimits.get(endpointType);
    if (!limit) return;

    const waitTime = limit.resetTime - Date.now();
    if (waitTime > 0) {
      console.log(`Rate limit reached for ${endpointType}. Waiting ${Math.ceil(waitTime / 1000)} seconds...`);
      await new Promise(resolve => setTimeout(resolve, Math.min(waitTime, 60000))); // Max 1 minute wait
    }
  }

  private async queueRequest<T>(request: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ resolve, reject, request });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return;
    
    this.isProcessingQueue = true;
    
    while (this.requestQueue.length > 0) {
      const item = this.requestQueue.shift();
      if (!item) break;

      try {
        const result = await item.request();
        item.resolve(result);
      } catch (error) {
        item.reject(error);
      }
      
      // Small delay between requests to be API-friendly
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    this.isProcessingQueue = false;
  }

  private async makeRequest(endpoint: string, params: Record<string, string> = {}): Promise<any> {
    // Check if credentials are available before making request
    if (!this.config.bearerToken) {
      throw new Error('Twitter API credentials not configured. Please provide TWITTER_BEARER_TOKEN environment variable.');
    }

    const endpointType = this.getEndpointType(endpoint);
    
    return this.queueRequest(async () => {
      // Check rate limit before making request
      if (!(await this.checkRateLimit(endpointType))) {
        await this.waitForRateLimit(endpointType);
      }

      const url = new URL(`${this.baseUrl}${endpoint}`);
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${this.config.bearerToken}`,
          'Content-Type': 'application/json',
        },
      });

      // Update rate limit tracking
      this.updateRateLimit(endpointType);

      // Handle rate limit response headers
      const remaining = response.headers.get('x-rate-limit-remaining');
      const reset = response.headers.get('x-rate-limit-reset');
      
      if (remaining && reset) {
        const limit = this.rateLimits.get(endpointType);
        if (limit) {
          limit.requests = limit.limit - parseInt(remaining);
          limit.resetTime = parseInt(reset) * 1000;
        }
      }

      if (!response.ok) {
        if (response.status === 429) {
          console.log(`Rate limit hit for ${endpointType}. Will retry after reset.`);
          await this.waitForRateLimit(endpointType);
          throw new Error(`Rate limit exceeded for ${endpointType}`);
        }
        throw new Error(`Twitter API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    });
  }

  async searchTweets(query: string, maxResults: number = 10): Promise<TwitterSearchResponse> {
    const params = {
      'query': query,
      'max_results': Math.min(maxResults, 100).toString(), // API limit is 100
      'tweet.fields': 'created_at,public_metrics,context_annotations,entities,attachments,lang',
      'user.fields': 'name,username,description,profile_image_url,public_metrics,verified,location',
      'expansions': 'author_id,attachments.media_keys',
      'media.fields': 'type,url'
    };

    return await this.makeRequest('/tweets/search/recent', params);
  }

  async searchArabicTweets(maxResults: number = 50): Promise<TwitterSearchResponse> {
    // Search for trending Arabic content with high engagement
    const query = '(lang:ar) (min_retweets:5 OR min_faves:10) -is:retweet -is:reply';
    
    return await this.searchTweets(query, maxResults);
  }

  async searchArabicNewsTweets(maxResults: number = 30): Promise<TwitterSearchResponse> {
    // Search for Arabic news content
    const newsKeywords = [
      'أخبار', 'عاجل', 'السعودية', 'مصر', 'الإمارات', 'الأردن', 'المغرب',
      'تونس', 'الجزائر', 'العراق', 'سوريا', 'لبنان', 'فلسطين', 'الكويت',
      'قطر', 'البحرين', 'عمان', 'اليمن'
    ].join(' OR ');
    
    const query = `(${newsKeywords}) lang:ar min_retweets:3 -is:retweet`;
    
    return await this.searchTweets(query, maxResults);
  }

  async getTrendingTopics(woeId: string = '1'): Promise<any> {
    // Note: Trending topics require Twitter API v1.1 and different authentication
    // For now, we'll use search for trending Arabic content
    const arabicQueries = [
      'lang:ar -is:retweet',
      '#السعودية OR #مصر OR #الإمارات lang:ar',
      '#كرة_القدم OR #رياضة lang:ar',
      '#تكنولوجيا OR #ذكي_اصطناعي lang:ar'
    ];

    const results = [];
    for (const query of arabicQueries) {
      try {
        const data = await this.searchTweets(query, 5);
        results.push(...(data.data || []));
      } catch (error) {
        console.error(`Error fetching for query ${query}:`, error);
      }
    }

    return results;
  }

  async getUserByUsername(username: string): Promise<TwitterUser | null> {
    try {
      const params = {
        'user.fields': 'name,username,description,profile_image_url,public_metrics,verified,location'
      };
      
      const data = await this.makeRequest(`/users/by/username/${username}`, params);
      return data.data || null;
    } catch (error) {
      console.error(`Error fetching user ${username}:`, error);
      return null;
    }
  }

  async getFeaturedArabicProfiles(): Promise<TwitterUser[]> {
    const arabicAccounts = [
      'AlArabiya',
      'ajarabic', 
      'BBCArabic',
      'SkyNewsArabia',
      'CNN_Arabic'
    ];

    const profiles: TwitterUser[] = [];
    
    for (const username of arabicAccounts) {
      try {
        const user = await this.getUserByUsername(username);
        if (user) {
          profiles.push(user);
        }
        // Increased rate limiting - wait 2 seconds between requests
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Error fetching profile ${username}:`, error);
        if (error instanceof Error && error.message?.includes('429')) {
          console.log('Rate limit reached, stopping profile sync');
          break;
        }
      }
    }

    return profiles;
  }

  async getArabicTrendingTweets(maxResults: number = 20): Promise<any[]> {
    const queries = [
      'lang:ar -is:retweet has:media',
      'lang:ar -is:retweet min_faves:10',
      '#عاجل lang:ar -is:retweet',
      'lang:ar -is:retweet min_retweets:5'
    ];

    const allTweetsWithUsers: any[] = [];

    for (const query of queries) {
      try {
        const response = await this.searchTweets(query, Math.ceil(maxResults / queries.length));
        if (response.data && response.includes?.users) {
          // Create a map of user IDs to usernames for easy lookup
          const userMap = new Map();
          response.includes.users.forEach((user: any) => {
            userMap.set(user.id, user.username);
          });

          // Enhance tweets with user information
          const tweetsWithUsers = response.data.map((tweet: any) => ({
            ...tweet,
            author_username: userMap.get(tweet.author_id) || 'unknown'
          }));

          allTweetsWithUsers.push(...tweetsWithUsers);
        }
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching tweets for query ${query}:`, error);
      }
    }

    // Sort by engagement and return top results
    return allTweetsWithUsers
      .sort((a, b) => {
        const aEngagement = (a.public_metrics.like_count + a.public_metrics.retweet_count);
        const bEngagement = (b.public_metrics.like_count + b.public_metrics.retweet_count);
        return bEngagement - aEngagement;
      })
      .slice(0, maxResults);
  }

  async getArabicHashtags(): Promise<Array<{ tag: string; count: number }>> {
    const hashtagQueries = [
      'lang:ar has:hashtags -is:retweet',
      '#السعودية OR #مصر OR #الإمارات lang:ar',
      '#كرة_القدم OR #رياضة lang:ar'
    ];

    const hashtagCounts: Record<string, number> = {};

    for (const query of hashtagQueries) {
      try {
        const response = await this.searchTweets(query, 50);
        if (response.data) {
          response.data.forEach(tweet => {
            if (tweet.entities?.hashtags) {
              tweet.entities.hashtags.forEach(hashtag => {
                const tag = hashtag.tag.toLowerCase();
                hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
              });
            }
          });
        }
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching hashtags for query ${query}:`, error);
      }
    }

    return Object.entries(hashtagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }

  calculateTrendingScore(tweet: TwitterTweetData): number {
    const metrics = tweet.public_metrics;
    const totalEngagement = metrics.like_count + metrics.retweet_count + metrics.reply_count + metrics.quote_count;
    
    // Calculate time decay (newer tweets get higher scores)
    const tweetTime = new Date(tweet.created_at).getTime();
    const now = Date.now();
    const hoursSincePosted = (now - tweetTime) / (1000 * 60 * 60);
    const timeDecay = Math.max(0.1, 1 - (hoursSincePosted / 24)); // Decay over 24 hours

    return totalEngagement * timeDecay;
  }

  calculateArabicRelevance(text: string): number {
    // Simple Arabic text detection and relevance scoring
    const arabicCharRegex = /[\u0600-\u06FF]/g;
    const arabicMatches = text.match(arabicCharRegex);
    const totalChars = text.length;
    
    if (!arabicMatches || totalChars === 0) return 0;
    
    return (arabicMatches.length / totalChars) * 100;
  }
}

export const twitterApi = new TwitterApiService();