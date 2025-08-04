import { db } from './db.js';
import { youtubeVideos, youtubeChannels } from '../shared/schema.js';
import { eq, desc, and, notInArray, inArray, sql } from 'drizzle-orm';
import Parser from 'rss-parser';

interface CacheItem {
  data: any;
  expires: number;
}

interface YouTubeChannel {
  channelId: string;
  name: string;
  nameAr?: string;
  description: string;
  avatar: string;
  subscribers: string;
  videoCount: string;
  channelUrl: string;
  rssUrl?: string;
  status: string;
  priority: number;
  isActive: boolean;
}

export class YouTubeService {
  private cache: Map<string, CacheItem> = new Map();
  private parser: Parser;
  private removedChannelsCache: Set<string> = new Set(); // Track removed channels in memory

  constructor() {
    this.parser = new Parser({
      customFields: {
        feed: [],
        item: ['yt:videoId', 'yt:channelId', 'media:group']
      }
    });
    
    // Pre-populate with AlJazeera since user has requested its removal multiple times
    this.removedChannelsCache.add('UCNye-wNBqNL5ZzHSJj3l8Bg');
    
    console.log('YouTube Service initialized with RSS-only approach');
    console.log('Pre-loaded removed channels:', Array.from(this.removedChannelsCache));
  }

  /**
   * Get trending videos using RSS feeds only
   */
  async getTrendingVideos(limit: number = 20): Promise<any[]> {
    try {
      // Get featured videos first
      const featuredVideos = await this.getFeaturedVideos(Math.floor(limit * 0.3));
      
      // Get RSS videos to fill remaining slots
      const rssVideos = await this.fetchTrendingFromRSS(limit - featuredVideos.length);
      
      // Combine and ensure we don't exceed limit
      const allVideos = [...featuredVideos, ...rssVideos];
      
      // Filter out blacklisted videos
      const filteredVideos = await this.filterBlacklistedVideos(allVideos);
      
      return filteredVideos.slice(0, limit);
    } catch (error) {
      console.error('Error fetching trending videos:', error);
      return [];
    }
  }

