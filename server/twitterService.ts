import { db } from './db';
import { 
  twitterProfiles, 
  twitterTweets, 
  twitterHashtags, 
  type TwitterProfile,
  type TwitterTweet,
  type TwitterHashtag,
  type InsertTwitterProfile,
  type InsertTwitterTweet,
  type InsertTwitterHashtag
} from '@shared/schema';
import { eq, desc, and, or, like, sql, count } from 'drizzle-orm';

export class TwitterService {
  // Core Twitter functionality - profiles, tweets, hashtags only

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
      .orderBy(desc(twitterProfiles.priority), desc(twitterProfiles.trendingScore))
      .limit(limit);
  }

  async getProfileByHandle(handle: string): Promise<TwitterProfile | undefined> {
    const [profile] = await db.select()
      .from(twitterProfiles)
      .where(eq(twitterProfiles.handle, handle))
      .limit(1);
    return profile;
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
      .orderBy(desc(twitterTweets.trendingScore), desc(twitterTweets.postedAt))
      .limit(limit)
      .offset(offset);
  }

  async getTrendingTweets(limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.isActive, true),
        eq(twitterTweets.status, 'trending')
      ))
      .orderBy(desc(twitterTweets.trendingScore), desc(twitterTweets.engagementRate))
      .limit(limit);
  }

  async getTweetsByProfile(handle: string, limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.profileHandle, handle),
        eq(twitterTweets.isActive, true)
      ))
      .orderBy(desc(twitterTweets.postedAt))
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
      .orderBy(desc(twitterHashtags.trendingScore), desc(twitterHashtags.usageCount))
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
      .orderBy(desc(twitterHashtags.trendingScore), desc(twitterHashtags.usageCount))
      .limit(limit);
  }

  async getHashtagByName(hashtag: string): Promise<TwitterHashtag | undefined> {
    const [tag] = await db.select()
      .from(twitterHashtags)
      .where(eq(twitterHashtags.hashtag, hashtag))
      .limit(1);
    return tag;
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

  // Search functionality
  async searchTweets(query: string, limit: number = 20): Promise<TwitterTweet[]> {
    return await db.select()
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.isActive, true),
        or(
          like(twitterTweets.content, `%${query}%`),
          like(twitterTweets.contentAr, `%${query}%`)
        )
      ))
      .orderBy(desc(twitterTweets.trendingScore))
      .limit(limit);
  }

  async searchProfiles(query: string, limit: number = 10): Promise<TwitterProfile[]> {
    return await db.select()
      .from(twitterProfiles)
      .where(and(
        eq(twitterProfiles.isActive, true),
        or(
          like(twitterProfiles.displayName, `%${query}%`),
          like(twitterProfiles.username, `%${query}%`),
          like(twitterProfiles.bio, `%${query}%`),
          like(twitterProfiles.bioAr, `%${query}%`)
        )
      ))
      .orderBy(desc(twitterProfiles.trendingScore))
      .limit(limit);
  }

  // Statistics
  async getProfileStats(): Promise<{ total: number; active: number; featured: number }> {
    const [totalResult] = await db.select({ count: count() }).from(twitterProfiles);
    const [activeResult] = await db.select({ count: count() })
      .from(twitterProfiles)
      .where(eq(twitterProfiles.isActive, true));
    const [featuredResult] = await db.select({ count: count() })
      .from(twitterProfiles)
      .where(and(
        eq(twitterProfiles.isActive, true),
        eq(twitterProfiles.status, 'featured')
      ));

    return {
      total: totalResult.count,
      active: activeResult.count,
      featured: featuredResult.count
    };
  }

  async getTweetStats(): Promise<{ total: number; active: number; trending: number }> {
    const [totalResult] = await db.select({ count: count() }).from(twitterTweets);
    const [activeResult] = await db.select({ count: count() })
      .from(twitterTweets)
      .where(eq(twitterTweets.isActive, true));
    const [trendingResult] = await db.select({ count: count() })
      .from(twitterTweets)
      .where(and(
        eq(twitterTweets.isActive, true),
        eq(twitterTweets.status, 'trending')
      ));

    return {
      total: totalResult.count,
      active: activeResult.count,
      trending: trendingResult.count
    };
  }

  async getHashtagStats(): Promise<{ total: number; trending: number; activeToday: number }> {
    const [totalResult] = await db.select({ count: count() }).from(twitterHashtags);
    const [trendingResult] = await db.select({ count: count() })
      .from(twitterHashtags)
      .where(and(
        eq(twitterHashtags.isActive, true),
        eq(twitterHashtags.status, 'trending')
      ));
    const [activeTodayResult] = await db.select({ count: count() })
      .from(twitterHashtags)
      .where(and(
        eq(twitterHashtags.isActive, true),
        sql`DATE(${twitterHashtags.lastTrendingDate}) = CURRENT_DATE`
      ));

    return {
      total: totalResult.count,
      trending: trendingResult.count,
      activeToday: activeTodayResult.count
    };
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
        trendingScore: '95.5',
        engagementRate: '8.2',
        arabicContentScore: '98.0',
        isActive: true
      },
      {
        username: 'BBCArabic',
        handle: '@BBCArabic',
        displayName: 'BBC عربي',
        bio: 'الأخبار العالمية باللغة العربية',
        bioAr: 'الأخبار العالمية باللغة العربية',
        avatar: '/api/placeholder/avatar2.jpg',
        followersCount: '3.8M',
        followingCount: '890',
        tweetsCount: '67.2K',
        verified: true,
        profileUrl: 'https://twitter.com/BBCArabic',
        location: 'لندن، المملكة المتحدة',
        status: 'featured',
        priority: 9,
        trendingScore: '92.3',
        engagementRate: '7.8',
        arabicContentScore: '96.5',
        isActive: true
      },
      {
        username: 'AlJazeeraArabic',
        handle: '@AlJazeeraArabic',
        displayName: 'الجزيرة',
        bio: 'قناة الجزيرة الإخبارية',
        bioAr: 'قناة الجزيرة الإخبارية',
        avatar: '/api/placeholder/avatar3.jpg',
        followersCount: '5.1M',
        followingCount: '1.5K',
        tweetsCount: '89.4K',
        verified: true,
        profileUrl: 'https://twitter.com/AlJazeeraArabic',
        location: 'الدوحة، قطر',
        status: 'featured',
        priority: 10,
        trendingScore: '98.7',
        engagementRate: '9.1',
        arabicContentScore: '99.2',
        isActive: true
      }
    ];

    for (const profile of mockProfiles) {
      await this.addProfile(profile);
    }

    const mockTweets: InsertTwitterTweet[] = [
      {
        tweetId: '1234567890123456789',
        content: 'Breaking: Major developments in the Middle East region',
        contentAr: 'عاجل: تطورات مهمة في منطقة الشرق الأوسط',
        profileHandle: '@ArabNews24',
        authorName: 'عرب نيوز 24',
        postedAt: new Date(),
        likesCount: '2.5K',
        retweetsCount: '890',
        repliesCount: '340',
        status: 'trending',
        trendingScore: '94.2',
        engagementRate: '8.7',
        arabicContentScore: '97.5',
        isActive: true
      },
      {
        tweetId: '1234567890123456790',
        content: 'Technology news update from the Arab world',
        contentAr: 'آخر أخبار التكنولوجيا من العالم العربي',
        profileHandle: '@BBCArabic',
        authorName: 'BBC عربي',
        postedAt: new Date(Date.now() - 3600000),
        likesCount: '1.8K',
        retweetsCount: '650',
        repliesCount: '290',
        status: 'active',
        trendingScore: '89.1',
        engagementRate: '7.3',
        arabicContentScore: '95.8',
        isActive: true
      },
      {
        tweetId: '1234567890123456791',
        content: 'Sports highlights from around the region',
        contentAr: 'أبرز الأحداث الرياضية من المنطقة',
        profileHandle: '@AlJazeeraArabic',
        authorName: 'الجزيرة',
        postedAt: new Date(Date.now() - 7200000),
        likesCount: '3.2K',
        retweetsCount: '1.1K',
        repliesCount: '450',
        status: 'trending',
        trendingScore: '96.8',
        engagementRate: '9.5',
        arabicContentScore: '98.9',
        isActive: true
      }
    ];

    for (const tweet of mockTweets) {
      await this.addTweet(tweet);
    }

    const mockHashtags: InsertTwitterHashtag[] = [
      {
        hashtag: '#عاجل',
        hashtagAr: '#عاجل',
        description: 'Breaking news hashtag',
        descriptionAr: 'هاشتاغ الأخبار العاجلة',
        usageCount: 45600,
        status: 'trending',
        trendingScore: '97.2',
        category: 'news',
        language: 'ar',
        isActive: true
      },
      {
        hashtag: '#تكنولوجيا',
        hashtagAr: '#تكنولوجيا',
        description: 'Technology hashtag',
        descriptionAr: 'هاشتاغ التكنولوجيا',
        usageCount: 32400,
        status: 'trending',
        trendingScore: '89.5',
        category: 'technology',
        language: 'ar',
        isActive: true
      },
      {
        hashtag: '#رياضة',
        hashtagAr: '#رياضة',
        description: 'Sports hashtag',
        descriptionAr: 'هاشتاغ الرياضة',
        usageCount: 28900,
        status: 'active',
        trendingScore: '85.3',
        category: 'sports',
        language: 'ar',
        isActive: true
      },
      {
        hashtag: '#سياسة',
        hashtagAr: '#سياسة',
        description: 'Politics hashtag',
        descriptionAr: 'هاشتاغ السياسة',
        usageCount: 39200,
        status: 'trending',
        trendingScore: '92.8',
        category: 'politics',
        language: 'ar',
        isActive: true
      },
      {
        hashtag: '#اقتصاد',
        hashtagAr: '#اقتصاد',
        description: 'Economy hashtag',
        descriptionAr: 'هاشتاغ الاقتصاد',
        usageCount: 24700,
        status: 'active',
        trendingScore: '81.6',
        category: 'business',
        language: 'ar',
        isActive: true
      }
    ];

    for (const hashtag of mockHashtags) {
      await this.addHashtag(hashtag);
    }
  }
}

export const twitterService = new TwitterService();