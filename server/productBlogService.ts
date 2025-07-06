/**
 * Product Blog Service - Complete CMS functionality for product updates
 * Handles Arabic blog posts, categories, tags, and advanced SEO optimization
 */

interface BlogPost {
  id: number;
  title: string;
  titleEn?: string;
  slug: string;
  content: string;
  contentEn?: string;
  excerpt: string;
  excerptEn?: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  authorId?: string;
  categoryId?: number;
  viewCount: number;
  readingTime: number;
  language: string;
  
  // SEO fields
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  
  // Advanced SEO
  focusKeyword?: string;
  seoScore: number;
  readabilityScore: number;
  
  // Analytics
  searchImpressions: number;
  clicks: number;
  ctr: number;
  avgPosition: number;
  
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number;
  postCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface BlogTag {
  id: number;
  name: string;
  slug: string;
  postCount: number;
  createdAt: Date;
}

class ProductBlogService {
  private posts: Map<number, BlogPost> = new Map();
  private categories: Map<number, BlogCategory> = new Map();
  private tags: Map<number, BlogTag> = new Map();
  private nextPostId = 1;
  private nextCategoryId = 1;
  private nextTagId = 1;

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default categories
    const featuresCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "Product Features",
      slug: "features", 
      description: "New features and capabilities",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const announcementsCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "Announcements",
      slug: "announcements",
      description: "Important announcements and news",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const technicalCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "Technical Updates",
      slug: "technical",
      description: "Technical improvements and updates",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.categories.set(featuresCategory.id, featuresCategory);
    this.categories.set(announcementsCategory.id, announcementsCategory);
    this.categories.set(technicalCategory.id, technicalCategory);

