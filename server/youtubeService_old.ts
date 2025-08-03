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
  private cache: Map<string, { data: any; expires: number }> = new Map();
  private readonly CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours

  constructor() {
    console.log('YouTube Service initialized with RSS-only approach');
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
      
      // Fetch trending videos using RSS feeds only
      const apiVideos = await this.fetchTrendingFromRSS(limit * 3);
      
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
      
      // Get stored channels from database
      const apiChannels = [];
      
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

    // Get channels from database
    const channels = await this.getStoredChannels(20);
    const allVideos = [];

    for (const channel of channels) {
      try {
        const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channelId}`;
        const response = await fetch(rssUrl);
        
        if (response.ok) {
          const xmlText = await response.text();
          const videos = await this.parseYouTubeRSS(xmlText, channel);
          allVideos.push(...videos.slice(0, 3)); // Max 3 videos per channel
        }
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
            publishedAt,
            views: '0', // RSS doesn't provide view count
            duration: '0:00', // RSS doesn't provide duration
            status: 'active',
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
  private async fetchTrendingFromAPI(limit: number): Promise<any[]> {
    if (!this.API_KEY) {
      console.log('YouTube API not configured, using RSS method instead');
      return this.fetchTrendingFromRSS(limit);
    }

    const cacheKey = `trending_videos_${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    // Arabic search terms focused on news, culture, and educational content
    const arabicSearchTerms = [
      'أخبار عربية',
      'أخبار الشرق الأوسط',
      'وثائقي عربي',
      'تقارير إخبارية',
      'برامج إخبارية',
      'مقابلات سياسية'
    ];

    let allVideos = [];
    const videosPerSearch = Math.ceil((limit * 3) / arabicSearchTerms.length);
    
    // Fetch from multiple search terms to get enough diverse content
    for (const searchTerm of arabicSearchTerms.slice(0, 3)) {
      try {
        const searchUrl = `${this.BASE_URL}/search?` +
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
        console.error(`Error fetching videos for term ${searchTerm}:`, error);
      }
    }
    
    // Remove duplicates based on videoId
    const uniqueVideos = allVideos.filter((video, index, self) => 
      index === self.findIndex(v => v.videoId === video.videoId)
    );
    
    // Filter out music videos and limit to requested amount
    const filteredVideos = uniqueVideos
      .filter(video => !this.isMusicVideo(video))
      .slice(0, limit);
    
    this.cache.set(cacheKey, { data: filteredVideos, expires: Date.now() + this.CACHE_DURATION });
    return filteredVideos;
  }

  /**
   * Fetch trending channels from YouTube API
   */
  private async fetchTrendingChannelsFromAPI(limit: number): Promise<any[]> {
    if (!this.API_KEY) {
      throw new Error('YouTube API key not configured');
    }

    // Popular Arabic channels (using verified channel IDs)
    const arabicChannelIds = [
      'UCelk6aHijZq-GJBBB9YpReA', // BBC Arabic (verified working)
      'UCYfdidRxbB8Qhf0Nx7ioOYw', // YouTube News (verified working)
      'UCfBhakKVyGWSluiCHSoDlrQ', // Al Jazeera Arabic
      'UCpUkCnZSGWlSjgOJbfC6_aw', // Al Arabiya
      'UC-yS9J2qBUU4c23lR8RbDNQ', // Sky News Arabic
      'UCHCNc_dC3KTigHlUPiA3j4A', // Al Ghad TV
      'UCCOqrp9HTQOWKRDx9z2nojA', // Jordan TV
      'UCH5ej8EvTXNZXbKxSDZUJOQ', // Dubai TV
    ];

    const channelUrl = `${this.BASE_URL}/channels?` +
      `part=snippet,statistics&` +
      `id=${arabicChannelIds.join(',')}&` +
      `key=${this.API_KEY}`;

    const response = await fetch(channelUrl);
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`YouTube API returned ${data.items?.length || 0} channels out of ${arabicChannelIds.length} requested`);
    if (data.items?.length < arabicChannelIds.length) {
      console.log('Some channel IDs may be invalid or unavailable');
    }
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
    if (!this.API_KEY) {
      throw new Error('YouTube API key not configured');
    }

    // Fetch channel details from YouTube API
    const channelDetails = await this.fetchChannelDetails(channelData.channelId);
    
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
  private async fetchChannelDetails(channelId: string): Promise<any | null> {
    try {
      const channelUrl = `${this.BASE_URL}/channels?` +
        `part=snippet,statistics&` +
        `id=${channelId}&` +
        `key=${this.API_KEY}`;

      const response = await fetch(channelUrl);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.items || data.items.length === 0) {
        return null;
      }

      const channel = data.items[0];
      
      return {
        name: channel.snippet.title,
        nameAr: channel.snippet.title, // For now, same as English
        description: channel.snippet.description || '',
        avatar: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.medium?.url || '',
        subscribers: this.formatNumber(channel.statistics.subscriberCount || '0'),
        videoCount: this.formatNumber(channel.statistics.videoCount || '0')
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