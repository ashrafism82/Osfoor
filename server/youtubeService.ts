/**
 * YouTube Service - Arabic Content Trending Algorithm with Admin Controls
 * Fetches trending Arabic YouTube content with comprehensive admin management
 */

import { db } from './db';
import { 
  youtubeChannels, 
  youtubeVideos, 
  youtubeChannelBlacklist, 
  youtubeVideoBlacklist,
  youtubeRemovedChannels,
  youtubeAdminLogs 
} from '../shared/schema';
import { eq, desc, and, notInArray, inArray } from 'drizzle-orm';
import Parser from 'rss-parser';

interface YouTubeAPIVideo {
  id: { videoId: string };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      medium: { url: string };
      high?: { url: string };
    };
    channelTitle: string;
    channelId: string;
    publishedAt: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
  };
  contentDetails?: {
    duration: string;
  };
}

interface YouTubeAPIChannel {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      medium: { url: string };
      high?: { url: string };
    };
  };
  statistics: {
    subscriberCount: string;
    videoCount: string;
  };
}

class YouTubeService {
  private readonly API_KEY: string;
  private readonly BASE_URL = 'https://www.googleapis.com/youtube/v3';
  private readonly INVIDIOUS_INSTANCES = [
    'https://yewtu.be',
    'https://invidious.nerdvpn.de', 
    'https://invidious.f5.si',
    'https://inv.nadeko.net',
    'https://invidious.slipfox.xyz'
  ];
  private currentInstanceIndex = 0;
  private cache: Map<string, { data: any; expires: number }> = new Map();
  private readonly CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours

  constructor() {
    this.API_KEY = process.env.YOUTUBE_API_KEY || '';
    console.log('YouTube Service: Using RSS.app filtered feeds with YouTube API fallback');
    // Clear cache on startup to ensure fresh data
    this.clearCache();
  }

  /**
   * Get current Invidious instance with rotation for failover
   */
  private getCurrentInstance(): string {
    return this.INVIDIOUS_INSTANCES[this.currentInstanceIndex];
  }

  /**
   * Rotate to next Invidious instance on failure
   */
  private rotateInstance(): void {
    this.currentInstanceIndex = (this.currentInstanceIndex + 1) % this.INVIDIOUS_INSTANCES.length;
    console.log(`Rotated to Invidious instance: ${this.getCurrentInstance()}`);
  }