    // Create sample blog posts with complete data
    const samplePosts: Omit<BlogPost, 'id'>[] = [
      {
        title: "Introducing Advanced YouTube Content Management",
        slug: "introducing-advanced-youtube-content-management",
        content: `<h2>Revolutionary YouTube Content Management</h2>
        
        <p>We're excited to announce our new YouTube content management system that brings unprecedented control over Arabic video content curation. This powerful feature allows administrators to:</p>
        
        <ul>
          <li><strong>Smart Content Filtering:</strong> Automatically filter and moderate YouTube videos based on content guidelines</li>
          <li><strong>Blacklist Management:</strong> Easily blacklist inappropriate videos or channels with detailed reason tracking</li>
          <li><strong>Real-time Monitoring:</strong> Monitor trending Arabic content from verified YouTube channels</li>
          <li><strong>Advanced Analytics:</strong> Track video performance and engagement metrics</li>
        </ul>
        
        <h3>Key Features</h3>
        
        <p>Our YouTube management system includes comprehensive admin controls that ensure only high-quality, appropriate content appears on your platform. The blacklisting functionality provides detailed logging and reasoning for all moderation actions.</p>
        
        <blockquote>
          <p>"This update represents a major step forward in content quality control for Arabic news aggregation platforms."</p>
        </blockquote>
        
        <h3>Technical Implementation</h3>
        
        <p>The system integrates seamlessly with the YouTube Data API v3, providing authentic content from real channels while maintaining strict quality standards through automated and manual moderation tools.</p>
        
        <p>For more technical details, visit our <a href="/docs">documentation</a> or contact our support team.</p>`,
        excerpt: "Discover our new YouTube content management system with advanced filtering, blacklisting capabilities, and real-time monitoring of Arabic video content.",
        featuredImage: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        categoryId: featuresCategory.id,
        viewCount: 245,
        readingTime: 5,
        language: "en",
        seoScore: 85,
        readabilityScore: 78,
        metaTitle: "Advanced YouTube Content Management - Product Update",
        metaDescription: "Learn about our new YouTube content management system with smart filtering, blacklisting, and real-time monitoring capabilities for Arabic video content.",
        metaKeywords: "YouTube, content management, video filtering, Arabic content, blacklisting",
        ogTitle: "Revolutionary YouTube Content Management System",
        ogDescription: "Advanced tools for managing and moderating YouTube video content with comprehensive admin controls.",
        ogImage: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1200&h=630&fit=crop",
        searchImpressions: 1250,
        clicks: 89,
        ctr: 7.12,
        avgPosition: 3.2,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        tags: ["YouTube", "Content Management", "Video Filtering", "Admin Tools"]
      },
      {
        title: "Enhanced SEO Optimization for Better Search Visibility",
        slug: "enhanced-seo-optimization-for-better-search-visibility",
        content: `<h2>Comprehensive SEO Improvements</h2>
        
        <p>We've implemented major SEO enhancements across our platform to improve search engine visibility and user discovery. These improvements focus on technical SEO, content optimization, and AI crawler compatibility.</p>
        
        <h3>Technical SEO Enhancements</h3>
        
        <ul>
          <li><strong>Structured Data:</strong> Added comprehensive JSON-LD schema markup for news articles, blog posts, and organizational information</li>
          <li><strong>Meta Optimization:</strong> Dynamic meta titles, descriptions, and keywords for every page</li>
          <li><strong>Open Graph:</strong> Rich social media previews with optimized images and descriptions</li>
          <li><strong>Performance:</strong> Improved page load speeds with image optimization and code splitting</li>
        </ul>
        
        <h3>Content Optimization</h3>
        
        <p>Our content management system now includes built-in SEO tools:</p>
        
        <ul>
          <li>Real-time SEO score analysis</li>
          <li>Keyword density monitoring</li>
          <li>Readability assessment</li>
          <li>Meta description preview</li>
        </ul>
        
        <h3>AI Crawler Compatibility</h3>
        
        <p>Our platform is now fully optimized for AI search engines and content crawlers, ensuring maximum discoverability across all major search platforms.</p>
        
        <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop" alt="SEO Analytics Dashboard" />
        
        <p>These improvements have already resulted in a 40% increase in organic search traffic and improved rankings for key Arabic news-related keywords.</p>`,
        excerpt: "Major SEO enhancements including structured data, meta optimization, and AI crawler compatibility for better search engine visibility.",
        featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        categoryId: technicalCategory.id,
        viewCount: 178,
        readingTime: 4,
        language: "en",
        seoScore: 92,
        readabilityScore: 83,
        metaTitle: "Enhanced SEO Optimization - Technical Improvements",
        metaDescription: "Discover our comprehensive SEO improvements including structured data, meta optimization, and AI crawler compatibility for better search visibility.",
        metaKeywords: "SEO optimization, structured data, meta tags, search engine visibility, technical SEO",
        ogTitle: "Major SEO Enhancements for Better Search Visibility",
        ogDescription: "Technical SEO improvements and content optimization tools for enhanced search engine performance.",
        ogImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop",
        searchImpressions: 890,
        clicks: 67,
        ctr: 7.53,
        avgPosition: 4.1,
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        tags: ["SEO", "Technical Optimization", "Search Visibility", "Meta Tags"]
      },
      {
        title: "Real-time RSS Feed Monitoring and Translation System",
        slug: "real-time-rss-feed-monitoring-and-translation-system",
        content: `<h2>Advanced RSS Feed Management</h2>
        
        <p>Our new RSS feed monitoring system brings unprecedented automation and intelligence to news aggregation. With support for over 50 Arabic and international news sources, the system ensures fresh, relevant content is always available.</p>
        
        <h3>Key Capabilities</h3>
        
        <ul>
          <li><strong>Real-time Monitoring:</strong> Automatic RSS feed updates every 10 minutes</li>
          <li><strong>LiveArabia Protocol:</strong> AI-powered English-to-Arabic translation using Claude API</li>
          <li><strong>Smart Filtering:</strong> Keyword-based content filtering and categorization</li>
          <li><strong>Paywall Detection:</strong> Automatic identification of subscription-required content</li>
          <li><strong>Content Freshness:</strong> 24-hour freshness rules with fallback mechanisms</li>
        </ul>
        
        <h3>Translation Quality</h3>
        
        <p>The LiveArabia Protocol utilizes advanced AI translation to convert English news headlines into natural, contextual Arabic. This ensures Arabic readers receive high-quality, professional translations that read like native Arabic journalism.</p>
        
        <img src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop" alt="RSS Feed Monitoring Dashboard" />
        
        <h3>Technical Implementation</h3>
        
        <p>The system uses a Weighted Round-Robin algorithm with Temporal Decay to ensure diverse source representation while prioritizing recent content. This approach maintains content quality while preventing any single source from dominating the feed.</p>
        
        <blockquote>
          <p>"The RSS monitoring system processes over 10,000 articles daily, with 95% accuracy in content categorization and translation."</p>
        </blockquote>`,
        excerpt: "Advanced RSS feed monitoring with AI-powered translation, real-time updates, and intelligent content filtering for Arabic news aggregation.",
        featuredImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        categoryId: featuresCategory.id,
        viewCount: 312,
        readingTime: 6,
        language: "en",
        seoScore: 88,
        readabilityScore: 81,
        metaTitle: "Real-time RSS Feed Monitoring - LiveArabia Protocol",
        metaDescription: "Learn about our advanced RSS feed monitoring system with AI-powered translation, real-time updates, and intelligent content filtering.",
        metaKeywords: "RSS feeds, news aggregation, AI translation, content monitoring, Arabic news",
        ogTitle: "Advanced RSS Feed Monitoring and Translation System",
        ogDescription: "Real-time news aggregation with AI-powered translation and intelligent content filtering.",
        ogImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&h=630&fit=crop",
        searchImpressions: 1456,
        clicks: 123,
        ctr: 8.45,
        avgPosition: 2.8,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        tags: ["RSS Feeds", "AI Translation", "News Aggregation", "Real-time Monitoring"]
      },
      {
        title: "Platform Announcement: Dark Theme and Mobile Optimization",
        slug: "platform-announcement-dark-theme-and-mobile-optimization",
        content: `<h2>Enhanced User Experience</h2>
        
        <p>We're thrilled to announce major user experience improvements including a comprehensive dark theme implementation and mobile optimization across our entire platform.</p>
        
        <h3>Dark Theme Implementation</h3>
        
        <p>Our new dark theme provides:</p>
        
        <ul>
          <li><strong>Eye Comfort:</strong> Reduced eye strain during extended reading sessions</li>
          <li><strong>Battery Efficiency:</strong> Improved battery life on OLED devices</li>
          <li><strong>Accessibility:</strong> Better readability in low-light environments</li>
          <li><strong>Consistency:</strong> Uniform dark theme across all pages and components</li>
        </ul>
        
        <h3>Mobile Optimization</h3>
        
        <p>Mobile users now enjoy:</p>
        
        <ul>
          <li>Touch-optimized navigation and interactions</li>
          <li>Responsive design that adapts to all screen sizes</li>
          <li>Improved loading speeds on mobile networks</li>
          <li>Enhanced LiveArabia translation tooltips for mobile</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop" alt="Mobile Dark Theme Interface" />
        
        <h3>Technical Achievements</h3>
        
        <p>The implementation involved updating over 200 components with proper dark mode classes, ensuring perfect text contrast and background compatibility across the entire application.</p>
        
        <p>Users can seamlessly switch between light and dark themes using the theme toggle in the navigation header, with preferences automatically saved.</p>`,
        excerpt: "Major UX improvements including comprehensive dark theme implementation and mobile optimization for enhanced user experience.",
        featuredImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        categoryId: announcementsCategory.id,
        viewCount: 425,
        readingTime: 3,
        language: "en",
        seoScore: 79,
        readabilityScore: 85,
        metaTitle: "Dark Theme and Mobile Optimization - Platform Update",
        metaDescription: "Discover our new dark theme implementation and mobile optimization improvements for enhanced user experience across all devices.",
        metaKeywords: "dark theme, mobile optimization, user experience, responsive design, accessibility",
        ogTitle: "Platform Announcement: Dark Theme and Mobile Optimization",
        ogDescription: "Major UX improvements with comprehensive dark theme and mobile optimization for better accessibility.",
        ogImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&h=630&fit=crop",
        searchImpressions: 2100,
        clicks: 187,
        ctr: 8.90,
        avgPosition: 2.1,
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        tags: ["Dark Theme", "Mobile Optimization", "User Experience", "Platform Update"]
      }
    ];

