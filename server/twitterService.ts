import { db } from './db';
import { 
  twitterProfiles, 
  twitterTweets, 
  twitterHashtags, 
  twitterTrendingTopics,
  twitterBlacklist,
  twitterAdminLogs,
  twitterApiMetrics,
  type TwitterProfile,
  type TwitterTweet,
  type TwitterHashtag,
  type TwitterTrendingTopic,
  type InsertTwitterProfile,
  type InsertTwitterTweet,
  type InsertTwitterHashtag
} from '@shared/schema';
import { eq, desc, and, or, like, sql, count } from 'drizzle-orm';

export class TwitterService {
  // API rate limiting and metrics
  private async logApiMetrics(endpointType: string, success: boolean, responseTime: number) {
    try {
      await db.insert(twitterApiMetrics).values({
        endpointType,
        requestCount: 1,
        successCount: success ? 1 : 0,
        errorCount: success ? 0 : 1,
        lastRequest: new Date(),
        lastSuccess: success ? new Date() : undefined,
        lastError: success ? undefined : new Date(),
        avgResponseTime: responseTime,
      });
    } catch (error) {
      console.error('Failed to log API metrics:', error);
    }
  }

  // Profile management
  async getProfiles(limit: number = 50, offset: number = 0): Promise<TwitterProfile[]> {
    return await db.select()
      .from(twitterProfiles)
      .where(eq(twitterProfiles.isActive, true))
      .orderBy(desc(twitterProfiles.trendingScore), desc(twitterProfiles.priority))
      .limit(limit)
      .offset(offset);
  }

  async getFeaturedProfiles(limit: number = 10): Promise<TwitterProfile[]> {
    return await db.select()
      .from(twitterProfiles)
      .where(and(
        eq(twitterProfiles.isActive, true),
        eq(twitterProfiles.status, 'featured')
      ))
      .orderBy(desc(twitterProfiles.trendingScore))
      .limit(limit);
  }

  async getProfileByHandle(handle: string): Promise<TwitterProfile | undefined> {
    const results = await db.select()
      .from(twitterProfiles)
      .where(eq(twitterProfiles.handle, handle))
      .limit(1);
    return results[0];
  }

  async addProfile(profileData: InsertTwitterProfile): Promise<TwitterProfile> {
    const [profile] = await db.insert(twitterProfiles)
      .values(profileData)
      .returning();
    return profile;
  }

