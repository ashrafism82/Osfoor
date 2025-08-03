/**
 * YouTube Service - RSS-only approach (No API costs)
 * Fetches trending Arabic YouTube content using RSS feeds with comprehensive admin management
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
      const rssVideos = await this.fetchTrendingFromRSS(limit * 3);
      
      // Filter and combine with featured videos
      const filteredVideos = this.filterVideos(rssVideos, blacklistedChannels, blacklistedVideos);
      
      // Combine featured and RSS videos, prioritizing featured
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
   * Get trending Arabic YouTube channels with fair exposure shuffling
   */
  async getTrendingChannels(limit: number = 6): Promise<any[]> {
    try {
      // Get whitelisted channels first  
      const whitelistedChannels = await this.getWhitelistedChannels(limit * 2); // Get more to shuffle
      
      if (whitelistedChannels.length >= limit) {
        // Shuffle whitelisted channels to ensure fair exposure
        return this.shuffleArray(whitelistedChannels).slice(0, limit);
      }
      
      // Get blacklisted and removed channels
      const blacklistedChannels = await this.getBlacklistedChannels();
      const removedChannels = await this.getRemovedChannels();
      
      // Combine whitelisted channels with stored channels as fallback
      const combinedChannels = [...whitelistedChannels];
      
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
        // Support both direct YouTube RSS and RSS.app custom feeds
        let rssUrl;
        if (channel.rssUrl) {
          // Use custom RSS.app feed if available
          rssUrl = channel.rssUrl;
        } else {
          // Fall back to direct YouTube RSS
          rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channelId}`;
        }
        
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
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`,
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
   * Extract value from XML using simple regex
   */
  private extractXMLValue(xml: string, tagName: string): string {
    const match = xml.match(new RegExp(`<${tagName}[^>]*>([^<]*)<\/${tagName}>`));
    return match ? match[1] : '';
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
   * Filter videos based on blacklists
   */
  private filterVideos(videos: any[], blacklistedChannels: string[], blacklistedVideos: string[]): any[] {
    return videos.filter(video => 
      !blacklistedChannels.includes(video.channelId) &&
      !blacklistedVideos.includes(video.videoId)
    );
  }

  /**
   * Get featured videos added manually by admin
   */
  private async getFeaturedVideos(limit: number): Promise<any[]> {
    const videos = await db.select()
      .from(youtubeVideos)
      .where(eq(youtubeVideos.status, 'featured'))
      .orderBy(desc(youtubeVideos.createdAt))
      .limit(limit);
    
    return videos.map(video => ({
      ...video,
      source: 'featured'
    }));
  }

  /**
   * Get stored videos from database
   */
  private async getStoredVideos(limit: number): Promise<any[]> {
    const videos = await db.select()
      .from(youtubeVideos)
      .where(eq(youtubeVideos.isActive, true))
      .limit(limit);
    
    return videos;
  }

  /**
   * Get whitelisted channels
   */
  private async getWhitelistedChannels(limit: number): Promise<any[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.status, 'active'))
      .limit(limit);
    
    return channels;
  }

  /**
   * Get stored channels
   */
  private async getStoredChannels(limit: number): Promise<any[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.isActive, true))
      .limit(limit);
    
    return channels;
  }

  /**
   * Get blacklisted channels
   */
  private async getBlacklistedChannels(): Promise<string[]> {
    const blacklisted = await db.select({ channelId: youtubeChannelBlacklist.channelId })
      .from(youtubeChannelBlacklist)
      .where(eq(youtubeChannelBlacklist.isActive, true));
    
    return blacklisted.map(item => item.channelId);
  }

  /**
   * Get blacklisted videos
   */
  private async getBlacklistedVideos(): Promise<string[]> {
    const blacklisted = await db.select({ videoId: youtubeVideoBlacklist.videoId })
      .from(youtubeVideoBlacklist)
      .where(eq(youtubeVideoBlacklist.isActive, true));
    
    return blacklisted.map(item => item.videoId);
  }

  /**
   * Get removed channels
   */
  private async getRemovedChannels(): Promise<string[]> {
    const removed = await db.select({ channelId: youtubeRemovedChannels.channelId })
      .from(youtubeRemovedChannels)
      .where(eq(youtubeRemovedChannels.isActive, true));
    
    return removed.map(item => item.channelId);
  }

  /**
   * Get fallback channels
   */
  private getFallbackChannels(): any[] {
    return [
      {
        channelId: 'UCelk6aHijZq-GJBBB9YpReA',
        name: 'BBC Arabic',
        nameAr: 'بي بي سي عربي',
        description: 'BBC Arabic News Channel',
        avatar: '',
        subscribers: '1M+',
        videoCount: '10K+',
        status: 'active',
        priority: 0
      },
      {
        channelId: 'UCfBhakKVyGWSluiCHSoDlrQ',
        name: 'Al Jazeera Arabic',
        nameAr: 'الجزيرة',
        description: 'Al Jazeera Arabic News Channel',
        avatar: '',
        subscribers: '2M+',
        videoCount: '15K+',
        status: 'active',
        priority: 0
      }
    ];
  }

  /**
   * Add channel to whitelist (RSS-only approach)
   */
  async addChannelToWhitelist(channelData: any, adminUser: string): Promise<void> {
    // Extract channel ID from URL if needed
    const channelId = this.extractChannelIdFromUrl(channelData.channelUrl || channelData.channelId);
    
    if (!channelId) {
      throw new Error('Invalid channel URL or ID provided');
    }

    // Insert channel (let database handle duplicate constraints)
    await db.insert(youtubeChannels).values({
      channelId,
      name: channelData.name || 'Unknown Channel',
      nameAr: channelData.nameAr || channelData.name || 'قناة غير معروفة',
      description: channelData.description || '',
      avatar: channelData.avatar || '',
      subscribers: '0',
      videoCount: '0',
      status: channelData.status || 'active',
      priority: channelData.priority || 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await this.logAdminAction('add_channel', 'channel', channelId, adminUser, {
      action: 'Added channel to whitelist (RSS approach)',
      channelData
    });
  }

  /**
   * Extract channel ID from various YouTube URL formats
   */
  private extractChannelIdFromUrl(url: string): string | null {
    if (!url) return null;
    
    // If it's already a channel ID
    if (url.match(/^UC[a-zA-Z0-9_-]{22}$/)) {
      return url;
    }
    
    // Extract from various YouTube URL formats
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/user\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/@([a-zA-Z0-9_.-]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }
    
    return null;
  }

  /**
   * Blacklist video
   */
  async blacklistVideo(videoId: string, reason: string, adminUser: string): Promise<void> {
    await db.insert(youtubeVideoBlacklist).values({
      videoId,
      reason,
      blacklistedBy: adminUser,
      isActive: true,
      createdAt: new Date()
    }).onConflictDoNothing();

    await this.logAdminAction('blacklist_video', 'video', videoId, adminUser, {
      action: 'Blacklisted video',
      reason
    });
  }

  /**
   * Blacklist channel
   */
  async blacklistChannel(channelId: string, reason: string, adminUser: string): Promise<void> {
    await db.insert(youtubeChannelBlacklist).values({
      channelId,
      reason,
      blacklistedBy: adminUser,
      isActive: true,
      createdAt: new Date()
    }).onConflictDoNothing();

    await this.logAdminAction('blacklist_channel', 'channel', channelId, adminUser, {
      action: 'Blacklisted channel',
      reason
    });
  }

  /**
   * Add video manually
   */
  async addVideo(videoData: any, adminUser: string): Promise<void> {
    await db.insert(youtubeVideos).values({
      videoId: videoData.videoId,
      title: videoData.title,
      titleAr: videoData.titleAr || videoData.title,
      description: videoData.description || '',
      thumbnail: videoData.thumbnail || `https://i.ytimg.com/vi/${videoData.videoId}/mqdefault.jpg`,
      channelId: videoData.channelId,
      channelName: videoData.channelName || 'Unknown Channel',
      publishedAt: new Date(videoData.publishedAt || Date.now()),
      views: videoData.views || '0',
      likes: videoData.likes || '0',
      duration: videoData.duration || '0:00',
      videoUrl: `https://www.youtube.com/watch?v=${videoData.videoId}`,
      embedUrl: `https://www.youtube.com/embed/${videoData.videoId}`,
      language: 'ar',
      status: videoData.status || 'featured',
      priority: videoData.priority || 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).onConflictDoNothing();

    await this.logAdminAction('add_video', 'video', videoData.videoId, adminUser, {
      action: 'Added video manually',
      videoData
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
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
    console.log('YouTube service cache cleared');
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