/**
 * Arabic Blog Service - Complete CMS functionality for product updates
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

class BlogService {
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
    const generalCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "Product Updates",
      slug: "product-updates",
      description: "Latest product features and improvements",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const featuresCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "New Features",
      slug: "new-features", 
      description: "Exciting new features and capabilities",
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

    this.categories.set(generalCategory.id, generalCategory);
    this.categories.set(featuresCategory.id, featuresCategory);
    this.categories.set(announcementsCategory.id, announcementsCategory);

    // Create sample blog posts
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
        categoryId: featuresCategory.id,
        viewCount: 178,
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
        title: "Real-time News Aggregation with LiveArabia Protocol",
        slug: "real-time-news-aggregation-with-livearabia-protocol",
        content: `<h2>Introducing LiveArabia Protocol</h2>
        
        <p>Our new LiveArabia Protocol revolutionizes how English news content is translated and presented to Arabic audiences. This intelligent system provides real-time translation with AI-powered content enhancement.</p>
        
        <h3>Protocol Features</h3>
        
        <ul>
          <li><strong>Automatic Translation:</strong> Real-time English to Arabic translation for international news</li>
          <li><strong>AI Summaries:</strong> Intelligent content summarization with OsfoorAI branding</li>
          <li><strong>Paywall Bypass:</strong> Smart content extraction from premium news sources</li>
          <li><strong>Quality Control:</strong> Translation confidence scoring and quality assessment</li>
        </ul>
        
        <h3>Technical Implementation</h3>
        
        <p>The protocol uses advanced natural language processing to:</p>
        
        <ol>
          <li>Detect and extract content from English news sources</li>
          <li>Apply intelligent translation with context awareness</li>
          <li>Generate AI-powered summaries and headlines</li>
          <li>Maintain content quality through confidence scoring</li>
        </ol>
        
        <h3>Benefits for Users</h3>
        
        <p>Users now have access to:</p>
        
        <ul>
          <li>Broader international news coverage</li>
          <li>High-quality Arabic translations</li>
          <li>Faster content availability</li>
          <li>AI-enhanced readability</li>
        </ul>
        
        <p>This update significantly expands our content coverage while maintaining the quality standards our users expect.</p>`,
        excerpt: "The LiveArabia Protocol brings real-time English to Arabic translation with AI-powered content enhancement and intelligent summarization.",
        featuredImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        categoryId: featuresCategory.id,
        viewCount: 312,
        metaTitle: "LiveArabia Protocol - Real-time News Translation",
        metaDescription: "Discover the LiveArabia Protocol for real-time English to Arabic news translation with AI-powered content enhancement and smart summarization.",
        metaKeywords: "translation, Arabic news, AI, real-time, LiveArabia, news aggregation",
        ogTitle: "Revolutionary LiveArabia Protocol for News Translation",
        ogDescription: "Advanced real-time translation system brings international news to Arabic audiences with AI enhancement.",
        ogImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&h=630&fit=crop",
        searchImpressions: 1450,
        clicks: 134,
        ctr: 9.24,
        avgPosition: 2.8,
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        tags: ["Translation", "AI", "News Aggregation", "Real-time", "Arabic Content"]
      }
    ];

    // Add sample posts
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
    });

    // Create tags from post tags
    const allTags = new Set<string>();
    this.posts.forEach(post => {
      post.tags.forEach(tag => allTags.add(tag));
    });

    allTags.forEach(tagName => {
      const slug = tagName.toLowerCase().replace(/\s+/g, '-');
      const postCount = Array.from(this.posts.values()).filter(post => 
        post.tags.includes(tagName)
      ).length;
      
      const tag: BlogTag = {
        id: this.nextTagId++,
        name: tagName,
        slug,
        postCount,
        createdAt: new Date(),
      };
      
      this.tags.set(tag.id, tag);
    });
  }

  // Blog Posts
  async getPosts(status?: string, limit?: number): Promise<BlogPost[]> {
    let posts = Array.from(this.posts.values());
    
    if (status) {
      posts = posts.filter(post => post.status === status);
    }
    
    posts.sort((a, b) => {
      const dateA = a.publishedAt || a.createdAt;
      const dateB = b.publishedAt || b.createdAt;
      return dateB.getTime() - dateA.getTime();
    });
    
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
      featuredImage: postData.featuredImage,
      status: postData.status || 'draft',
      publishedAt: postData.status === 'published' ? new Date() : undefined,
      authorId: postData.authorId,
      categoryId: postData.categoryId,
      viewCount: 0,
      metaTitle: postData.metaTitle,
      metaDescription: postData.metaDescription,
      metaKeywords: postData.metaKeywords,
      ogTitle: postData.ogTitle,
      ogDescription: postData.ogDescription,
      ogImage: postData.ogImage,
      searchImpressions: 0,
      clicks: 0,
      ctr: 0,
      avgPosition: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: postData.tags || [],
    };

    this.posts.set(post.id, post);
    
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

    const updatedPost = { ...post, ...updates, updatedAt: new Date() };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: number): Promise<boolean> {
    const post = this.posts.get(id);
    if (!post) return false;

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
    }
  }

  // Categories
  async getCategories(): Promise<BlogCategory[]> {
    return Array.from(this.categories.values()).filter(cat => cat.isActive);
  }

  async createCategory(categoryData: Partial<BlogCategory>): Promise<BlogCategory> {
    const category: BlogCategory = {
      id: this.nextCategoryId++,
      name: categoryData.name || '',
      slug: categoryData.slug || this.generateSlug(categoryData.name || ''),
      description: categoryData.description,
      parentId: categoryData.parentId,
      postCount: 0,
      isActive: categoryData.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.categories.set(category.id, category);
    return category;
  }

  // Tags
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

  // Utility methods
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  // SEO and Analytics
  async updateSEOMetrics(postId: number, metrics: {
    searchImpressions?: number;
    clicks?: number;
    ctr?: number;
    avgPosition?: number;
  }): Promise<void> {
    const post = this.posts.get(postId);
    if (post) {
      if (metrics.searchImpressions !== undefined) post.searchImpressions = metrics.searchImpressions;
      if (metrics.clicks !== undefined) post.clicks = metrics.clicks;
      if (metrics.ctr !== undefined) post.ctr = metrics.ctr;
      if (metrics.avgPosition !== undefined) post.avgPosition = metrics.avgPosition;
    }
  }

  // RSS Feed Generation
  async generateRSSFeed(): Promise<string> {
    const publishedPosts = await this.getPosts('published', 20);
    
    const items = publishedPosts.map(post => `
      <item>
        <title><![CDATA[${post.title}]]></title>
        <description><![CDATA[${post.excerpt}]]></description>
        <link>https://osfoor.com/blog/${post.slug}</link>
        <guid>https://osfoor.com/blog/${post.slug}</guid>
        <pubDate>${post.publishedAt?.toUTCString() || post.createdAt.toUTCString()}</pubDate>
        ${post.featuredImage ? `<enclosure url="${post.featuredImage}" type="image/jpeg" />` : ''}
      </item>
    `).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Osfoor Blog - Product Updates</title>
    <description>Latest product updates and announcements from Osfoor</description>
    <link>https://osfoor.com/blog</link>
    <atom:link href="https://osfoor.com/blog/rss.xml" rel="self" type="application/rss+xml" />
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <ttl>60</ttl>
    ${items}
  </channel>
</rss>`;
  }

  // Sitemap Generation
  async generateSitemap(): Promise<string[]> {
    const publishedPosts = await this.getPosts('published');
    const categories = await this.getCategories();
    
    const urls: string[] = [
      'https://osfoor.com/blog', // Blog homepage
    ];

    // Add category URLs
    categories.forEach(category => {
      urls.push(`https://osfoor.com/blog/category/${category.slug}`);
    });

    // Add post URLs
    publishedPosts.forEach(post => {
      urls.push(`https://osfoor.com/blog/${post.slug}`);
    });

    return urls;
  }
}

export const blogService = new BlogService();