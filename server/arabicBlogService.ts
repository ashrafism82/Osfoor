/**
 * Arabic Blog Service - Complete CMS functionality for product updates
 * Handles Arabic blog posts, categories, tags, and advanced SEO optimization
 */

import { db } from "./db";
import { eq, desc, like, and } from "drizzle-orm";
import {
  blogPosts,
  blogCategories,
  blogTags,
  blogPostTags,
  emailSubscriptions,
  seoAnalytics,
  type BlogPost,
  type BlogCategory,
  type BlogTag,
  type InsertBlogPost,
  type InsertBlogCategory,
  type InsertBlogTag,
  type InsertEmailSubscription,
} from "@shared/blogSchema";

class ArabicBlogService {
  // Blog Posts
  async getPosts(status?: string, limit?: number): Promise<BlogPost[]> {
    let query = db.select().from(blogPosts);
    
    if (status) {
      query = query.where(eq(blogPosts.status, status));
    }
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return query.orderBy(desc(blogPosts.createdAt));
  }

  async getPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post;
  }

  async createPost(postData: InsertBlogPost): Promise<BlogPost> {
    const slug = this.generateSlug(postData.title);
    const readingTime = this.calculateReadingTime(postData.content);
    
    const [post] = await db
      .insert(blogPosts)
      .values({
        ...postData,
        slug,
        readingTime,
        seoScore: this.calculateSeoScore(postData),
        readabilityScore: this.calculateReadabilityScore(postData.content),
      })
      .returning();
    
    return post;
  }

  async updatePost(id: number, updates: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    if (updates.title) {
      updates.slug = this.generateSlug(updates.title);
    }
    
    if (updates.content) {
      updates.readingTime = this.calculateReadingTime(updates.content);
      updates.readabilityScore = this.calculateReadabilityScore(updates.content);
    }
    
    updates.seoScore = this.calculateSeoScore(updates);
    updates.updatedAt = new Date();
    
    const [post] = await db
      .update(blogPosts)
      .set(updates)
      .where(eq(blogPosts.id, id))
      .returning();
    
    return post;
  }

  async deletePost(id: number): Promise<boolean> {
    const result = await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return result.rowCount > 0;
  }

  async incrementViews(id: number): Promise<void> {
    await db
      .update(blogPosts)
      .set({ viewCount: blogPosts.viewCount + 1 })
      .where(eq(blogPosts.id, id));
  }

  // Categories
  async getCategories(): Promise<BlogCategory[]> {
    return db.select().from(blogCategories).orderBy(blogCategories.name);
  }

  async createCategory(categoryData: InsertBlogCategory): Promise<BlogCategory> {
    const slug = this.generateSlug(categoryData.name);
    
    const [category] = await db
      .insert(blogCategories)
      .values({ ...categoryData, slug })
      .returning();
    
    return category;
  }

  // Tags
  async getTags(): Promise<BlogTag[]> {
    return db.select().from(blogTags).orderBy(blogTags.name);
  }

  async createTag(tagData: InsertBlogTag): Promise<BlogTag> {
    const slug = this.generateSlug(tagData.name);
    
    const [tag] = await db
      .insert(blogTags)
      .values({ ...tagData, slug })
      .returning();
    
    return tag;
  }

  // Email Subscriptions
  async subscribeEmail(subscriptionData: InsertEmailSubscription): Promise<boolean> {
    try {
      await db.insert(emailSubscriptions).values(subscriptionData);
      return true;
    } catch (error) {
      console.error("Email subscription error:", error);
      return false;
    }
  }

  async unsubscribeEmail(email: string): Promise<boolean> {
    const result = await db
      .update(emailSubscriptions)
      .set({ isActive: false, unsubscribedAt: new Date() })
      .where(eq(emailSubscriptions.email, email));
    
    return result.rowCount > 0;
  }

  // Search
  async searchPosts(query: string): Promise<BlogPost[]> {
    return db
      .select()
      .from(blogPosts)
      .where(
        and(
          eq(blogPosts.status, "published"),
          like(blogPosts.title, `%${query}%`)
        )
      )
      .orderBy(desc(blogPosts.createdAt));
  }

  // Utility methods
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim("-")
      .substring(0, 255);
  }

  private calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  private calculateSeoScore(postData: Partial<InsertBlogPost>): number {
    let score = 0;
    
    // Title optimization
    if (postData.title && postData.title.length >= 30 && postData.title.length <= 60) {
      score += 20;
    }
    
    // Meta description
    if (postData.metaDescription && postData.metaDescription.length >= 120 && postData.metaDescription.length <= 160) {
      score += 20;
    }
    
    // Focus keyword
    if (postData.focusKeyword) {
      score += 15;
      
      // Check if focus keyword appears in title
      if (postData.title && postData.title.toLowerCase().includes(postData.focusKeyword.toLowerCase())) {
        score += 10;
      }
      
      // Check if focus keyword appears in content
      if (postData.content && postData.content.toLowerCase().includes(postData.focusKeyword.toLowerCase())) {
        score += 10;
      }
    }
    
    // Content length
    if (postData.content && postData.content.length >= 300) {
      score += 15;
    }
    
    // Featured image
    if (postData.featuredImage) {
      score += 10;
    }
    
    return Math.min(score, 100);
  }

  private calculateReadabilityScore(content: string): number {
    // Simple readability calculation
    const sentences = content.split(/[.!?]+/).length;
    const words = content.split(/\s+/).length;
    const avgWordsPerSentence = words / sentences;
    
    // Lower score for better readability (shorter sentences)
    let score = 100;
    if (avgWordsPerSentence > 20) {
      score -= 30;
    } else if (avgWordsPerSentence > 15) {
      score -= 15;
    }
    
    return Math.max(score, 0);
  }

  // Advanced SEO features
  async updateSEOMetrics(postId: number, metrics: {
    impressions?: number;
    clicks?: number;
    position?: number;
  }): Promise<void> {
    const updates: any = {};
    
    if (metrics.impressions) {
      updates.searchImpressions = metrics.impressions;
    }
    
    if (metrics.clicks && metrics.impressions) {
      updates.clicks = metrics.clicks;
      updates.ctr = (metrics.clicks / metrics.impressions) * 100;
    }
    
    if (metrics.position) {
      updates.avgPosition = metrics.position;
    }
    
    await db.update(blogPosts).set(updates).where(eq(blogPosts.id, postId));
  }

  // RSS Feed generation
  async generateRSSFeed(): Promise<string> {
    const posts = await this.getPosts("published", 20);
    
    let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>عصفور - تحديثات المنتج</title>
    <description>آخر التحديثات والأخبار من منصة عصفور</description>
    <link>https://osfoor.com</link>
    <language>ar</language>`;
    
    for (const post of posts) {
      rss += `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt || ""}]]></description>
      <link>https://osfoor.com/blog/${post.slug}</link>
      <guid>https://osfoor.com/blog/${post.slug}</guid>
      <pubDate>${post.publishedAt?.toUTCString()}</pubDate>
      <content:encoded><![CDATA[${post.content}]]></content:encoded>
    </item>`;
    }
    
    rss += `
  </channel>
</rss>`;
    
    return rss;
  }

  // Sitemap generation
  async generateSitemap(): Promise<string[]> {
    const posts = await this.getPosts("published");
    return posts.map(post => `/blog/${post.slug}`);
  }
}

export const arabicBlogService = new ArabicBlogService();