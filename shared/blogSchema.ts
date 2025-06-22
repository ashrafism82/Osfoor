import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Email subscriptions table
export const emailSubscriptions = pgTable("email_subscriptions", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  isActive: boolean("is_active").default(true),
  subscriptionType: varchar("subscription_type", { length: 50 }).default("newsletter"),
  subscribedAt: timestamp("subscribed_at").defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at"),
  confirmationToken: varchar("confirmation_token", { length: 255 }),
  isConfirmed: boolean("is_confirmed").default(false),
  preferences: jsonb("preferences"),
});

// Blog categories table
export const blogCategories = pgTable("blog_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  descriptionEn: text("description_en"),
  parentId: integer("parent_id"),
  postCount: integer("post_count").default(0),
  isActive: boolean("is_active").default(true),
  metaTitle: varchar("meta_title", { length: 255 }),
  metaDescription: varchar("meta_description", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Blog tags table
export const blogTags = pgTable("blog_tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  nameEn: varchar("name_en", { length: 100 }),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  postCount: integer("post_count").default(0),
  color: varchar("color", { length: 7 }).default("#3B82F6"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Blog posts table
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  titleEn: varchar("title_en", { length: 500 }),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  contentEn: text("content_en"),
  excerpt: text("excerpt"),
  excerptEn: text("excerpt_en"),
  featuredImage: varchar("featured_image", { length: 500 }),
  status: varchar("status", { length: 20 }).default("draft"),
  publishedAt: timestamp("published_at"),
  authorId: varchar("author_id"),
  categoryId: integer("category_id"),
  viewCount: integer("view_count").default(0),
  readingTime: integer("reading_time").default(5),
  language: varchar("language", { length: 10 }).default("ar"),
  
  // SEO fields
  metaTitle: varchar("meta_title", { length: 255 }),
  metaDescription: varchar("meta_description", { length: 500 }),
  metaKeywords: varchar("meta_keywords", { length: 500 }),
  canonicalUrl: varchar("canonical_url", { length: 500 }),
  ogTitle: varchar("og_title", { length: 255 }),
  ogDescription: varchar("og_description", { length: 500 }),
  ogImage: varchar("og_image", { length: 500 }),
  twitterTitle: varchar("twitter_title", { length: 255 }),
  twitterDescription: varchar("twitter_description", { length: 500 }),
  twitterImage: varchar("twitter_image", { length: 500 }),
  
  // Advanced SEO
  focusKeyword: varchar("focus_keyword", { length: 100 }),
  seoScore: integer("seo_score").default(0),
  readabilityScore: integer("readability_score").default(0),
  
  // Analytics
  searchImpressions: integer("search_impressions").default(0),
  clicks: integer("clicks").default(0),
  ctr: numeric("ctr", { precision: 5, scale: 4 }).default("0"),
  avgPosition: numeric("avg_position", { precision: 5, scale: 2 }).default("0"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Blog post tags junction table
export const blogPostTags = pgTable("blog_post_tags", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  tagId: integer("tag_id").notNull(),
});

// SEO analytics table
export const seoAnalytics = pgTable("seo_analytics", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  keyword: varchar("keyword", { length: 255 }).notNull(),
  position: integer("position"),
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  ctr: numeric("ctr", { precision: 5, scale: 4 }).default("0"),
  date: timestamp("date").defaultNow(),
});

// Relations
export const blogCategoriesRelations = relations(blogCategories, ({ many, one }) => ({
  posts: many(blogPosts),
  parent: one(blogCategories, {
    fields: [blogCategories.parentId],
    references: [blogCategories.id],
  }),
  children: many(blogCategories),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  category: one(blogCategories, {
    fields: [blogPosts.categoryId],
    references: [blogCategories.id],
  }),
  postTags: many(blogPostTags),
}));

export const blogTagsRelations = relations(blogTags, ({ many }) => ({
  postTags: many(blogPostTags),
}));

export const blogPostTagsRelations = relations(blogPostTags, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTags.postId],
    references: [blogPosts.id],
  }),
  tag: one(blogTags, {
    fields: [blogPostTags.tagId],
    references: [blogTags.id],
  }),
}));

// Schema validators
export const insertEmailSubscriptionSchema = createInsertSchema(emailSubscriptions).pick({
  email: true,
  subscriptionType: true,
  preferences: true,
});

export const insertBlogCategorySchema = createInsertSchema(blogCategories).omit({
  id: true,
  slug: true,
  postCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBlogTagSchema = createInsertSchema(blogTags).omit({
  id: true,
  slug: true,
  postCount: true,
  createdAt: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  slug: true,
  viewCount: true,
  readingTime: true,
  seoScore: true,
  readabilityScore: true,
  searchImpressions: true,
  clicks: true,
  ctr: true,
  avgPosition: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBlogPostTagSchema = createInsertSchema(blogPostTags).omit({
  id: true,
});

// Type definitions
export type EmailSubscription = typeof emailSubscriptions.$inferSelect;
export type InsertEmailSubscription = z.infer<typeof insertEmailSubscriptionSchema>;
export type BlogCategory = typeof blogCategories.$inferSelect;
export type InsertBlogCategory = z.infer<typeof insertBlogCategorySchema>;
export type BlogTag = typeof blogTags.$inferSelect;
export type InsertBlogTag = z.infer<typeof insertBlogTagSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPostTag = typeof blogPostTags.$inferSelect;
export type InsertBlogPostTag = z.infer<typeof insertBlogPostTagSchema>;
export type SeoAnalytic = typeof seoAnalytics.$inferSelect;