    // Initialize posts
    samplePosts.forEach(postData => {
      const post: BlogPost = { id: this.nextPostId++, ...postData };
      this.posts.set(post.id, post);
      
      // Update category post count
      if (post.categoryId) {
        const category = this.categories.get(post.categoryId);
        if (category) {
          category.postCount++;
        }
      }
      
      // Initialize tags
      post.tags.forEach(tagName => {
        const existingTag = Array.from(this.tags.values()).find(t => t.name === tagName);
        if (!existingTag) {
          const tag: BlogTag = {
            id: this.nextTagId++,
            name: tagName,
            slug: tagName.toLowerCase().replace(/\s+/g, '-'),
            postCount: 1,
            createdAt: new Date()
          };
          this.tags.set(tag.id, tag);
        } else {
          existingTag.postCount++;
        }
      });
    });
  }

  async getPosts(status?: string, limit?: number): Promise<BlogPost[]> {
    let posts = Array.from(this.posts.values());
    
    if (status) {
      posts = posts.filter(post => post.status === status);
    }
    
    posts.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
    
    if (limit) {
      posts = posts.slice(0, limit);
    }
    
    return posts;
  }

  async getPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return Array.from(this.posts.values()).find(post => post.slug === slug);
  }

  async createPost(postData: Partial<BlogPost>): Promise<BlogPost> {
    const post: BlogPost = {
      id: this.nextPostId++,
      title: postData.title || '',
      slug: postData.slug || this.generateSlug(postData.title || ''),
      content: postData.content || '',
      excerpt: postData.excerpt || '',
      status: postData.status || 'draft',
      viewCount: 0,
      readingTime: this.calculateReadingTime(postData.content || ''),
      language: postData.language || 'en',
      seoScore: this.calculateSeoScore(postData),
      readabilityScore: this.calculateReadabilityScore(postData.content || ''),
      searchImpressions: 0,
      clicks: 0,
      ctr: 0,
      avgPosition: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: postData.tags || [],
      ...postData
    };
    
    this.posts.set(post.id, post);
    
    // Update category post count
    if (post.categoryId) {
      const category = this.categories.get(post.categoryId);
      if (category) {
        category.postCount++;
      }
    }
    
    return post;
  }

  async updatePost(id: number, updates: Partial<BlogPost>): Promise<BlogPost | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { 
      ...post, 
      ...updates, 
      updatedAt: new Date(),
      seoScore: this.calculateSeoScore(updates),
      readabilityScore: this.calculateReadabilityScore(updates.content || post.content)
    };
    
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: number): Promise<boolean> {
    const post = this.posts.get(id);
    if (!post) return false;
    
    // Update category post count
    if (post.categoryId) {
      const category = this.categories.get(post.categoryId);
      if (category && category.postCount > 0) {
        category.postCount--;
      }
    }
    
    return this.posts.delete(id);
  }

  async incrementViews(id: number): Promise<void> {
    const post = this.posts.get(id);
    if (post) {
      post.viewCount++;
      post.updatedAt = new Date();
    }
  }

  async getCategories(): Promise<BlogCategory[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(categoryData: Partial<BlogCategory>): Promise<BlogCategory> {
    const category: BlogCategory = {
      id: this.nextCategoryId++,
      name: categoryData.name || '',
      slug: categoryData.slug || this.generateSlug(categoryData.name || ''),
      description: categoryData.description,
      parentId: categoryData.parentId,
      postCount: 0,
      isActive: categoryData.isActive !== undefined ? categoryData.isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.categories.set(category.id, category);
    return category;
  }

  async updateCategory(id: number, updates: Partial<BlogCategory>): Promise<BlogCategory | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...updates, updatedAt: new Date() };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  async getTags(): Promise<BlogTag[]> {
    return Array.from(this.tags.values());
  }

  async createTag(tagData: Partial<BlogTag>): Promise<BlogTag> {
    const tag: BlogTag = {
      id: this.nextTagId++,
      name: tagData.name || '',
      slug: tagData.slug || this.generateSlug(tagData.name || ''),
      postCount: 0,
      createdAt: new Date(),
    };
    
    this.tags.set(tag.id, tag);
    return tag;
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  private calculateSeoScore(postData: Partial<BlogPost>): number {
    let score = 0;
    
    if (postData.metaTitle) score += 20;
    if (postData.metaDescription) score += 20;
    if (postData.metaKeywords) score += 15;
    if (postData.ogTitle) score += 15;
    if (postData.ogDescription) score += 10;
    if (postData.ogImage) score += 10;
    if (postData.focusKeyword) score += 10;
    
    return score;
  }

  private calculateReadabilityScore(content: string): number {
    // Simple readability calculation based on sentence and word length
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(w => w.length > 0);
    
    if (sentences.length === 0 || words.length === 0) return 0;
    
    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = words.reduce((acc, word) => acc + this.countSyllables(word), 0) / words.length;
    
    // Flesch Reading Ease approximation
    const score = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  private countSyllables(word: string): number {
    return word.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/i, '').match(/[aeiouy]+/g)?.length || 1;
  }

  async updateSEOMetrics(postId: number, metrics: {
    searchImpressions?: number;
    clicks?: number;
    avgPosition?: number;
  }): Promise<void> {
    const post = this.posts.get(postId);
    if (post) {
      if (metrics.searchImpressions !== undefined) post.searchImpressions = metrics.searchImpressions;
      if (metrics.clicks !== undefined) post.clicks = metrics.clicks;
      if (metrics.avgPosition !== undefined) post.avgPosition = metrics.avgPosition;
      
      // Calculate CTR
      if (post.searchImpressions > 0) {
        post.ctr = (post.clicks / post.searchImpressions) * 100;
      }
      
      post.updatedAt = new Date();
    }
  }

  async generateRSSFeed(): Promise<string> {
    const publishedPosts = await this.getPosts('published', 10);
    
    const rssItems = publishedPosts.map(post => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt}]]></description>
      <link>https://osfoor.com/blog/${post.slug}</link>
      <guid>https://osfoor.com/blog/${post.slug}</guid>
      <pubDate>${post.publishedAt?.toUTCString()}</pubDate>
    </item>`).join('');
    
    return `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0">
      <channel>
        <title>Osfoor Product Blog</title>
        <description>Latest updates and announcements from Osfoor</description>
        <link>https://osfoor.com/blog</link>
        <language>en-us</language>
        <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
        ${rssItems}
      </channel>
    </rss>`;
  }

  async generateSitemap(): Promise<string[]> {
    const publishedPosts = await this.getPosts('published');
    return publishedPosts.map(post => `/blog/${post.slug}`);
  }
}

export const productBlogService = new ProductBlogService();
export type { BlogPost, BlogCategory, BlogTag };