  /**
   * Make API request to Invidious with failover
   */
  private async makeInvidiousRequest(endpoint: string, params: Record<string, any> = {}): Promise<any> {
    const searchParams = new URLSearchParams(params).toString();
    const url = `${this.getCurrentInstance()}/api/v1${endpoint}${searchParams ? '?' + searchParams : ''}`;
    
    let attempts = 0;
    const maxAttempts = this.INVIDIOUS_INSTANCES.length;

    while (attempts < maxAttempts) {
      try {
        console.log(`Invidious request attempt ${attempts + 1}: ${url}`);
        const response = await fetch(url, {
          timeout: 10000,
          headers: {
            'User-Agent': 'Osfoor-News-Aggregator/1.0'
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`Invidious request successful: ${url}`);
        return data;
      } catch (error) {
        console.warn(`Invidious instance ${this.getCurrentInstance()} failed:`, error.message);
        this.rotateInstance();
        attempts++;
      }
    }

    throw new Error('All Invidious instances failed');
  }

  /**
   * Get trending Arabic videos with admin filtering
   */
  async getTrendingVideos(limit: number = 12): Promise<any[]> {
    try {
      // Get blacklisted channels and videos
      const blacklistedChannels = await this.getBlacklistedChannels();
      const blacklistedVideos = await this.getBlacklistedVideos();
      
      // Get manually added featured videos first
      const featuredVideos = await this.getFeaturedVideos(limit);
      
      // If we have enough featured videos, return them
      if (featuredVideos.length >= limit) {
        return featuredVideos.slice(0, limit);
      }
      
      // Fetch trending videos using RSS feeds (free) or API (fallback)
      const apiVideos = this.API_KEY ? 
        await this.fetchTrendingFromAPI(limit * 3) : 
        await this.fetchTrendingFromRSS(limit * 3);
      
      // Filter and combine with featured videos
      const filteredVideos = this.filterVideos(apiVideos, blacklistedChannels, blacklistedVideos);
      
      // Combine featured and API videos, prioritizing featured
      const combinedVideos = [...featuredVideos];
      for (const video of filteredVideos) {
        if (combinedVideos.length >= limit) break;
        if (!combinedVideos.find(v => v.videoId === video.videoId)) {
          combinedVideos.push(video);
        }
      }
      
      return combinedVideos.slice(0, limit);
    } catch (error) {
      console.error('Error fetching trending videos:', error);
      // Return stored videos as fallback
      return await this.getStoredVideos(limit);
    }
  }

  /**
   * Get trending Arabic YouTube channels
   */
  async getTrendingChannels(limit: number = 6): Promise<any[]> {
    try {
      // Get whitelisted channels first  
      const whitelistedChannels = await this.getWhitelistedChannels(limit * 2); // Get more to shuffle
      
      if (whitelistedChannels.length >= limit) {
        // Shuffle whitelisted channels to ensure fair exposure
        return this.shuffleArray(whitelistedChannels).slice(0, limit);
      }
      
      // Fetch trending channels from API
      const apiChannels = await this.fetchTrendingChannelsFromAPI(limit * 2);
      
      // Get blacklisted and removed channels
      const blacklistedChannels = await this.getBlacklistedChannels();
      const removedChannels = await this.getRemovedChannels();
      
      // Filter API channels (exclude blacklisted and permanently removed)
      const filteredChannels = apiChannels.filter(channel => 
        !blacklistedChannels.includes(channel.channelId) &&
        !removedChannels.includes(channel.channelId)
      );
      
      // Combine whitelisted and filtered API channels
      const combinedChannels = [...whitelistedChannels];
      for (const channel of filteredChannels) {
        if (combinedChannels.length >= limit) break;
        if (!combinedChannels.find(c => c.channelId === channel.channelId)) {
          combinedChannels.push(channel);
        }
      }
      
      // If we still don't have enough channels, add stored channels as fallback (but filter out removed ones)
      if (combinedChannels.length < limit) {
        const storedChannels = await this.getStoredChannels(limit - combinedChannels.length);
        for (const channel of storedChannels) {
          if (combinedChannels.length >= limit) break;
          if (!combinedChannels.find(c => c.channelId === channel.channelId) &&
              !removedChannels.includes(channel.channelId)) {
            combinedChannels.push(channel);
          }
        }
        
        // If still not enough, add hardcoded fallback channels (but filter out removed ones)
        if (combinedChannels.length < limit) {
          const fallbackChannels = this.getFallbackChannels();
          for (const channel of fallbackChannels) {
            if (combinedChannels.length >= limit) break;
            if (!combinedChannels.find(c => c.channelId === channel.channelId) &&
                !removedChannels.includes(channel.channelId)) {
              combinedChannels.push(channel);
            }
          }
        }
      }
      
      // Shuffle channels to ensure fair exposure when displaying fewer than total available
      const shuffledChannels = this.shuffleArray([...combinedChannels]);
      return shuffledChannels.slice(0, limit);
    } catch (error) {
      console.error('Error fetching trending channels:', error);
      // Even in error fallback, respect removed channels
      const removedChannels = await this.getRemovedChannels();
      const storedChannels = await this.getStoredChannels(limit * 2);
      const filteredChannels = storedChannels.filter(channel => !removedChannels.includes(channel.channelId));
      return this.shuffleArray(filteredChannels).slice(0, limit);
    }
  }

  /**
   * Fetch trending videos using free RSS feeds (no API costs)
   */
  private async fetchTrendingFromRSS(limit: number): Promise<any[]> {
    const cacheKey = `trending_videos_rss_${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    try {
      // Use RSS.app feeds directly like other methods
      console.log('Fetching trending videos from RSS.app YouTube feeds...');
      const videos = await this.fetchFromRSSAppFeeds(limit);
      
      if (videos && videos.length > 0) {
        console.log(`RSS.app feeds returned ${videos.length} trending videos`);
        this.cache.set(cacheKey, { data: videos, expires: Date.now() + this.CACHE_DURATION });
        return videos;
      }
    } catch (error) {
      console.error('Error fetching from RSS.app feeds:', error);
    }

    // Fallback to native RSS feeds if RSS.app fails
    const channels = await this.getStoredChannels(20);
    const allVideos = [];

    for (const channel of channels) {
      try {
        const videos = await this.fetchChannelVideosFromRSS(channel.channelId, 3);
        allVideos.push(...videos);
      } catch (error) {
        console.error(`Error fetching RSS for channel ${channel.channelId}:`, error);
      }
    }

    // Sort by publish date and filter
    const sortedVideos = allVideos
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, limit);

    this.cache.set(cacheKey, { data: sortedVideos, expires: Date.now() + this.CACHE_DURATION });
    return sortedVideos;
  }

  /**
   * Parse YouTube RSS feed
   */
  private async parseYouTubeRSS(xmlText: string, channel: any): Promise<any[]> {
    const videos = [];
    
    // Simple XML parsing for YouTube RSS
    const entryMatches = xmlText.match(/<entry>(.*?)<\/entry>/gs) || [];
    
    for (const entryMatch of entryMatches) {
      try {
        const videoId = this.extractXMLValue(entryMatch, 'yt:videoId');
        const title = this.extractXMLValue(entryMatch, 'title');
        const publishedAt = this.extractXMLValue(entryMatch, 'published');
        const description = this.extractXMLValue(entryMatch, 'media:description') || '';
        
        if (videoId && title) {
          videos.push({
            videoId,
            title,
            titleAr: title, // You can add translation here if needed
            description: description.substring(0, 200),
            channelId: channel.channelId,
            channelName: channel.name || channel.nameAr || 'Unknown Channel',
            thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`,
            publishedAt,
            views: '0', // RSS doesn't provide view count
            likes: '0',
            duration: '0:00', // RSS doesn't provide duration
            language: 'ar',
            status: 'active',
            priority: 0,
            isActive: true,
            source: 'rss'
          });
        }
      } catch (error) {
        console.error('Error parsing RSS entry:', error);
      }
    }
    
    return videos;
  }

  /**
   * Extract value from XML string
   */
  private extractXMLValue(xml: string, tag: string): string {
    const match = xml.match(new RegExp(`<${tag}[^>]*>([^<]*)<\/${tag}>`, 'i'));
    return match ? match[1].trim() : '';
  }

  /**
   * Fetch trending videos from YouTube API (fallback method)
   */
  /**
   * Fetch trending videos from RSS.app filtered YouTube feeds
   */
  private async fetchTrendingFromAPI(limit: number): Promise<any[]> {
    const cacheKey = `trending_videos_${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    try {
      // Use RSS.app filtered YouTube feeds for reliable, cost-free content
      console.log('Fetching trending videos from RSS.app YouTube feeds...');
      let allVideos = [];

      // Get videos from RSS-enabled YouTube channels
      const rssVideos = await this.fetchTrendingFromRSS(limit * 2);
      allVideos.push(...rssVideos);

      // Get videos from whitelisted channels via RSS feeds
      const whitelistedChannels = await this.getWhitelistedChannels(8);
      for (const channel of whitelistedChannels.slice(0, 4)) {
        try {
          const channelVideos = await this.fetchChannelVideosFromRSS(channel.channelId, 3);
          allVideos.push(...channelVideos);
        } catch (error) {
          console.warn(`Failed to fetch videos from channel ${channel.channelId}:`, error.message);
        }
      }

      // Remove duplicates and filter
      const uniqueVideos = allVideos.filter((video, index, self) => 
        index === self.findIndex(v => v.videoId === video.videoId)
      );
      
      const filteredVideos = uniqueVideos
        .filter(video => !this.isMusicVideo(video))
        .slice(0, limit);

      console.log(`RSS.app feeds returned ${filteredVideos.length} trending videos`);
      this.cache.set(cacheKey, { data: filteredVideos, expires: Date.now() + this.CACHE_DURATION });
      return filteredVideos;

    } catch (error) {
      console.error('RSS.app trending fetch failed, trying YouTube API fallback:', error.message);
      
      // Fallback to YouTube API if available
      if (this.API_KEY) {
        return this.fetchTrendingFromYouTubeAPI(limit);
      } else {
        console.log('No YouTube API key available, using RSS method');
        return this.fetchTrendingFromRSS(limit);
      }
    }
  }

  /**
   * YouTube API fallback method
   */
  private async fetchTrendingFromYouTubeAPI(limit: number): Promise<any[]> {
    const arabicSearchTerms = ['أخبار عربية', 'أخبار الشرق الأوسط', 'وثائقي عربي'];
    let allVideos = [];
    const videosPerSearch = Math.ceil((limit * 3) / arabicSearchTerms.length);
    
    for (const searchTerm of arabicSearchTerms.slice(0, 3)) {
      try {
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?` +
          `part=snippet&type=video&maxResults=${videosPerSearch}&` +
          `q=${encodeURIComponent(searchTerm)}&` +
          `regionCode=SA&relevanceLanguage=ar&` +
          `order=relevance&publishedAfter=${this.getRecentDate()}&` +
          `key=${this.API_KEY}`;

        const response = await fetch(searchUrl);
        if (response.ok) {
          const data = await response.json();
          const videos = await this.enrichVideoData(data.items || []);
          allVideos.push(...videos);
        }
      } catch (error) {
        console.error(`YouTube API error for term ${searchTerm}:`, error);
      }
    }
    
    const uniqueVideos = allVideos.filter((video, index, self) => 
      index === self.findIndex(v => v.videoId === video.videoId)
    );
    
    return uniqueVideos
      .filter(video => !this.isMusicVideo(video))
      .slice(0, limit);
  }

  /**
   * Fetch trending channels from YouTube API
   */
  /**
   * Fetch trending channels using RSS.app filtered feeds with YouTube API fallback
   */
  private async fetchTrendingChannelsFromAPI(limit: number): Promise<any[]> {
    try {
      console.log('Fetching trending channels from RSS.app filtered feeds...');
      
      // Popular Arabic channels (using verified channel IDs)
      const arabicChannelIds = [
        'UCelk6aHijZq-GJBBB9YpReA', // BBC Arabic
        'UCYfdidRxbB8Qhf0Nx7ioOYw', // YouTube News
        'UCfBhakKVyGWSluiCHSoDlrQ', // Al Jazeera Arabic
        'UCpUkCnZSGWlSjgOJbfC6_aw', // Al Arabiya
        'UC-yS9J2qBUU4c23lR8RbDNQ', // Sky News Arabic
        'UCHCNc_dC3KTigHlUPiA3j4A', // Al Ghad TV
        'UCCOqrp9HTQOWKRDx9z2nojA', // Jordan TV
        'UCH5ej8EvTXNZXbKxSDZUJOQ', // Dubai TV
      ];

      const channels = [];

      // Validate each channel via RSS feed and get basic info
      for (const channelId of arabicChannelIds.slice(0, limit)) {
        try {
          const recentVideos = await this.fetchChannelVideosFromRSS(channelId, 1);
          
          if (recentVideos.length > 0) {
            const video = recentVideos[0];
            channels.push({
              channelId: channelId,
              name: video.channelName || 'Arabic News Channel',
              nameAr: video.channelName || 'قناة أخبار عربية',
              description: `Active channel with recent video: ${video.title}`,
              avatar: video.thumbnail || '',
              subscribers: 'RSS',
              videoCount: '1+',
              channelUrl: `https://www.youtube.com/channel/${channelId}`,
              status: 'active',
              priority: 0,
              isActive: true
            });
          }
        } catch (error) {
          console.warn(`RSS validation failed for channel ${channelId}:`, error.message);
        }
      }

      console.log(`RSS.app returned ${channels.length} channels out of ${arabicChannelIds.length} requested`);
      return channels;

    } catch (error) {
      console.error('RSS.app channels fetch failed, trying YouTube API fallback:', error.message);
      
      // Fallback to YouTube API if available
      if (this.API_KEY) {
        return this.fetchTrendingChannelsFromYouTubeAPI(limit);
      } else {
        throw new Error('No API sources available for channel data');
      }
    }
  }

  /**
   * YouTube API fallback for channels
   */
  private async fetchTrendingChannelsFromYouTubeAPI(limit: number): Promise<any[]> {
    const arabicChannelIds = [
      'UCelk6aHijZq-GJBBB9YpReA', 'UCYfdidRxbB8Qhf0Nx7ioOYw', 'UCfBhakKVyGWSluiCHSoDlrQ',
      'UCpUkCnZSGWlSjgOJbfC6_aw', 'UC-yS9J2qBUU4c23lR8RbDNQ', 'UCHCNc_dC3KTigHlUPiA3j4A',
      'UCCOqrp9HTQOWKRDx9z2nojA', 'UCH5ej8EvTXNZXbKxSDZUJOQ'
    ];

    const channelUrl = `https://www.googleapis.com/youtube/v3/channels?` +
      `part=snippet,statistics&` +
      `id=${arabicChannelIds.join(',')}&` +
      `key=${this.API_KEY}`;

    const response = await fetch(channelUrl);
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`YouTube API returned ${data.items?.length || 0} channels out of ${arabicChannelIds.length} requested`);
    return this.formatChannelData(data.items || []);
  }

  /**
   * Enrich video data with additional details
   */
  private async enrichVideoData(videos: YouTubeAPIVideo[]): Promise<any[]> {
    if (!videos.length) return [];

    const videoIds = videos.map(v => v.id.videoId).join(',');
    const detailsUrl = `${this.BASE_URL}/videos?` +
      `part=statistics,contentDetails&` +
      `id=${videoIds}&` +
      `key=${this.API_KEY}`;

    try {
      const response = await fetch(detailsUrl);
      const detailsData = await response.json();
      const detailsMap = new Map();
      
      detailsData.items?.forEach((item: any) => {
        detailsMap.set(item.id, item);
      });

      return videos.map(video => {
        const details = detailsMap.get(video.id.videoId);
        return {
          videoId: video.id.videoId,
          title: video.snippet.title,
          titleAr: video.snippet.title, // Will be translated if needed
          description: video.snippet.description,
          thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium.url,
          channelId: video.snippet.channelId,
          channelName: video.snippet.channelTitle,
          publishedAt: new Date(video.snippet.publishedAt),
          views: details?.statistics?.viewCount || '0',
          likes: details?.statistics?.likeCount || '0',
          duration: this.formatDuration(details?.contentDetails?.duration || 'PT0S'),
          videoUrl: `https://www.youtube.com/watch?v=${video.id.videoId}`,
          embedUrl: `https://www.youtube.com/embed/${video.id.videoId}`,
          language: 'ar',
          status: 'active',
          priority: 0,
          isActive: true
        };
      });
    } catch (error) {
      console.error('Error enriching video data:', error);
      return videos.map(video => ({
        videoId: video.id.videoId,
        title: video.snippet.title,
        titleAr: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.medium.url,
        channelId: video.snippet.channelId,
        channelName: video.snippet.channelTitle,
        publishedAt: new Date(video.snippet.publishedAt),
        views: '0',
        likes: '0',
        duration: '0:00',
        videoUrl: `https://www.youtube.com/watch?v=${video.id.videoId}`,
        embedUrl: `https://www.youtube.com/embed/${video.id.videoId}`,
        language: 'ar',
        status: 'active',
        priority: 0,
        isActive: true
      }));
    }
  }

  /**
   * Check if a video is a music video based on title, description, and channel
   */
  private isMusicVideo(video: any): boolean {
    const title = video.title?.toLowerCase() || '';
    const description = video.description?.toLowerCase() || '';
    const channelName = video.channelName?.toLowerCase() || '';

    // Music-related keywords in Arabic and English
    const musicKeywords = [
      // Arabic music keywords
      'أغنية', 'أغاني', 'موسيقى', 'فيديو كليب', 'كليب', 'مطرب', 'مطربة', 'فرقة',
      'موسيقي', 'غناء', 'أداء موسيقي', 'حفلة موسيقية', 'أوبرا', 'راب', 'هيب هوب',
      'بوب', 'روك', 'جاز', 'كلاسيكية', 'شعبي', 'تراثي', 'عود', 'بيانو', 'جيتار',
      'طبلة', 'ناي', 'كمان', 'ساكسفون', 'ترومبيت', 'درامز', 'بيس',
      
      // English music keywords
      'music', 'song', 'album', 'track', 'artist', 'band', 'singer', 'rapper',
      'musician', 'concert', 'live performance', 'music video', 'mv', 'official video',
      'audio', 'lyric', 'lyrics', 'cover', 'remix', 'acoustic', 'instrumental',
      'piano', 'guitar', 'drums', 'bass', 'violin', 'saxophone', 'trumpet',
      'hip hop', 'rap', 'pop', 'rock', 'jazz', 'classical', 'folk', 'country',
      'electronic', 'edm', 'dance', 'house', 'techno', 'dubstep', 'trap',
      'rnb', 'soul', 'blues', 'reggae', 'metal', 'punk', 'indie', 'alternative'
    ];

    // Music channel indicators
    const musicChannelKeywords = [
      'music', 'records', 'entertainment', 'vevo', 'official', 'موسيقى', 'أغاني'
    ];

    // Check title and description for music keywords
    const haseMusicKeywords = musicKeywords.some(keyword => 
      title.includes(keyword) || description.includes(keyword)
    );

    // Check channel name for music indicators
    const isMusicChannel = musicChannelKeywords.some(keyword => 
      channelName.includes(keyword)
    );

    // Additional checks for common music video patterns
    const hasMusicVideoPattern = (
      title.includes('official video') ||
      title.includes('music video') ||
      title.includes('mv') ||
      title.includes('فيديو كليب') ||
      title.includes('كليب رسمي') ||
      /\b(ft\.|feat\.|featuring)\b/i.test(title) ||
      /\[\s*(official|music|video|mv)\s*\]/i.test(title) ||
      /\(\s*(official|music|video|mv)\s*\)/i.test(title)
    );

    return haseMusicKeywords || isMusicChannel || hasMusicVideoPattern;
  }

  /**
   * Format channel data from API response
   */
  private formatChannelData(channels: YouTubeAPIChannel[]): any[] {
    return channels.map(channel => ({
      channelId: channel.id,
      name: channel.snippet.title,
      nameAr: channel.snippet.title,
      description: channel.snippet.description,
      avatar: channel.snippet.thumbnails.high?.url || channel.snippet.thumbnails.medium.url,
      subscribers: this.formatNumber(channel.statistics.subscriberCount),
      videoCount: this.formatNumber(channel.statistics.videoCount),
      channelUrl: `https://www.youtube.com/channel/${channel.id}`,
      status: 'active',
      priority: 0,
      isActive: true
    }));
  }

  /**
   * Get featured/manually added videos
   */
  private async getFeaturedVideos(limit: number): Promise<any[]> {
    const videos = await db.select()
      .from(youtubeVideos)
      .where(and(
        eq(youtubeVideos.isActive, true),
        eq(youtubeVideos.status, 'featured')
      ))
      .orderBy(desc(youtubeVideos.priority), desc(youtubeVideos.dateAdded))
      .limit(limit);

    return videos;
  }

  /**
   * Get whitelisted channels
   */
  private async getWhitelistedChannels(limit: number): Promise<any[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(and(
        eq(youtubeChannels.isActive, true),
        eq(youtubeChannels.status, 'whitelisted')
      ))
      .orderBy(desc(youtubeChannels.priority), desc(youtubeChannels.dateAdded))
      .limit(limit);

    return channels;
  }

  /**
   * Get blacklisted channel IDs
   */
  private async getBlacklistedChannels(): Promise<string[]> {
    const blacklisted = await db.select({ channelId: youtubeChannelBlacklist.channelId })
      .from(youtubeChannelBlacklist)
      .where(eq(youtubeChannelBlacklist.isActive, true));

    return blacklisted.map(item => item.channelId);
  }

  /**
   * Get permanently removed channel IDs
   */
  private async getRemovedChannels(): Promise<string[]> {
    const removed = await db.select({ channelId: youtubeRemovedChannels.channelId })
      .from(youtubeRemovedChannels)
      .where(eq(youtubeRemovedChannels.isActive, true));

    return removed.map(item => item.channelId);
  }

  /**
   * Get blacklisted video IDs
   */
  private async getBlacklistedVideos(): Promise<string[]> {
    const blacklisted = await db.select({ videoId: youtubeVideoBlacklist.videoId })
      .from(youtubeVideoBlacklist)
      .where(eq(youtubeVideoBlacklist.isActive, true));

    return blacklisted.map(item => item.videoId);
  }

  /**
   * Get stored videos as fallback
   */
  private async getStoredVideos(limit: number): Promise<any[]> {
    const videos = await db.select()
      .from(youtubeVideos)
      .where(eq(youtubeVideos.isActive, true))
      .orderBy(desc(youtubeVideos.priority), desc(youtubeVideos.dateAdded))
      .limit(limit * 2); // Get extra to account for filtering

    // Filter out music videos from stored videos too
    const filteredVideos = videos.filter(video => !this.isMusicVideo(video));
    
    return filteredVideos.slice(0, limit);
  }

  /**
   * Get stored channels as fallback
   */
  private async getStoredChannels(limit: number): Promise<any[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.isActive, true))
      .orderBy(desc(youtubeChannels.priority), desc(youtubeChannels.dateAdded))
      .limit(limit);

    return channels;
  }

  /**
   * Get hardcoded fallback channels
   */
  private getFallbackChannels(): any[] {
    return [
      {
        channelId: 'UC_Al-Jazeera_Arabic',
        name: 'قناة الجزيرة',
        nameAr: 'قناة الجزيرة',
        description: 'قناة الجزيرة الإخبارية - آخر الأخبار من العالم العربي والعالم',
        avatar: '/api/placeholder/80/80',
        subscribers: '25.2M',
        videoCount: '156K',
        channelUrl: 'https://www.youtube.com/channel/UC_Al-Jazeera_Arabic',
        status: 'active',
        priority: 10,
        isActive: true
      },
      {
        channelId: 'UC_AlArabiya_News',
        name: 'العربية',
        nameAr: 'العربية',
        description: 'قناة العربية الإخبارية - أخبار عاجلة من الشرق الأوسط والعالم',
        avatar: '/api/placeholder/80/80',
        subscribers: '18.7M',
        videoCount: '89K',
        channelUrl: 'https://www.youtube.com/channel/UC_AlArabiya_News',
        status: 'active',
        priority: 9,
        isActive: true
      }
    ];
  }

  /**
   * Filter videos based on admin controls and content policies
   */
  private filterVideos(videos: any[], blacklistedChannels: string[], blacklistedVideos: string[]): any[] {
    return videos.filter(video => 
      !blacklistedChannels.includes(video.channelId) &&
      !blacklistedVideos.includes(video.videoId) &&
      !this.isMusicVideo(video)
    );
  }

  /**
   * Format duration from ISO 8601 to readable format
   */
  private formatDuration(isoDuration: string): string {
    const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '0:00';

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Format subscriber/view counts
   */
  private formatNumber(numStr: string): string {
    const num = parseInt(numStr);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  }

  /**
   * Get recent date for API filtering
   */
  private getRecentDate(): string {
    const date = new Date();
    date.setDate(date.getDate() - 7); // Last 7 days
    return date.toISOString();
  }

  /**
   * Clear cache for immediate updates
   */
  /**
   * Fetch videos from a specific YouTube channel using RSS feeds
   */
  private async fetchChannelVideosFromRSS(channelId: string, limit: number = 5): Promise<any[]> {
    try {
      // Use native YouTube RSS feed - free and reliable
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
      console.log(`Fetching RSS feed for channel ${channelId}...`);
      
      const response = await fetch(rssUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Osfoor-News-Aggregator/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`RSS fetch failed: ${response.status}`);
      }

      const xmlText = await response.text();
      
      // Use RSS parser from existing infrastructure
      const parser = new Parser({
        headers: {
          'User-Agent': 'Osfoor-News-Aggregator/1.0'
        }
      });
      const feed = await parser.parseString(xmlText);

      if (!feed.items || feed.items.length === 0) {
        console.warn(`No videos found in RSS feed for channel ${channelId}`);
        return [];
      }

      const videos = feed.items.slice(0, limit).map(item => {
        const videoId = this.extractVideoIdFromUrl(item.link);
        // Ensure proper YouTube URL format
        const videoUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : item.link;
        
        return {
          videoId: videoId,
          title: item.title,
          titleAr: item.title,
          description: item.contentSnippet || item.content || '',
          thumbnail: this.extractThumbnailFromContent(item.content) || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          channelId: channelId,
          channelName: feed.title ? feed.title.replace(' - YouTube', '') : 'YouTube Channel',
          publishedAt: new Date(item.pubDate || item.isoDate),
          views: '0', // RSS doesn't provide view count
          likes: '0',
          duration: '0:00', // RSS doesn't provide duration
          videoUrl: videoUrl,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
          language: 'ar',
          status: 'active',
          priority: 0,
          isActive: true
        };
      });

      console.log(`RSS feed returned ${videos.length} videos for channel ${channelId}`);
      return videos;

    } catch (error) {
      console.error(`Error fetching RSS feed for channel ${channelId}:`, error.message);
      return [];
    }
  }

  /**
   * Extract video ID from YouTube URL
   */
  private extractVideoIdFromUrl(url: string): string {
    if (!url) return '';
    
    // Handle various YouTube URL formats including shorts
    const patterns = [
      /[?&]v=([^&]+)/,           // ?v=videoId
      /\/watch\?v=([^&]+)/,      // /watch?v=videoId  
      /youtu\.be\/([^?]+)/,      // youtu.be/videoId
      /\/embed\/([^?]+)/,        // /embed/videoId
      /\/v\/([^?]+)/,            // /v/videoId
      /\/shorts\/([^?]+)/        // /shorts/videoId
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        console.log(`Extracted video ID: ${match[1]} from URL: ${url}`);
        return match[1];
      }
    }
    
    console.warn(`Could not extract video ID from URL: ${url}`);
    return '';
  }

  /**
   * Extract thumbnail URL from RSS content
   */
  private extractThumbnailFromContent(content: string): string | null {
    if (!content) return null;
    const match = content.match(/src="([^"]*jpg[^"]*)"/);
    return match ? match[1] : null;
  }

  /**
   * Shuffle array using Fisher-Yates algorithm for fair channel exposure
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Admin method: Restore a removed channel (allow it to be re-added)
   */
  async restoreRemovedChannel(channelId: string, adminUser: string): Promise<void> {
    await db.update(youtubeRemovedChannels)
      .set({ isActive: false })
      .where(eq(youtubeRemovedChannels.channelId, channelId));

    await this.logAdminAction('restore_channel', 'channel', channelId, adminUser, {
      action: 'Restored removed channel - can be re-added'
    });
  }

  /**
   * Admin method: Add channel to whitelist
   */
  async addChannelToWhitelist(channelData: any, adminUser: string): Promise<void> {
    // Fetch channel details from Invidious with YouTube API fallback
    const channelDetails = await this.getChannelInfo(channelData.channelId);
    
    if (!channelDetails) {
      throw new Error('Channel not found or invalid channel ID');
    }

    const fullChannelData = {
      channelId: channelData.channelId,
      name: channelDetails.name,
      nameAr: channelDetails.nameAr || channelDetails.name,
      description: channelDetails.description,
      avatar: channelDetails.avatar,
      subscribers: channelDetails.subscribers,
      videoCount: channelDetails.videoCount,
      channelUrl: channelData.channelUrl,
      status: channelData.status || 'whitelisted',
      priority: channelData.priority || 0,
      isActive: true
    };

    await db.insert(youtubeChannels).values(fullChannelData);

    await this.logAdminAction('add_channel_whitelist', 'channel', channelData.channelId, adminUser, {
      action: 'Added channel to whitelist',
      channelData: fullChannelData
    });
  }

  /**
   * Resolve channel handle/username to actual channel ID
   */
  async resolveChannelId(channelIdentifier: string): Promise<string | null> {
    try {
      // Try searching for the channel by handle/username
      const searchUrl = `${this.BASE_URL}/search?` +
        `part=snippet&type=channel&` +
        `q=${encodeURIComponent(channelIdentifier)}&` +
        `maxResults=1&` +
        `key=${this.API_KEY}`;

      const response = await fetch(searchUrl);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.items || data.items.length === 0) {
        return null;
      }

      return data.items[0].snippet.channelId;
    } catch (error) {
      console.error('Error resolving channel ID:', error);
      return null;
    }
  }

  /**
   * Fetch detailed channel information from YouTube API
   */
  /**
   * Get channel info by ID using RSS.app integration and YouTube API fallback
   */
  async getChannelInfo(channelId: string): Promise<any> {
    try {
      // First try to get channel info via RSS feed validation
      console.log(`Validating channel ${channelId} via RSS feed...`);
      const recentVideos = await this.fetchChannelVideosFromRSS(channelId, 1);
      
      if (recentVideos.length > 0) {
        const video = recentVideos[0];
        return {
          channelId: channelId,
          name: video.channelName || 'YouTube Channel',
          nameAr: video.channelName || 'قناة يوتيوب',
          description: `Channel with recent video: ${video.title}`,
          avatar: video.thumbnail || '',
          subscribers: '0', // RSS doesn't provide subscriber count
          videoCount: '1+', // At least 1 video confirmed
          channelUrl: `https://www.youtube.com/channel/${channelId}`,
          status: 'active',
          priority: 0,
          isActive: true
        };
      }
    } catch (error) {
      console.warn(`RSS validation failed for channel ${channelId}:`, error.message);
    }

    // Fallback to YouTube API for detailed channel info
    if (!this.API_KEY) {
      throw new Error('Channel not found via RSS and YouTube API not configured');
    }

    try {
      const channelUrl = `https://www.googleapis.com/youtube/v3/channels?` +
        `part=snippet,statistics&` +
        `id=${channelId}&` +
        `key=${this.API_KEY}`;

      const response = await fetch(channelUrl);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.items || data.items.length === 0) {
        throw new Error('Channel not found');
      }

      const channel = data.items[0];
      
      return {
        channelId: channel.id,
        name: channel.snippet.title,
        nameAr: channel.snippet.title,
        description: channel.snippet.description || '',
        avatar: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.medium?.url || '',
        subscribers: this.formatNumber(channel.statistics.subscriberCount || '0'),
        videoCount: this.formatNumber(channel.statistics.videoCount || '0'),
        channelUrl: `https://www.youtube.com/channel/${channel.id}`,
        status: 'active',
        priority: 0,
        isActive: true
      };
    } catch (error) {
      console.error('Error fetching channel details from YouTube API:', error);
      throw error;
    }
  }

  private async fetchChannelDetails(channelId: string): Promise<any | null> {
    try {
      const details = await this.getChannelInfo(channelId);
      return {
        name: details.name,
        nameAr: details.nameAr,
        description: details.description,
        avatar: details.avatar,
        subscribers: details.subscribers,
        videoCount: details.videoCount
      };
    } catch (error) {
      console.error('Error fetching channel details:', error);
      return null;
    }
  }

  /**
   * Admin method: Add video to featured list
   */
  async addVideoToFeatured(videoData: any, adminUser: string): Promise<void> {
    await db.insert(youtubeVideos).values({
      ...videoData,
      status: 'featured',
      manualAdd: true
    });

    await this.logAdminAction('add_video_featured', 'video', videoData.videoId, adminUser, {
      action: 'Added video to featured list',
      videoData
    });
  }

  /**
   * Admin method: Blacklist channel
   */
  async blacklistChannel(channelId: string, reason: string, adminUser: string): Promise<void> {
    await db.insert(youtubeChannelBlacklist).values({
      channelId,
      reason,
      bannedBy: adminUser
    });

    await this.logAdminAction('blacklist_channel', 'channel', channelId, adminUser, {
      action: 'Blacklisted channel',
      reason
    });
  }

  /**
   * Admin method: Blacklist video
   */
  async blacklistVideo(videoId: string, reason: string, adminUser: string): Promise<void> {
    await db.insert(youtubeVideoBlacklist).values({
      videoId,
      reason,
      bannedBy: adminUser
    });

    await this.logAdminAction('blacklist_video', 'video', videoId, adminUser, {
      action: 'Blacklisted video',
      reason
    });
  }

  /**
   * Admin method: Completely remove video
   */
  async removeVideo(videoId: string, reason: string, adminUser: string): Promise<void> {
    // Remove from videos table
    await db.delete(youtubeVideos).where(eq(youtubeVideos.videoId, videoId));
    
    // Remove from blacklist if exists
    await db.delete(youtubeVideoBlacklist).where(eq(youtubeVideoBlacklist.videoId, videoId));

    await this.logAdminAction('remove_video', 'video', videoId, adminUser, {
      action: 'Removed video completely',
      reason
    });
  }

  /**
   * Admin method: Completely remove channel
   */
  async removeChannel(channelId: string, reason: string, adminUser: string): Promise<void> {
    // Remove all videos from this channel first
    await db.delete(youtubeVideos).where(eq(youtubeVideos.channelId, channelId));
    
    // Remove from channels table
    await db.delete(youtubeChannels).where(eq(youtubeChannels.channelId, channelId));
    
    // Remove from blacklist if exists
    await db.delete(youtubeChannelBlacklist).where(eq(youtubeChannelBlacklist.channelId, channelId));

    // Add to permanently removed channels to prevent re-adding
    await db.insert(youtubeRemovedChannels).values({
      channelId,
      reason,
      removedBy: adminUser,
      isActive: true
    }).onConflictDoNothing();

    await this.logAdminAction('remove_channel', 'channel', channelId, adminUser, {
      action: 'Removed channel completely',
      reason
    });
  }

  /**
   * Log admin actions
   */
  private async logAdminAction(action: string, targetType: string, targetId: string, adminUser: string, data: any): Promise<void> {
    await db.insert(youtubeAdminLogs).values({
      action,
      targetType,
      targetId,
      adminUser,
      notes: data.action,
      newData: data
    });
  }
}

export const youtubeService = new YouTubeService();