  async updateProfile(id: number, updates: Partial<InsertTwitterProfile>): Promise<TwitterProfile | undefined> {
    const [profile] = await db.update(twitterProfiles)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(twitterProfiles.id, id))
      .returning();
    return profile;
  }

  // Tweet management
  async getTweets(limit: number = 50, offset: number = 0): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(eq(twitterTweets.isActive, true))
      .orderBy(desc(twitterTweets.publishedAt), desc(twitterTweets.trendingScore))
      .limit(limit)
      .offset(offset);
  }

  async getTrendingTweets(limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.isActive, true),
        eq(twitterTweets.status, 'featured')
      ))
      .orderBy(desc(twitterTweets.trendingScore), desc(twitterTweets.engagementScore))
      .limit(limit);
  }

  async getTweetsByProfile(handle: string, limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.handle, handle),
        eq(twitterTweets.isActive, true)
      ))
      .orderBy(desc(twitterTweets.publishedAt))
      .limit(limit);
  }

  async addTweet(tweetData: InsertTwitterTweet): Promise<TwitterTweet> {
    const [tweet] = await db.insert(twitterTweets)
      .values(tweetData)
      .returning();
    return tweet;
  }

  async updateTweet(id: number, updates: Partial<InsertTwitterTweet>): Promise<TwitterTweet | undefined> {
    const [tweet] = await db.update(twitterTweets)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(twitterTweets.id, id))
      .returning();
    return tweet;
  }

  // Hashtag management
  async getHashtags(limit: number = 50, offset: number = 0): Promise<TwitterHashtag[]> {
    return await db.select()
      .from(twitterHashtags)
      .where(eq(twitterHashtags.isActive, true))
      .orderBy(desc(twitterHashtags.trendingScore), desc(twitterHashtags.tweetCount))
      .limit(limit)
      .offset(offset);
  }

  async getTrendingHashtags(limit: number = 20): Promise<TwitterHashtag[]> {
    return await db.select()
      .from(twitterHashtags)
      .where(and(
        eq(twitterHashtags.isActive, true),
        eq(twitterHashtags.status, 'trending')
      ))
      .orderBy(desc(twitterHashtags.trendingScore))
      .limit(limit);
  }

  async getHashtagByName(hashtag: string): Promise<TwitterHashtag | undefined> {
    const results = await db.select()
      .from(twitterHashtags)
      .where(eq(twitterHashtags.hashtag, hashtag))
      .limit(1);
    return results[0];
  }

  async addHashtag(hashtagData: InsertTwitterHashtag): Promise<TwitterHashtag> {
    const [hashtag] = await db.insert(twitterHashtags)
      .values(hashtagData)
      .returning();
    return hashtag;
  }

  async updateHashtag(id: number, updates: Partial<InsertTwitterHashtag>): Promise<TwitterHashtag | undefined> {
    const [hashtag] = await db.update(twitterHashtags)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(twitterHashtags.id, id))
      .returning();
    return hashtag;
  }

  // Trending topics management
  async getTrendingTopics(country?: string, limit: number = 20): Promise<TwitterTrendingTopic[]> {
    try {
      let query = db.select({
        id: twitterTrendingTopics.id,
        topic: twitterTrendingTopics.topic,
        topicAr: twitterTrendingTopics.topicAr,
        tweetVolume: twitterTrendingTopics.tweetVolume,
        trendingRank: twitterTrendingTopics.trendingRank,
        country: twitterTrendingTopics.country,
        countryCode: twitterTrendingTopics.countryCode,
        trendType: twitterTrendingTopics.trendType,
        relatedHashtags: twitterTrendingTopics.relatedHashtags,
        description: twitterTrendingTopics.description,
        descriptionAr: twitterTrendingTopics.descriptionAr,
        startTime: twitterTrendingTopics.startTime,
        peakTime: twitterTrendingTopics.peakTime,
        endTime: twitterTrendingTopics.endTime,
        duration: twitterTrendingTopics.duration,
        status: twitterTrendingTopics.status,
        isActive: twitterTrendingTopics.isActive,
        adminNotes: twitterTrendingTopics.adminNotes,
        dateAdded: twitterTrendingTopics.dateAdded,
        lastUpdated: twitterTrendingTopics.lastUpdated
      })
      .from(twitterTrendingTopics)
      .where(eq(twitterTrendingTopics.isActive, true));

      if (country) {
        query = query.where(eq(twitterTrendingTopics.country, country));
      }

      return await query
        .orderBy(desc(twitterTrendingTopics.trendingRank), desc(twitterTrendingTopics.tweetVolume))
        .limit(limit);
    } catch (error) {
      console.error('Error fetching Twitter trending topics:', error);
      return [];
    }
  }

  async getTopicsByRegion(countryCode: string, limit: number = 10): Promise<TwitterTrendingTopic[]> {
    return await db.select()
      .from(twitterTrendingTopics)
      .where(and(
        eq(twitterTrendingTopics.countryCode, countryCode),
        eq(twitterTrendingTopics.isActive, true)
      ))
      .orderBy(desc(twitterTrendingTopics.trendingRank))
      .limit(limit);
  }

  // Search functionality
  async searchTweets(query: string, limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        or(
          like(twitterTweets.content, `%${query}%`),
          like(twitterTweets.contentAr, `%${query}%`),
          sql`${twitterTweets.hashtags} && ARRAY[${query}]`,
          sql`${twitterTweets.mentions} && ARRAY[${query}]`
        ),
        eq(twitterTweets.isActive, true)
      ))
      .orderBy(desc(twitterTweets.trendingScore), desc(twitterTweets.publishedAt))
      .limit(limit);
  }

  async searchProfiles(query: string, limit: number = 10): Promise<TwitterProfile[]> {
    return await db.select()
      .from(twitterProfiles)
      .where(and(
        or(
          like(twitterProfiles.username, `%${query}%`),
          like(twitterProfiles.displayName, `%${query}%`),
          like(twitterProfiles.bio, `%${query}%`),
          like(twitterProfiles.bioAr, `%${query}%`)
        ),
        eq(twitterProfiles.isActive, true)
      ))
      .orderBy(desc(twitterProfiles.trendingScore))
      .limit(limit);
  }

  // Analytics and statistics
  async getProfileStats(): Promise<{ total: number; active: number; featured: number }> {
    const [stats] = await db.select({
      total: count(),
      active: sql<number>`sum(case when ${twitterProfiles.isActive} = true then 1 else 0 end)`,
      featured: sql<number>`sum(case when ${twitterProfiles.status} = 'featured' then 1 else 0 end)`
    }).from(twitterProfiles);

    return {
      total: stats.total,
      active: Number(stats.active),
      featured: Number(stats.featured)
    };
  }

  async getTweetStats(): Promise<{ total: number; active: number; trending: number }> {
    const [stats] = await db.select({
      total: count(),
      active: sql<number>`sum(case when ${twitterTweets.isActive} = true then 1 else 0 end)`,
      trending: sql<number>`sum(case when ${twitterTweets.status} = 'featured' then 1 else 0 end)`
    }).from(twitterTweets);

    return {
      total: stats.total,
      active: Number(stats.active),
      trending: Number(stats.trending)
    };
  }

  async getHashtagStats(): Promise<{ total: number; trending: number; activeToday: number }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [stats] = await db.select({
      total: count(),
      trending: sql<number>`sum(case when ${twitterHashtags.status} = 'trending' then 1 else 0 end)`,
      activeToday: sql<number>`sum(case when ${twitterHashtags.lastUpdated} >= ${today} then 1 else 0 end)`
    }).from(twitterHashtags);

    return {
      total: stats.total,
      trending: Number(stats.trending),
      activeToday: Number(stats.activeToday)
    };
  }

  // Admin functions
  async blacklistItem(itemType: 'profile' | 'tweet' | 'hashtag', itemId: string, itemValue: string, reason: string, adminUser: string) {
    await db.insert(twitterBlacklist).values({
      itemType,
      itemId,
      itemValue,
      reason,
      bannedBy: adminUser,
      isActive: true
    });

    // Log admin action
    await db.insert(twitterAdminLogs).values({
      action: `blacklist_${itemType}`,
      targetType: itemType,
      targetId: itemId,
      adminUser,
      notes: reason
    });
  }

  async removeFromBlacklist(id: number, adminUser: string) {
    await db.update(twitterBlacklist)
      .set({ isActive: false })
      .where(eq(twitterBlacklist.id, id));

    await db.insert(twitterAdminLogs).values({
      action: 'remove_from_blacklist',
      targetType: 'blacklist_entry',
      targetId: id.toString(),
      adminUser,
      notes: 'Removed from blacklist'
    });
  }

  // Mock data generation for development
  async generateMockData() {
    const mockProfiles: InsertTwitterProfile[] = [
      {
        username: 'ArabNews24',
        handle: '@ArabNews24',
        displayName: 'عرب نيوز 24',
        bio: 'الأخبار العربية على مدار الساعة',
        bioAr: 'الأخبار العربية على مدار الساعة',
        avatar: '/api/placeholder/50/50',
        followersCount: '2.3M',
        followingCount: '1.2K',
        tweetsCount: '45.6K',
        verified: true,
        profileUrl: 'https://twitter.com/ArabNews24',
        location: 'الرياض، السعودية',
        status: 'featured',
        priority: 10,
        trendingScore: 95.5,
        engagementRate: 8.2,
        arabicContentScore: 98.0,
        isActive: true
      },
      {
        username: 'AlJazeeraNews',
        handle: '@AlJazeeraNews',
        displayName: 'الجزيرة',
        bio: 'قناة الجزيرة الإخبارية',
        bioAr: 'قناة الجزيرة الإخبارية',
        avatar: '/api/placeholder/50/50',
        followersCount: '5.1M',
        followingCount: '890',
        tweetsCount: '78.2K',
        verified: true,
        profileUrl: 'https://twitter.com/AlJazeeraNews',
        location: 'الدوحة، قطر',
        status: 'featured',
        priority: 9,
        trendingScore: 92.3,
        engagementRate: 9.1,
        arabicContentScore: 99.5,
        isActive: true
      },
      {
        username: 'BBCArabic',
        handle: '@BBCArabic',
        displayName: 'بي بي سي عربي',
        bio: 'هيئة الإذاعة البريطانية - القسم العربي',
        bioAr: 'هيئة الإذاعة البريطانية - القسم العربي',
        avatar: '/api/placeholder/50/50',
        followersCount: '3.8M',
        followingCount: '1.5K',
        tweetsCount: '52.1K',
        verified: true,
        profileUrl: 'https://twitter.com/BBCArabic',
        location: 'لندن، المملكة المتحدة',
        status: 'featured',
        priority: 8,
        trendingScore: 88.7,
        engagementRate: 7.5,
        arabicContentScore: 97.8,
        isActive: true
      }
    ];

    const mockTweets: InsertTwitterTweet[] = [
      {
        tweetId: 'tweet_001',
        username: 'ArabNews24',
        handle: '@ArabNews24',
        content: 'عاجل: اجتماع طارئ لوزراء الخارجية العرب لمناقشة التطورات الإقليمية الأخيرة',
        contentAr: 'عاجل: اجتماع طارئ لوزراء الخارجية العرب لمناقشة التطورات الإقليمية الأخيرة',
        hasMedia: true,
        mediaUrls: ['/api/placeholder/400/300'],
        mediaType: 'photo',
        retweetCount: 1250,
        likeCount: 3420,
        replyCount: 187,
        quoteCount: 89,
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        tweetUrl: 'https://twitter.com/ArabNews24/status/tweet_001',
        language: 'ar',
        languageConfidence: 99.8,
        sentiment: 'neutral',
        trendingScore: 85.5,
        engagementScore: 78.2,
        arabicRelevance: 100.0,
        status: 'featured',
        priority: 9,
        hashtags: ['#عاجل', '#العرب', '#سياسة'],
        mentions: ['@ForeignMinistry'],
        isActive: true
      },
      {
        tweetId: 'tweet_002',
        username: 'AlJazeeraNews',
        handle: '@AlJazeeraNews',
        content: 'تقرير خاص: الاقتصاد العربي في مواجهة التحديات العالمية الجديدة',
        contentAr: 'تقرير خاص: الاقتصاد العربي في مواجهة التحديات العالمية الجديدة',
        hasMedia: false,
        retweetCount: 890,
        likeCount: 2150,
        replyCount: 134,
        quoteCount: 67,
        publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
        tweetUrl: 'https://twitter.com/AlJazeeraNews/status/tweet_002',
        language: 'ar',
        languageConfidence: 98.5,
        sentiment: 'neutral',
        trendingScore: 72.3,
        engagementScore: 65.8,
        arabicRelevance: 95.0,
        status: 'active',
        priority: 7,
        hashtags: ['#اقتصاد', '#العرب', '#تقرير'],
        mentions: [],
        isActive: true
      },
      {
        tweetId: 'tweet_003',
        username: 'BBCArabic',
        handle: '@BBCArabic',
        content: 'الثقافة العربية تزدهر في المهرجانات الدولية: نظرة على الإنجازات الحديثة',
        contentAr: 'الثقافة العربية تزدهر في المهرجانات الدولية: نظرة على الإنجازات الحديثة',
        hasMedia: true,
        mediaUrls: ['/api/placeholder/400/250'],
        mediaType: 'photo',
        retweetCount: 567,
        likeCount: 1890,
        replyCount: 95,
        quoteCount: 43,
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        tweetUrl: 'https://twitter.com/BBCArabic/status/tweet_003',
        language: 'ar',
        languageConfidence: 99.2,
        sentiment: 'positive',
        trendingScore: 68.9,
        engagementScore: 72.1,
        arabicRelevance: 98.5,
        status: 'active',
        priority: 6,
        hashtags: ['#ثقافة', '#فن', '#مهرجانات'],
        mentions: ['@CultureFest'],
        isActive: true
      }
    ];

    const mockHashtags: InsertTwitterHashtag[] = [
      {
        hashtag: '#عاجل',
        hashtagAr: '#عاجل',
        description: 'الأخبار العاجلة والمستجدات الهامة',
        descriptionAr: 'الأخبار العاجلة والمستجدات الهامة',
        tweetCount: 15420,
        trendingScore: 95.8,
        category: 'أخبار',
        categoryAr: 'أخبار',
        language: 'ar',
        status: 'trending',
        priority: 10,
        isActive: true
      },
      {
        hashtag: '#السعودية',
        hashtagAr: '#السعودية',
        description: 'أخبار وأحداث المملكة العربية السعودية',
        descriptionAr: 'أخبار وأحداث المملكة العربية السعودية',
        tweetCount: 12350,
        trendingScore: 88.2,
        category: 'دولة',
        categoryAr: 'دولة',
        language: 'ar',
        status: 'trending',
        priority: 9,
        isActive: true
      },
      {
        hashtag: '#مصر',
        hashtagAr: '#مصر',
        description: 'أخبار وأحداث جمهورية مصر العربية',
        descriptionAr: 'أخبار وأحداث جمهورية مصر العربية',
        tweetCount: 9870,
        trendingScore: 82.5,
        category: 'دولة',
        categoryAr: 'دولة',
        language: 'ar',
        status: 'trending',
        priority: 8,
        isActive: true
      }
    ];

    try {
      // Insert mock profiles
      for (const profile of mockProfiles) {
        await this.addProfile(profile);
      }

      // Insert mock tweets
      for (const tweet of mockTweets) {
        await this.addTweet(tweet);
      }

      // Insert mock hashtags
      for (const hashtag of mockHashtags) {
        await this.addHashtag(hashtag);
      }

      console.log('Mock Twitter data generated successfully');
    } catch (error) {
      console.error('Error generating mock Twitter data:', error);
    }
  }
}

export const twitterService = new TwitterService();