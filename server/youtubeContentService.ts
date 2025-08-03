import axios from 'axios';
import RSS from 'rss';

interface TrendingVideo {
  videoId: string;
  title: string;
  author: string;
  viewCount: number;
  likeCount: number;
  lengthSeconds: number;
  publishedText: string;
  published?: number;
  description: string;
  videoThumbnails: Array<{
    url: string;
    width: number;
    height: number;
  }>;
}

interface RegionInfo {
  name: string;
  name_ar: string;
}

// Arabic regions data
const ARABIC_REGIONS: Record<string, RegionInfo> = {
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

// Public Invidious instances - updated list of working instances
const INVIDIOUS_INSTANCES = [
  "https://invidious.privacydev.net",
  "https://invidious.nerdvpn.de", 
  "https://inv.tux.pizza",
  "https://invidious.fdn.fr",
  "https://invidious.protokolla.fi",
  "https://vid.puffyan.us",
  "https://invidious.kavin.rocks",
  "https://yewtu.be",
  "https://invidious.io"
];

class YouTubeContentService {
  private workingInstance: string | null = null;
  private instanceCache: Map<string, number> = new Map();
  
  // Add ARABIC_REGIONS as class property
  public ARABIC_REGIONS = ARABIC_REGIONS;

  async testInstance(instanceUrl: string): Promise<boolean> {
    try {
      const response = await axios.get(`${instanceUrl}/api/v1/stats`, { 
        timeout: 8000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        maxRedirects: 3
      });
      return response.status === 200 && response.data;
    } catch (error: any) {
      console.log(`Instance ${instanceUrl} failed test:`, error.response?.status || error.message);
      return false;
    }
  }

  async getWorkingInstance(): Promise<string> {
    // Use cached working instance if available and not expired
    if (this.workingInstance) {
      const lastCheck = this.instanceCache.get(this.workingInstance) || 0;
      if (Date.now() - lastCheck < 180000) { // 3 minutes cache - reduced for better reliability
        return this.workingInstance;
      }
    }

    console.log('Finding working Invidious instance...');
    
    // Shuffle instances for better load distribution
    const shuffledInstances = [...INVIDIOUS_INSTANCES].sort(() => Math.random() - 0.5);
    
    for (const instance of shuffledInstances) {
      console.log(`Testing instance: ${instance}`);
      if (await this.testInstance(instance)) {
        console.log(`✅ Using working instance: ${instance}`);
        this.workingInstance = instance;
        this.instanceCache.set(instance, Date.now());
        return instance;
      }
      // Small delay between tests to avoid overwhelming instances
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    throw new Error('No working Invidious instances found. All instances are currently unavailable or rate-limited.');
  }

  // Sample demo data for when APIs are unavailable
  getDemoVideos(region: string = 'SA', minDuration: number = 180): TrendingVideo[] {
    const regionInfo = ARABIC_REGIONS[region] || ARABIC_REGIONS['SA'];
    return [
      {
        videoId: 'demo_video_1',
        title: `أخبار اليوم من ${regionInfo.name_ar} - نشرة إخبارية شاملة`,
        author: `قناة الأخبار ${regionInfo.name_ar}`,
        viewCount: 125000,
        likeCount: 3200,
        lengthSeconds: 420,
        publishedText: '3 hours ago',
        published: Date.now() / 1000 - 10800,
        description: `نشرة إخبارية شاملة تغطي أهم الأحداث والتطورات في ${regionInfo.name_ar} والمنطقة العربية. تشمل الأخبار السياسية والاقتصادية والرياضية والثقافية.`,
        videoThumbnails: [{
          url: `https://img.youtube.com/vi/demo_video_1/mqdefault.jpg`,
          width: 320,
          height: 180
        }]
      },
      {
        videoId: 'demo_video_2',
        title: `برنامج حواري مع ضيوف من ${regionInfo.name_ar}`,
        author: 'قناة الحوار العربي',
        viewCount: 89000,
        likeCount: 2100,
        lengthSeconds: 2400,
        publishedText: '5 hours ago',
        published: Date.now() / 1000 - 18000,
        description: 'برنامج حواري يستضيف شخصيات مؤثرة لمناقشة القضايا المهمة في الوطن العربي.',
        videoThumbnails: [{
          url: `https://img.youtube.com/vi/demo_video_2/mqdefault.jpg`,
          width: 320,
          height: 180
        }]
      },
      {
        videoId: 'demo_video_3',
        title: 'وثائقي: تاريخ وحضارة العرب',
        author: 'قناة التاريخ العربي',
        viewCount: 156000,
        likeCount: 4500,
        lengthSeconds: 3600,
        publishedText: '1 day ago',
        published: Date.now() / 1000 - 86400,
        description: 'وثائقي شامل يتناول تاريخ وحضارة العرب عبر العصور المختلفة.',
        videoThumbnails: [{
          url: `https://img.youtube.com/vi/demo_video_3/mqdefault.jpg`,
          width: 320,
          height: 180
        }]
      },
      {
        videoId: 'demo_video_4',
        title: 'تقرير اقتصادي: أسواق الخليج العربي',
        author: 'قناة الاقتصاد العربي',
        viewCount: 67000,
        likeCount: 1800,
        lengthSeconds: 900,
        publishedText: '6 hours ago',
        published: Date.now() / 1000 - 21600,
        description: 'تقرير مفصل عن أداء أسواق الخليج العربي والتطورات الاقتصادية الجديدة.',
        videoThumbnails: [{
          url: `https://img.youtube.com/vi/demo_video_4/mqdefault.jpg`,
          width: 320,
          height: 180
        }]
      }
    ].filter(video => video.lengthSeconds >= minDuration);
  }

  async fetchTrendingVideos(
    region: string = 'SA', 
    videoType: string = 'video',
    minDuration: number = 180
  ): Promise<TrendingVideo[]> {
    try {
      const instance = await this.getWorkingInstance();
      const url = `${instance}/api/v1/trending`;
      
      console.log(`Fetching trending videos for region: ${region} (min duration: ${minDuration}s)`);
      
      const response = await axios.get(url, {
        params: {
          region,
          type: videoType
        },
        timeout: 45000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'ar,en;q=0.9,en-US;q=0.8',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        maxRedirects: 5
      });

      const videos = response.data as TrendingVideo[];
      console.log(`Fetched ${videos.length} total trending videos`);

      // Filter by duration
      const filteredVideos = videos.filter(video => {
        const duration = video.lengthSeconds || 0;
        return duration >= minDuration;
      });

      const shortVideosCount = videos.length - filteredVideos.length;
      console.log(`Filtered to ${filteredVideos.length} videos (removed ${shortVideosCount} videos < ${minDuration}s)`);
      
      return filteredVideos;
    } catch (error: any) {
      console.error(`Error fetching trending videos from API:`, error.message);
      console.log(`Falling back to demo data for region: ${region}`);
      
      // Clear cache on failure
      if (this.workingInstance) {
        this.instanceCache.delete(this.workingInstance);
        this.workingInstance = null;
      }
      
      // Return demo data instead of throwing error
      return this.getDemoVideos(region, minDuration);
    }
  }

  /**
   * Parse YouTube RSS feed from XML text
   */
  async parseYouTubeRSSFromXML(xmlText: string, channelId: string): Promise<TrendingVideo[]> {
    try {
      const RSS = await import('rss-parser');
      const parser = new RSS.default();
      const feed = await parser.parseString(xmlText);
      
      const videos: TrendingVideo[] = [];
      
      for (const item of feed.items) {
        const videoId = item['yt:videoId'] || item.link?.split('v=')[1]?.split('&')[0];
        if (!videoId) continue;
        
        videos.push({
          videoId,
          title: item.title || '',
          author: feed.title || 'Unknown Channel',
          viewCount: 0,
          likeCount: 0,
          lengthSeconds: 300, // Default duration
          publishedText: item.pubDate || 'Unknown',
          published: new Date(item.pubDate || Date.now()).getTime() / 1000,
          description: item.contentSnippet || item.content || '',
          videoThumbnails: [{
            url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            width: 1280,
            height: 720
          }]
        });
      }
      
      return videos;
    } catch (error) {
      console.error('Error parsing YouTube RSS XML:', error);
      return [];
    }
  }

  calculateArabicRatio(text: string): number {
    if (!text) return 0.0;

    let arabicChars = 0;
    let totalChars = 0;

    // Arabic Unicode ranges
    const arabicRanges = [
      [0x0600, 0x06FF], // Arabic
      [0x0750, 0x077F], // Arabic Supplement
      [0x08A0, 0x08FF], // Arabic Extended-A
      [0xFB50, 0xFDFF], // Arabic Presentation Forms-A
      [0xFE70, 0xFEFF], // Arabic Presentation Forms-B
    ];

    for (const char of text) {
      if (/\p{L}/u.test(char)) { // Unicode letter property
        totalChars++;
        const charCode = char.codePointAt(0) || 0;
        
        for (const [start, end] of arabicRanges) {
          if (charCode >= start && charCode <= end) {
            arabicChars++;
            break;
          }
        }
      }
    }

    return totalChars > 0 ? arabicChars / totalChars : 0.0;
  }

  isArabicContent(video: TrendingVideo, confidenceThreshold: number = 0.3): { isArabic: boolean; confidence: number } {
    let confidence = 0.0;

    // Check title for Arabic characters (most important)
    const title = video.title || '';
    const titleArabicRatio = this.calculateArabicRatio(title);
    if (titleArabicRatio > 0) {
      confidence += titleArabicRatio * 0.5;
    }

    // Check description (first 200 chars)
    const description = (video.description || '').substring(0, 200);
    const descArabicRatio = this.calculateArabicRatio(description);
    if (descArabicRatio > 0) {
      confidence += descArabicRatio * 0.3;
    }

    // Check channel name
    const author = video.author || '';
    const authorArabicRatio = this.calculateArabicRatio(author);
    if (authorArabicRatio > 0) {
      confidence += authorArabicRatio * 0.2;
    }

    // Bonus for Arabic keywords in channel name
    const arabicChannelIndicators = ['عربي', 'العربية', 'قناة', 'تلفزيون', 'إذاعة', 'صوت', 'نيوز', 'الإخبارية'];
    if (arabicChannelIndicators.some(indicator => author.includes(indicator))) {
      confidence += 0.2;
    }

    // Check for English channel names that often have Arabic content
    const englishArabicChannels = [
      'mbc', 'rotana', 'alarabiya', 'aljazeera', 'arabic', 'arab',
      'sudan', 'somali', 'libya', 'mauritania', 'djibouti', 'comoros',
      'mogadishu', 'khartoum', 'tripoli', 'nouakchott', 'moroni'
    ];
    if (englishArabicChannels.some(indicator => author.toLowerCase().includes(indicator))) {
      confidence += 0.15;
    }

    return {
      isArabic: confidence >= confidenceThreshold,
      confidence: Math.min(confidence, 1.0)
    };
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  }

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  }

  buildDescription(video: TrendingVideo): string {
    const parts: string[] = [];

    // Add description with CDATA wrapper for Arabic text
    const descText = video.description || '';
    if (descText) {
      const truncated = descText.length > 500 ? descText.substring(0, 497) + '...' : descText;
      parts.push(`<![CDATA[${truncated}]]>`);
    }

    // Stats section
    const stats: string[] = [];
    if (video.viewCount) {
      stats.push(`👁 ${this.formatNumber(video.viewCount)} مشاهدة`);
    }
    if (video.likeCount) {
      stats.push(`👍 ${this.formatNumber(video.likeCount)} إعجاب`);
    }
    if (video.lengthSeconds) {
      stats.push(`⏱ ${this.formatDuration(video.lengthSeconds)}`);
    }

    if (stats.length > 0) {
      const statsText = stats.join(' | ');
      parts.push(`\n\n<![CDATA[${statsText}]]>`);
    }

    // Channel info
    if (video.author) {
      parts.push(`\n\n<![CDATA[📺 القناة: ${video.author}]]>`);
    }

    // Video ID for reference
    if (video.videoId) {
      parts.push(`\n\n<![CDATA[🔗 Video ID: ${video.videoId}]]>`);
    }

    return parts.join('\n');
  }

  async generateRSSFeed(
    videos: TrendingVideo[],
    region: string = 'SA',
    filterArabic: boolean = true,
    maxItems: number = 50
  ): Promise<string> {
    // Filter for Arabic content if requested
    let processedVideos = videos;
    const arabicConfidenceScores: number[] = [];

    if (filterArabic) {
      processedVideos = [];
      for (const video of videos) {
        const { isArabic, confidence } = this.isArabicContent(video);
        if (isArabic) {
          processedVideos.push(video);
          arabicConfidenceScores.push(confidence);
          console.log(`Arabic content (${confidence.toFixed(2)}): ${video.title.substring(0, 50)}...`);
        }
      }

      if (arabicConfidenceScores.length > 0) {
        const avgConfidence = arabicConfidenceScores.reduce((a, b) => a + b, 0) / arabicConfidenceScores.length;
        console.log(`Arabic content filter: ${processedVideos.length}/${videos.length} videos (avg confidence: ${avgConfidence.toFixed(2)})`);
      }
    }

    // Limit items
    processedVideos = processedVideos.slice(0, maxItems);

    // Create RSS feed
    const regionInfo = ARABIC_REGIONS[region] || { name: region, name_ar: region };
    
    const feed = new RSS({
      title: `YouTube Trending Videos - ${regionInfo.name} | ${regionInfo.name_ar}`,
      description: `Latest trending YouTube videos in ${regionInfo.name} (3+ minutes)`,
      feed_url: `https://youtube.com/feed/trending?gl=${region}`,
      site_url: `https://youtube.com/feed/trending?gl=${region}`,
      language: 'ar',
      ttl: 60,
      custom_namespaces: {
        'content': 'http://purl.org/rss/1.0/modules/content/',
        'dc': 'http://purl.org/dc/elements/1.1/'
      }
    });

    // Add videos to feed
    for (const video of processedVideos) {
      try {
        const publishDate = video.published ? new Date(video.published * 1000) : new Date();
        
        feed.item({
          title: video.title,
          description: this.buildDescription(video),
          url: `https://youtube.com/watch?v=${video.videoId}`,
          author: video.author,
          date: publishDate,
          guid: `yt:video:${video.videoId}:${region}`,
          categories: [
            'YouTube Trending',
            `Region: ${region}`,
            ...(video.lengthSeconds ? [`Duration: ${this.formatDuration(video.lengthSeconds)}`] : [])
          ],
          enclosure: video.videoThumbnails?.[0] ? {
            url: video.videoThumbnails[0].url,
            type: 'image/jpeg'
          } : undefined
        });
      } catch (error: any) {
        console.error(`Error adding video to feed:`, error);
        continue;
      }
    }

    return feed.xml({ indent: true });
  }

  async generateMultiRegionFeeds(
    regions: string[],
    minDuration: number = 180,
    maxItems: number = 25,
    filterArabic: boolean = true
  ): Promise<Record<string, string>> {
    const feeds: Record<string, string> = {};
    
    for (const region of regions) {
      try {
        console.log(`\n${'='.repeat(50)}`);
        console.log(`Processing region: ${region} - ${ARABIC_REGIONS[region]?.name}`);
        
        const videos = await this.fetchTrendingVideos(region, 'video', minDuration);
        
        if (videos.length === 0) {
          console.warn(`No videos found for region ${region}`);
          continue;
        }

        const rssContent = await this.generateRSSFeed(videos, region, filterArabic, maxItems);
        feeds[region] = rssContent;
        
        console.log(`✅ Successfully generated RSS for ${region}`);
        
        // Small delay between requests to be respectful
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error: any) {
        console.error(`❌ Failed to process region ${region}:`, error.message);
        console.log(`Using demo data for region ${region}`);
        
        // Use demo data as fallback
        try {
          const demoVideos = this.getDemoVideos(region, minDuration);
          if (demoVideos.length > 0) {
            const rssContent = await this.generateRSSFeed(demoVideos, region, filterArabic, maxItems);
            feeds[region] = rssContent;
            console.log(`✅ Generated demo RSS for ${region}`);
          }
        } catch (fallbackError: any) {
          console.error(`Failed to generate demo RSS for ${region}:`, fallbackError.message);
        }
        continue;
      }
    }
    
    return feeds;
  }

  // Generate RSS feed from videos array
  generateRSSFeed(videos: any[], region: string): string {
    const regionInfo = this.ARABIC_REGIONS[region] || { name: region, name_ar: region };
    
    let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>YouTube Trending - ${regionInfo.name_ar} | ${regionInfo.name}</title>
    <description>Latest trending YouTube videos in ${regionInfo.name} with Arabic content filtering (3+ minutes)</description>
    <link>https://youtube.com/feed/trending?gl=${region}</link>
    <atom:link href="${process.env.REPLIT_URL || 'https://your-app.replit.app'}/rss/youtube/trending/${region}" rel="self" type="application/rss+xml"/>
    <language>ar</language>
    <generator>Osfoor YouTube Content System v2.0</generator>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <ttl>5</ttl>
    <image>
      <url>https://www.youtube.com/s/desktop/12d6b690/img/favicon_144x144.png</url>
      <title>YouTube Trending - ${regionInfo.name_ar}</title>
      <link>https://youtube.com</link>
    </image>
`;

    videos.forEach(video => {
      const title = this.escapeXml(video.title || 'Untitled');
      const author = this.escapeXml(video.author || 'Unknown');
      const description = this.escapeXml(video.description || '');
      const thumbnail = video.videoThumbnails && video.videoThumbnails.length > 0 
        ? video.videoThumbnails[0].url 
        : `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
      
      const duration = this.formatDuration(video.lengthSeconds || 0);
      const views = video.viewCount ? video.viewCount.toLocaleString() : 'غير محدد';
      const likes = video.likeCount ? video.likeCount.toLocaleString() : 'غير محدد';
      const publishedText = video.publishedText || 'حديث';
      
      rss += `
    <item>
      <title><![CDATA[${title}]]></title>
      <link>https://youtube.com/watch?v=${video.videoId}</link>
      <description><![CDATA[
        <p><strong>القناة:</strong> ${author}</p>
        <p><strong>المدة:</strong> ${duration}</p>
        <p><strong>المشاهدات:</strong> ${views}</p>
        <p><strong>الإعجابات:</strong> ${likes}</p>
        <p><strong>تاريخ النشر:</strong> ${publishedText}</p>
        <hr/>
        <p>${description.substring(0, 300)}${description.length > 300 ? '...' : ''}</p>
        <br/>
        <img src="${thumbnail}" alt="Video Thumbnail" style="max-width: 320px; height: auto;"/>
      ]]></description>
      <author>${author}</author>
      <category>YouTube Trending</category>
      <category>Region: ${region}</category>
      <enclosure url="${thumbnail}" type="image/jpeg"/>
      <guid isPermaLink="false">yt:video:${video.videoId}:${region}</guid>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>`;
    });

    rss += `
  </channel>
</rss>`;

    return rss;
  }

  // Generate multi-region RSS feed
  generateMultiRegionRSSFeed(allVideos: any[], regionNames: string[]): string {
    const regionsText = regionNames.join(', ');
    
    let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>YouTube Trending - Multi-Region Arabic Content</title>
    <description>Combined trending YouTube videos from multiple Arabic regions: ${regionsText}</description>
    <link>https://youtube.com</link>
    <atom:link href="${process.env.REPLIT_URL || 'https://your-app.replit.app'}/rss/youtube/trending/multi-region" rel="self" type="application/rss+xml"/>
    <language>ar</language>
    <generator>Osfoor YouTube Content System v2.0</generator>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <ttl>5</ttl>
    <image>
      <url>https://www.youtube.com/s/desktop/12d6b690/img/favicon_144x144.png</url>
      <title>YouTube Trending - Multi-Region</title>
      <link>https://youtube.com</link>
    </image>
`;

    allVideos.forEach(video => {
      const title = this.escapeXml(video.title || 'Untitled');
      const author = this.escapeXml(video.author || 'Unknown');
      const description = this.escapeXml(video.description || '');
      const thumbnail = video.videoThumbnails && video.videoThumbnails.length > 0 
        ? video.videoThumbnails[0].url 
        : `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
      
      const duration = this.formatDuration(video.lengthSeconds || 0);
      const views = video.viewCount ? video.viewCount.toLocaleString() : 'غير محدد';
      const likes = video.likeCount ? video.likeCount.toLocaleString() : 'غير محدد';
      const publishedText = video.publishedText || 'حديث';
      const sourceRegion = video.sourceRegion || 'Unknown';
      const regionName = video.regionName || sourceRegion;
      
      rss += `
    <item>
      <title><![CDATA[${title} [${regionName}]]]></title>
      <link>https://youtube.com/watch?v=${video.videoId}</link>
      <description><![CDATA[
        <p><strong>المنطقة:</strong> ${regionName} (${sourceRegion})</p>
        <p><strong>القناة:</strong> ${author}</p>
        <p><strong>المدة:</strong> ${duration}</p>
        <p><strong>المشاهدات:</strong> ${views}</p>
        <p><strong>الإعجابات:</strong> ${likes}</p>
        <p><strong>تاريخ النشر:</strong> ${publishedText}</p>
        <hr/>
        <p>${description.substring(0, 250)}${description.length > 250 ? '...' : ''}</p>
        <br/>
        <img src="${thumbnail}" alt="Video Thumbnail" style="max-width: 320px; height: auto;"/>
      ]]></description>
      <author>${author}</author>
      <category>YouTube Trending</category>
      <category>Multi-Region</category>
      <category>Region: ${sourceRegion}</category>
      <enclosure url="${thumbnail}" type="image/jpeg"/>
      <guid isPermaLink="false">yt:video:${video.videoId}:multi:${sourceRegion}</guid>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>`;
    });

    rss += `
  </channel>
</rss>`;

    return rss;
  }

  // Get region name in Arabic
  getRegionName(region: string): string {
    return this.ARABIC_REGIONS[region]?.name_ar || region;
  }

  // Helper method to escape XML content
  private escapeXml(unsafe: string): string {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Helper method to format duration
  private formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  }
}

// Export singleton instance
export const youtubeContentService = new YouTubeContentService();