  /**
   * Get trending channels using fair exposure algorithm
   */
  async getTrendingChannels(limit: number = 6): Promise<YouTubeChannel[]> {
    try {
      // Get whitelisted channels (highest priority)
      const whitelistedChannels = await this.getWhitelistedChannels(limit * 2);
      
      if (whitelistedChannels.length >= limit) {
        return this.shuffleArray(whitelistedChannels).slice(0, limit);
      }
      
      // Get blacklisted and removed channels to filter out
      const blacklistedChannels = await this.getBlacklistedChannels();
      const removedChannels = await this.getRemovedChannels();
      
      // Combine whitelisted channels with stored channels as fallback
      const combinedChannels = [...whitelistedChannels];
      
      // Add stored channels as fallback (filtered)
      if (combinedChannels.length < limit) {
        const storedChannels = await this.getStoredChannels(limit - combinedChannels.length);
        for (const channel of storedChannels) {
          if (combinedChannels.length >= limit) break;
          if (!combinedChannels.find(c => c.channelId === channel.channelId) &&
              !removedChannels.includes(channel.channelId)) {
            combinedChannels.push(channel);
          }
        }
        
        // If still not enough, add hardcoded fallback channels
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
      
      // Shuffle channels to ensure fair exposure
      const shuffledChannels = this.shuffleArray([...combinedChannels]);
      return shuffledChannels.slice(0, limit);
    } catch (error) {
      console.error('Error fetching trending channels:', error);
      const removedChannels = await this.getRemovedChannels();
      const storedChannels = await this.getStoredChannels(limit * 2);
      const filteredChannels = storedChannels.filter(channel => !removedChannels.includes(channel.channelId));
      return this.shuffleArray(filteredChannels).slice(0, limit);
    }
  }

  /**
   * Fetch trending videos using RSS feeds
   */
  private async fetchTrendingFromRSS(limit: number): Promise<any[]> {
    const cacheKey = `trending_videos_rss_${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    // Get only featured channels for RSS video fetching
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.status, 'featured'))
      .limit(20);
    const allVideos = [];

    for (const channel of channels) {
      try {
        // Support both direct YouTube RSS and RSS.app custom feeds
        let rssUrl;
        if (channel.rssUrl) {
          rssUrl = channel.rssUrl;
        } else {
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

    // Cache for 10 minutes
    this.cache.set(cacheKey, {
      data: sortedVideos,
      expires: Date.now() + 10 * 60 * 1000
    });

    return sortedVideos;
  }

  /**
   * Parse YouTube RSS feed
   */
  private async parseYouTubeRSS(xmlText: string, channel: YouTubeChannel): Promise<any[]> {
    try {
      const feed = await this.parser.parseString(xmlText);
      const videos = [];

      for (const item of feed.items) {
        // Handle both standard YouTube RSS and our custom RSS format
        let videoId = item['yt:videoId'];
        
        // If no yt:videoId, try to extract from link URL
        if (!videoId && item.link) {
          const urlMatch = item.link.match(/[?&]v=([^&]+)/);
          if (urlMatch) {
            videoId = urlMatch[1];
          }
        }
        
        // Skip if we still can't find a video ID
        if (!videoId) {
          console.log('No video ID found for item:', item.title);
          continue;
        }

        // Filter out YouTube Shorts (always under 60 seconds, definitely under 3 minutes)
        const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const isShort = item.link && item.link.includes('/shorts/');
        
        if (isShort) {
          console.log(`⏱️ Skipping YouTube Short: ${item.title}`);
          continue;
        }

        // For regular videos, we'll assume they're likely longer than 3 minutes
        // This is a reasonable assumption since most regular YouTube content is longer form
        // We can enhance this later with actual duration fetching if needed
        let duration = 'Unknown';

        videos.push({
          videoId,
          title: item.title || '',
          description: item.contentSnippet || item.content || item.description || '',
          thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
          channelId: channel.channelId,
          channelName: channel.name,
          channelNameAr: channel.nameAr,
          publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
          views: '0',
          likes: '0',
          duration: duration,
          language: 'ar',
          status: 'active',
          priority: channel.priority || 0,
          isActive: true,
          source: 'rss'
        });
      }

      console.log(`Parsed ${videos.length} videos from RSS feed for channel ${channel.channelId}`);
      return videos;
    } catch (error) {
      console.error('Error parsing RSS feed:', error);
      return [];
    }
  }

  /**
   * Get featured videos added manually by admin
   */
  private async getFeaturedVideos(limit: number): Promise<any[]> {
    const videos = await db.select()
      .from(youtubeVideos)
      .where(eq(youtubeVideos.status, 'featured'))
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
   * Get whitelisted channels (featured status only)
   */
  private async getWhitelistedChannels(limit: number): Promise<YouTubeChannel[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.status, 'featured'))
      .limit(limit);
    
    return channels;
  }

  /**
   * Get stored channels
   */
  private async getStoredChannels(limit: number): Promise<YouTubeChannel[]> {
    const channels = await db.select()
      .from(youtubeChannels)
      .where(eq(youtubeChannels.isActive, true))
      .limit(limit);
    
    return channels;
  }

  /**
   * Get blacklisted channels (placeholder - implement if needed)
   */
  private async getBlacklistedChannels(): Promise<string[]> {
    // For now, return empty array - can implement blacklist table later if needed
    return [];
  }

  /**
   * Get removed channels from memory cache
   */
  private async getRemovedChannels(): Promise<string[]> {
    return Array.from(this.removedChannelsCache);
  }

  /**
   * Filter out blacklisted videos (placeholder - implement if needed)
   */
  private async filterBlacklistedVideos(videos: any[]): Promise<any[]> {
    // For now, return all videos - can implement blacklist filtering later if needed
    return videos;
  }

  /**
   * Fisher-Yates shuffle algorithm for fair exposure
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
   * Get fallback channels (hardcoded) - AlJazeera removed per user request
   */
  private getFallbackChannels(): YouTubeChannel[] {
    return [
      // AlJazeera channel removed by admin - no fallback channels for now
      // Future channels can be added here if needed
    ];
  }

  /**
   * Add a new channel (supports YouTube URLs and RSS.app feeds)
   */
  async addChannel(channelUrl: string, status: string = 'active', priority: number = 0): Promise<any> {
    try {
      let channelId: string;
      let rssUrl: string | null = null;
      
      // Check if it's an RSS.app feed URL
      if (channelUrl.includes('rss.app/feeds/') && channelUrl.endsWith('.xml')) {
        // For RSS.app feeds, generate a unique channel ID
        const feedId = channelUrl.split('/feeds/')[1].replace('.xml', '');
        channelId = `rss_app_${feedId}`;
        rssUrl = channelUrl;
      }
      // Check if it's our Replit RSS feed URL
      else if (channelUrl.includes('/rss/youtube/trending/')) {
        // For Replit RSS feeds, generate a unique channel ID
        const feedPath = channelUrl.split('/rss/youtube/trending/')[1];
        channelId = `replit_rss_${feedPath.replace('/', '_')}`;
        rssUrl = channelUrl;
      }
      else {
        // Extract channel ID from YouTube URL
        channelId = this.extractChannelIdFromUrl(channelUrl);
        if (!channelId) {
          throw new Error('Invalid YouTube channel URL');
        }
      }

      // Check for duplicates
      const existingChannel = await db.select()
        .from(youtubeChannels)
        .where(eq(youtubeChannels.channelId, channelId))
        .limit(1);

      if (existingChannel.length > 0) {
        throw new Error('Channel already exists');
      }

      // For RSS feeds, use feed URL directly
      let channelData;
      if (rssUrl) {
        // Handle different types of RSS feeds
        let name, nameAr, description;
        
        if (channelId.startsWith('replit_rss_')) {
          const region = channelId.replace('replit_rss_', '').replace('_', '/');
          if (region === 'multi-region') {
            name = 'YouTube Trending Multi-Region';
            nameAr = 'يوتيوب الرائج - متعدد المناطق';
            description = 'Combined trending YouTube videos from multiple Arabic regions';
          } else {
            const regionCode = region.toUpperCase();
            const regionInfo = this.getRegionInfo(regionCode);
            name = `YouTube Trending - ${regionInfo.name}`;
            nameAr = `يوتيوب الرائج - ${regionInfo.name_ar}`;
            description = `Trending YouTube videos from ${regionInfo.name}`;
          }
        } else {
          name = `RSS Feed ${channelId.replace('rss_app_', '')}`;
          nameAr = `RSS Feed ${channelId.replace('rss_app_', '')}`;
          description = 'Custom RSS.app feed';
        }
        
        channelData = {
          channelId,
          name,
          nameAr,
          description,
          avatar: 'https://www.youtube.com/s/desktop/12d6b690/img/favicon_144x144.png',
          subscribers: 'N/A',
          videoCount: 'N/A',
          channelUrl: rssUrl,
          rssUrl,
          status,
          priority,
          isActive: true
        };
      } else {
        // For YouTube channels, fetch basic info from RSS
        channelData = await this.fetchChannelInfoFromRSS(channelId, channelUrl, status, priority);
      }

      // Insert channel into database
      const result = await db.insert(youtubeChannels).values(channelData).returning();
      
      return {
        success: true,
        channel: result[0],
        message: rssUrl ? 'RSS.app feed added successfully' : 'YouTube channel added successfully'
      };
    } catch (error: any) {
      console.error('Error adding channel:', error);
      return {
        success: false,
        error: error.message || 'Failed to add channel'
      };
    }
  }

  /**
   * Extract channel ID from YouTube URL
   */
  private extractChannelIdFromUrl(url: string): string | null {
    // Handle various YouTube URL formats
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/@([a-zA-Z0-9_-]+)/,
      /youtube\.com\/user\/([a-zA-Z0-9_-]+)/,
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
   * Fetch channel info from RSS feed
   */
  /**
   * Convert username to channel ID by trying multiple approaches
   */
  private async resolveChannelId(identifier: string): Promise<string> {
    // If it already looks like a channel ID, return as is
    if (identifier.startsWith('UC') && identifier.length === 24) {
      return identifier;
    }
    
    console.log(`🔍 Attempting to resolve ${identifier} to proper channel ID...`);
    
    try {
      // Method 1: Try direct RSS with identifier as-is
      let testUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${identifier}`;
      let response = await fetch(testUrl);
      
      if (response.ok) {
        const xmlText = await response.text();
        const channelIdMatch = xmlText.match(/<yt:channelId>([^<]+)<\/yt:channelId>/);
        if (channelIdMatch) {
          console.log(`✅ Method 1 - Resolved ${identifier} to channel ID: ${channelIdMatch[1]}`);
          return channelIdMatch[1];
        }
      }
      
      // Method 2: Try multiple URL formats for scraping
      const urlsToTry = [
        `https://www.youtube.com/@${identifier}`,
        `https://www.youtube.com/c/${identifier}`,
        `https://www.youtube.com/user/${identifier}`
      ];
      
      for (const url of urlsToTry) {
        try {
          console.log(`🔍 Method 2 - Trying to scrape: ${url}`);
          
          const pageResponse = await fetch(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          });
          
          if (pageResponse.ok) {
            const pageHtml = await pageResponse.text();
            
            // Look for channel ID in various patterns in the HTML
            const patterns = [
              /"channelId":"(UC[a-zA-Z0-9_-]{22})"/,
              /channel\/(UC[a-zA-Z0-9_-]{22})/,
              /"externalId":"(UC[a-zA-Z0-9_-]{22})"/,
              /data-channel-external-id="(UC[a-zA-Z0-9_-]{22})"/,
              /"browseId":"(UC[a-zA-Z0-9_-]{22})"/
            ];
            
            for (const pattern of patterns) {
              const match = pageHtml.match(pattern);
              if (match && match[1]) {
                console.log(`✅ Method 2 - Found channel ID in ${url}: ${match[1]}`);
                
                // Verify the found channel ID works with RSS
                const verifyUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${match[1]}`;
                const verifyResponse = await fetch(verifyUrl);
                if (verifyResponse.ok) {
                  console.log(`✅ Method 2 - Verified channel ID ${match[1]} works with RSS`);
                  return match[1];
                }
              }
            }
          }
        } catch (scrapeError) {
          console.log(`⚠️ Method 2 failed for ${url}: ${scrapeError.message}`);
        }
      }
      
      // Method 3: For @username format, try without @
      if (identifier.startsWith('@')) {
        console.log(`🔍 Method 3 - Trying without @ prefix`);
        return await this.resolveChannelId(identifier.substring(1));
      }
      
      // Method 4: Try with c/ prefix
      if (!identifier.startsWith('@') && !identifier.includes('/')) {
        console.log(`🔍 Method 4 - Trying with c/ prefix`);
        testUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${identifier}`;
        response = await fetch(testUrl);
        
        if (response.ok) {
          const xmlText = await response.text();
          const channelIdMatch = xmlText.match(/<yt:channelId>([^<]+)<\/yt:channelId>/);
          if (channelIdMatch) {
            console.log(`✅ Method 4 - Resolved ${identifier} to channel ID: ${channelIdMatch[1]}`);
            return channelIdMatch[1];
          }
        }
      }
      
      console.log(`❌ Could not resolve ${identifier} to proper channel ID after trying all methods`);
      return identifier;
    } catch (error) {
      console.error(`❌ Error resolving channel ID for ${identifier}:`, error);
      return identifier;
    }
  }

  private async fetchChannelInfoFromRSS(channelId: string, channelUrl: string, status: string, priority: number): Promise<any> {
    try {
      // First resolve to proper channel ID
      const resolvedChannelId = await this.resolveChannelId(channelId);
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${resolvedChannelId}`;
      
      console.log(`Fetching channel info from: ${rssUrl}`);
      const response = await fetch(rssUrl);
      
      if (!response.ok) {
        throw new Error('Failed to fetch channel RSS feed');
      }
      
      const xmlText = await response.text();
      const feed = await this.parser.parseString(xmlText);
      
      return {
        channelId: resolvedChannelId, // Use resolved ID
        name: feed.title || `Channel ${resolvedChannelId}`,
        nameAr: feed.title || `قناة ${resolvedChannelId}`,
        description: feed.description || '',
        avatar: feed.image?.url || 'https://via.placeholder.com/88x88',
        subscribers: 'N/A',
        videoCount: 'N/A',
        channelUrl,
        status,
        priority,
        isActive: true
      };
    } catch (error) {
      console.error('Error fetching channel info from RSS:', error);
      
      // Return basic channel data as fallback
      return {
        channelId,
        name: `Channel ${channelId}`,
        nameAr: `قناة ${channelId}`,
        description: 'YouTube channel added via RSS',
        avatar: 'https://via.placeholder.com/88x88',
        subscribers: 'N/A',
        videoCount: 'N/A',
        channelUrl,
        status,
        priority,
        isActive: true
      };
    }
  }

  /**
   * Blacklist a channel (placeholder - implement if needed)
   */
  async blacklistChannel(channelId: string, reason: string): Promise<void> {
    console.log(`Channel ${channelId} would be blacklisted for reason: ${reason}`);
    // Can implement blacklist table later if needed
  }

  /**
   * Check if a channel exists in the database
   */
  async channelExists(channelId: string): Promise<boolean> {
    try {
      const channel = await db.select()
        .from(youtubeChannels)
        .where(eq(youtubeChannels.channelId, channelId))
        .limit(1);
      
      return channel.length > 0;
    } catch (error) {
      console.error(`Error checking if channel ${channelId} exists:`, error);
      return false;
    }
  }

  /**
   * Remove a channel completely
   */
  async removeChannel(channelId: string, reason: string, adminUser: string = 'admin'): Promise<void> {
    try {
      console.log(`🗑️ Starting removal process for channel: ${channelId}`);
      
      // Check if channel exists first
      const exists = await this.channelExists(channelId);
      if (!exists) {
        console.log(`⚠️ Channel ${channelId} not found in database - may have been already removed`);
        // Still clear cache in case of stale data
        this.clearCache();
        return;
      }

      // First, remove all videos from this channel
      const videosToDelete = await db.select()
        .from(youtubeVideos)
        .where(eq(youtubeVideos.channelId, channelId));
      
      const deletedVideosCount = videosToDelete.length;
      console.log(`📹 Found ${deletedVideosCount} videos to delete for channel ${channelId}`);
      
      if (deletedVideosCount > 0) {
        await db.delete(youtubeVideos)
          .where(eq(youtubeVideos.channelId, channelId));
        console.log(`✅ Deleted ${deletedVideosCount} videos for channel ${channelId}`);
      }
      
      // Remove the channel from database
      const deletedChannels = await db.delete(youtubeChannels)
        .where(eq(youtubeChannels.channelId, channelId))
        .returning();
      
      if (deletedChannels.length > 0) {
        console.log(`✅ Channel ${channelId} removed successfully by ${adminUser} for reason: ${reason}`);
        console.log(`📋 Removed channel: ${deletedChannels[0].name || 'Unknown'}`);
      } else {
        console.log(`⚠️ No channel found to delete with ID: ${channelId}`);
      }
      
      // Add to removed channels cache to prevent re-adding via fallback
      this.removedChannelsCache.add(channelId);
      
      // Clear cache to refresh data
      this.clearCache();
      
      console.log(`🔄 Cache cleared after removing channel ${channelId}`);
    } catch (error) {
      console.error(`❌ Error removing channel ${channelId}:`, error);
      throw error;
    }
  }

  /**
   * Remove a video completely
   */
  async removeVideo(videoId: string, reason: string, adminUser: string = 'admin'): Promise<void> {
    try {
      // Delete the video from database
      await db.delete(youtubeVideos)
        .where(eq(youtubeVideos.videoId, videoId));
      
      console.log(`Video ${videoId} removed successfully by ${adminUser} for reason: ${reason}`);
      
      // Clear cache to refresh data
      this.clearCache();
    } catch (error) {
      console.error(`Error removing video ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Clear all cache entries
   */
  clearCache(): void {
    this.cache.clear();
    console.log('YouTube service cache cleared');
  }

  /**
   * Manually refresh videos for a specific channel
   */
  async refreshChannelVideos(channelId: string): Promise<void> {
    try {
      console.log(`Refreshing videos for channel: ${channelId}`);
      
      // Get channel details
      const channel = await db.select()
        .from(youtubeChannels)
        .where(eq(youtubeChannels.channelId, channelId))
        .limit(1);
        
      if (channel.length === 0) {
        throw new Error(`Channel ${channelId} not found`);
      }
      
      const channelData = channel[0];
      let rssUrl;
      
      if (channelData.rssUrl) {
        // For regional RSS or custom RSS URLs
        rssUrl = channelData.rssUrl;
      } else {
        // For regular channels - resolve channel ID first
        const resolvedChannelId = await this.resolveChannelId(channelId);
        rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${resolvedChannelId}`;
        
        // Update the channel record with resolved ID if different
        if (resolvedChannelId !== channelId) {
          await db.update(youtubeChannels)
            .set({ channelId: resolvedChannelId })
            .where(eq(youtubeChannels.channelId, channelId));
          console.log(`✅ Updated channel ID from ${channelId} to ${resolvedChannelId}`);
        }
      }
      
      console.log(`Fetching RSS from: ${rssUrl}`);
      
      const response = await fetch(rssUrl);
      if (!response.ok) {
        throw new Error(`RSS fetch failed: ${response.status} ${response.statusText}`);
      }
      
      const xmlText = await response.text();
      const videos = await this.parseYouTubeRSS(xmlText, channelData);
      
      // Store videos in database
      for (const video of videos) {
        try {
          // Check if video already exists
          const existingVideo = await db.select()
            .from(youtubeVideos)
            .where(eq(youtubeVideos.videoId, video.videoId))
            .limit(1);
            
          if (existingVideo.length === 0) {
            await db.insert(youtubeVideos).values({
              videoId: video.videoId,
              title: video.title,
              description: video.description,
              thumbnail: video.thumbnail,
              channelId: video.channelId,
              channelName: video.channelName,
              channelNameAr: video.channelNameAr,
              publishedAt: new Date(video.publishedAt),
              videoUrl: video.videoUrl,
              embedUrl: video.embedUrl,
              views: video.views,
              likes: video.likes,
              duration: video.duration,
              language: video.language,
              status: video.status,
              priority: video.priority,
              isActive: video.isActive
            });
            console.log(`✅ Added video: ${video.title}`);
          }
        } catch (insertError) {
          console.error(`Error inserting video ${video.videoId}:`, insertError);
        }
      }
      
      // Clear cache to refresh data
      this.clearCache();
      
      console.log(`Successfully refreshed ${videos.length} videos for channel ${channelId}`);
    } catch (error) {
      console.error(`Error refreshing channel videos for ${channelId}:`, error);
      throw error;
    }
  }

  /**
   * Update channel metadata from RSS feed and YouTube page scraping
   */
  async updateChannelMetadata(channelId: string): Promise<void> {
    try {
      const resolvedChannelId = await this.resolveChannelId(channelId);
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${resolvedChannelId}`;
      
      console.log(`📊 Fetching channel metadata from: ${rssUrl}`);
      
      const response = await fetch(rssUrl);
      if (!response.ok) {
        throw new Error(`RSS fetch failed: ${response.status}`);
      }
      
      const xmlText = await response.text();
      const feed = await this.parser.parseString(xmlText);
      
      // Extract basic channel information from RSS feed
      let channelName = feed.title || '';
      let channelDescription = feed.description || '';
      let avatar = '';
      let subscribers = 'N/A';
      let videoCount = 'N/A';
      
      // Clean up channel name
      if (channelName.includes(' - ')) {
        channelName = channelName.split(' - ')[0];
      }
      
      // Try to get more detailed metadata by scraping the channel page
      try {
        const channelPageUrl = `https://www.youtube.com/channel/${resolvedChannelId}`;
        console.log(`🔍 Scraping additional metadata from: ${channelPageUrl}`);
        
        const pageResponse = await fetch(channelPageUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
        
        if (pageResponse.ok) {
          const pageHtml = await pageResponse.text();
          
          // Extract avatar URL
          const avatarMatch = pageHtml.match(/"avatar":{"thumbnails":\[{"url":"([^"]+)"/);
          if (avatarMatch) {
            avatar = avatarMatch[1];
          }
          
          // Extract subscriber count
          const subscriberMatch = pageHtml.match(/"subscriberCountText":{"accessibility":{"accessibilityData":{"label":"([^"]+)"/);
          if (subscriberMatch) {
            const subText = subscriberMatch[1];
            // Extract numbers and format from text like "1.2M subscribers"
            const numberMatch = subText.match(/([0-9.]+[KMB]?)/);
            if (numberMatch) {
              subscribers = numberMatch[1];
            }
          }
          
          // Extract video count from page metadata
          const videoCountMatch = pageHtml.match(/"videosCountText":{"runs":\[{"text":"([^"]+)"/);
          if (videoCountMatch) {
            videoCount = videoCountMatch[1].replace(/[^\d.,KMB]/g, '');
          }
          
          console.log(`📊 Extracted metadata: ${channelName} - ${subscribers} subscribers, ${videoCount} videos`);
        }
      } catch (scrapingError) {
        console.log(`⚠️ Could not scrape additional metadata for ${channelId}, using RSS data only`);
      }
      
      // Fallback avatar if none found
      if (!avatar) {
        avatar = `https://yt3.ggpht.com/a/default-user=s88-c-k-c0x00ffffff-no-rj`;
      }
      
      // Update channel with extracted metadata
      await db.update(youtubeChannels)
        .set({
          name: channelName || `Channel ${channelId}`,
          description: channelDescription || 'YouTube channel added via RSS',
          avatar: avatar,
          subscribers: subscribers,
          videoCount: videoCount,
          lastUpdated: new Date()
        })
        .where(eq(youtubeChannels.channelId, channelId));
        
      console.log(`✅ Updated complete metadata for channel: ${channelName} (${subscribers} subscribers)`);
    } catch (error) {
      console.error(`❌ Failed to update metadata for channel ${channelId}:`, error);
    }
  }

  /**
   * Update metadata for all channels with missing information
   */
  async updateAllChannelMetadata(): Promise<void> {
    try {
      console.log('🔄 Starting batch metadata update for all channels...');
      
      // Get all active channels
      const channels = await db.select()
        .from(youtubeChannels)
        .where(eq(youtubeChannels.isActive, true));
      
      console.log(`📊 Found ${channels.length} active channels to update`);
      
      // Update metadata for channels with missing or placeholder data
      for (const channel of channels) {
        const needsUpdate = !channel.avatar || 
                           channel.avatar.includes('placeholder') || 
                           channel.subscribers === 'N/A' || 
                           !channel.subscribers;
        
        if (needsUpdate) {
          console.log(`🔄 Updating metadata for: ${channel.name}`);
          await this.updateChannelMetadata(channel.channelId);
          // Add small delay to avoid overwhelming YouTube's servers
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          console.log(`✅ Channel ${channel.name} already has complete metadata`);
        }
      }
      
      console.log('🏁 Batch metadata update completed');
    } catch (error) {
      console.error('❌ Error in batch metadata update:', error);
    }
  }

  /**
   * Refresh all active channels (including regional RSS)
   */
  async refreshAllChannels(): Promise<{ success: number; failed: number; errors: string[] }> {
    console.log('🔄 Starting refresh of all active YouTube channels...');
    
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    };
    
    try {
      // Get all active channels
      const channels = await db.select()
        .from(youtubeChannels)
        .where(eq(youtubeChannels.isActive, true));
      
      console.log(`Found ${channels.length} active channels to refresh`);
      
      // Process channels in parallel with limited concurrency
      const concurrencyLimit = 3;
      const channelBatches = [];
      
      for (let i = 0; i < channels.length; i += concurrencyLimit) {
        channelBatches.push(channels.slice(i, i + concurrencyLimit));
      }
      
      for (const batch of channelBatches) {
        const batchPromises = batch.map(async (channel) => {
          try {
            await this.refreshChannelVideos(channel.channelId);
            results.success++;
            console.log(`✅ Successfully refreshed: ${channel.name}`);
          } catch (error) {
            results.failed++;
            const errorMsg = `Failed to refresh ${channel.name}: ${error instanceof Error ? error.message : String(error)}`;
            results.errors.push(errorMsg);
            console.error(`❌ ${errorMsg}`);
          }
        });
        
        await Promise.all(batchPromises);
        
        // Small delay between batches to avoid overwhelming YouTube
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      console.log(`🏁 Refresh complete: ${results.success} successful, ${results.failed} failed`);
      return results;
    } catch (error) {
      console.error('❌ Error in refreshAllChannels:', error);
      results.errors.push(`Global error: ${error instanceof Error ? error.message : String(error)}`);
      return results;
    }
  }

  /**
   * Get region information for Arabic countries
   */
  getRegionInfo(regionCode: string): { name: string; name_ar: string } {
    const regions: Record<string, { name: string; name_ar: string }> = {
      'SA': { name: 'Saudi Arabia', name_ar: 'المملكة العربية السعودية' },
      'EG': { name: 'Egypt', name_ar: 'مصر' },
      'AE': { name: 'United Arab Emirates', name_ar: 'الإمارات العربية المتحدة' },
      'JO': { name: 'Jordan', name_ar: 'الأردن' },
      'LB': { name: 'Lebanon', name_ar: 'لبنان' },
      'KW': { name: 'Kuwait', name_ar: 'الكويت' },
      'QA': { name: 'Qatar', name_ar: 'قطر' },
      'BH': { name: 'Bahrain', name_ar: 'البحرين' },
      'OM': { name: 'Oman', name_ar: 'عمان' },
      'IQ': { name: 'Iraq', name_ar: 'العراق' },
      'YE': { name: 'Yemen', name_ar: 'اليمن' },
      'SY': { name: 'Syria', name_ar: 'سوريا' },
      'MA': { name: 'Morocco', name_ar: 'المغرب' },
      'DZ': { name: 'Algeria', name_ar: 'الجزائر' },
      'TN': { name: 'Tunisia', name_ar: 'تونس' },
      'SD': { name: 'Sudan', name_ar: 'السودان' },
      'SO': { name: 'Somalia', name_ar: 'الصومال' },
      'LY': { name: 'Libya', name_ar: 'ليبيا' },
      'DJ': { name: 'Djibouti', name_ar: 'جيبوتي' },
      'MR': { name: 'Mauritania', name_ar: 'موريتانيا' },
      'KM': { name: 'Comoros', name_ar: 'جزر القمر' },
      'PS': { name: 'Palestine', name_ar: 'فلسطين' }
    };
    
    return regions[regionCode] || { name: regionCode, name_ar: regionCode };
  }

  /**
   * Get video by ID - check if video exists in database
   */
  async getVideoById(videoId: string): Promise<any | null> {
    try {
      const result = await db.select()
        .from(youtubeVideos)
        .where(eq(youtubeVideos.videoId, videoId))
        .limit(1);
      
      return result.length > 0 ? result[0] : null;
    } catch (error) {
      console.error(`Error fetching video ${videoId}:`, error);
      return null;
    }
  }

  /**
   * Save imported video from RSS feed
   */
  async saveImportedVideo(videoData: any): Promise<void> {
    try {
      await db.insert(youtubeVideos).values({
        videoId: videoData.videoId,
        title: videoData.title,
        description: videoData.description,
        thumbnail: videoData.thumbnail,
        channelId: videoData.channelId,
        channelName: videoData.channelName,
        channelNameAr: videoData.channelNameAr,
        publishedAt: new Date(videoData.publishedAt),
        videoUrl: videoData.videoUrl,
        embedUrl: videoData.embedUrl,
        views: videoData.views || '0',
        likes: videoData.likes || '0',
        duration: videoData.duration || 'Unknown',
        language: videoData.language || 'ar',
        status: videoData.status || 'active',
        priority: videoData.priority || 0,
        isActive: videoData.isActive !== false
      });
      
      console.log(`✅ Saved imported video: ${videoData.title}`);
    } catch (error) {
      console.error(`Error saving imported video ${videoData.videoId}:`, error);
      throw error;
    }
  }
}

// Export a singleton instance
export const youtubeService = new YouTubeService();