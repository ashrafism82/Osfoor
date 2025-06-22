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

  constructor() {
    this.config = {
      apiKey: 'nhfnaOzpzN10VzowsACszbkTX',
      apiSecret: 'ZKWdrr8litijpYEywjpI8e3YrwSzMU22t3qGWcTYwkdLiafwoU',
      bearerToken: 'AAAAAAAAAAAAAAAAAAAAAAVXSAAAAAAAW1ydrIMWIFQsTKE7nWeNonMrs5M%3DjHbeml60WR4jR2E54GGkY6mcpLdDVrehs8bSha7ldP46zIYTFw'
    };
  }

  private async makeRequest(endpoint: string, params: Record<string, string> = {}): Promise<any> {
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

    if (!response.ok) {
      throw new Error(`Twitter API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  async searchTweets(query: string, maxResults: number = 10): Promise<TwitterSearchResponse> {
    const params = {
      'query': query,
      'max_results': maxResults.toString(),
      'tweet.fields': 'created_at,public_metrics,context_annotations,entities,attachments',
      'user.fields': 'name,username,description,profile_image_url,public_metrics,verified,location',
      'expansions': 'author_id,attachments.media_keys',
      'media.fields': 'type,url'
    };

    return await this.makeRequest('/tweets/search/recent', params);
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
        if (error.message?.includes('429')) {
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