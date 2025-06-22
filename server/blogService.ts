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
        
        <p>The platform is now optimized for AI crawlers and search engines with semantic HTML structure, proper heading hierarchy, and machine-readable content markup.</p>
        
        <p>These improvements result in better search rankings, increased organic traffic, and improved user engagement metrics.</p>`,
        excerpt: "Major SEO improvements including structured data, meta optimization, and AI crawler compatibility to boost search visibility and organic traffic.",
        featuredImage: "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        categoryId: generalCategory.id,
        viewCount: 189,
        metaTitle: "SEO Optimization Updates - Improved Search Visibility",
        metaDescription: "Learn about our comprehensive SEO improvements including structured data, meta optimization, and AI crawler compatibility for better search rankings.",
        metaKeywords: "SEO, search optimization, structured data, meta tags, search visibility",
        ogTitle: "Enhanced SEO Optimization for Better Search Results",
        ogDescription: "Comprehensive SEO improvements boost search visibility and organic traffic with advanced optimization techniques.",
        ogImage: "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=1200&h=630&fit=crop",
        searchImpressions: 980,
        clicks: 67,
        ctr: 6.84,
        avgPosition: 4.1,
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        tags: ["SEO", "Search Optimization", "Technical SEO", "Content Marketing"]
      },
      {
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