import {
  pgTable,
  text,
  varchar,
  timestamp,
  integer,
  serial,
  boolean,
  json,
  numeric,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  isAuthenticated: boolean("is_authenticated").default(false),
  preferences: json("preferences").$type<{
    categories: string[];
    countries: string[];
    language: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subcategories = pgTable("subcategories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  description: text("description"),
  categoryId: integer("category_id").references(() => categories.id).notNull(),
  keywords: json("keywords").$type<string[]>().default([]),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rssFeeds = pgTable("rss_feeds", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  url: varchar("url", { length: 1000 }).notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id),
  subcategoryId: varchar("subcategory_id", { length: 50 }), // Frontend subcategory IDs like 'levant', 'gcc'
  countryId: integer("country_id").references(() => countries.id),
  language: varchar("language", { length: 5 }).default("ar"),
  keywords: json("keywords").$type<string[]>().default([]), // Keywords for filtering articles
  isActive: boolean("is_active").default(true),
  lastUpdated: timestamp("last_updated"),
  updateFrequency: integer("update_frequency").default(30), // minutes
  articlesCount: integer("articles_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const countries = pgTable("countries", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  code: varchar("code", { length: 3 }).notNull().unique(),
  flag: varchar("flag", { length: 10 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pageSettings = pgTable("page_settings", {
  id: serial("id").primaryKey(),
  pageId: varchar("page_id", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  path: varchar("path", { length: 255 }).notNull(),
  categories: json("categories").$type<Array<{
    id: string;
    name: string;
    nameEn: string;
    isActive: boolean;
    order: number;
    articlesCount: number;
    sources: string[];
    subcategories?: string[];
  }>>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const newsItems = pgTable("news_items", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  excerpt: text("excerpt"),
  content: text("content"),
  url: varchar("url", { length: 1000 }).notNull().unique(),
  source: varchar("source", { length: 200 }),
  sourceUrl: varchar("source_url", { length: 1000 }),
  author: varchar("author", { length: 200 }),
  tags: json("tags").$type<string[]>().default([]),
  categoryId: integer("category_id").references(() => categories.id),
  subcategoryId: varchar("subcategory_id", { length: 50 }),
  countryId: integer("country_id").references(() => countries.id),
  imageUrl: varchar("image_url", { length: 1000 }),
  publishedAt: timestamp("published_at"),
  views: integer("views").default(0),
  isActive: boolean("is_active").default(true),
  // LiveArabia Protocol fields
  language: varchar("language", { length: 5 }).default("ar"),
  isTranslated: boolean("is_translated").default(false),
  originalLanguage: varchar("original_language", { length: 5 }),
  originalTitle: varchar("original_title", { length: 500 }),
  translatedTitle: varchar("translated_title", { length: 500 }),
  originalSource: varchar("original_source", { length: 200 }),
  translatedSource: varchar("translated_source", { length: 200 }),
  translationConfidence: numeric("translation_confidence", { precision: 5, scale: 2 }),
  osfoorAISummary: text("osfoor_ai_summary"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 300 }).notNull(),
  message: text("message").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).default("unread"), // unread, read, replied
  isResolved: boolean("is_resolved").default(false),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertCategorySchema = createInsertSchema(categories).pick({
  name: true,
  nameAr: true,
  description: true,
  icon: true,
});

export const insertCountrySchema = createInsertSchema(countries).pick({
  name: true,
  nameAr: true,
  code: true,
  flag: true,
});

export const insertSubcategorySchema = createInsertSchema(subcategories).pick({
  name: true,
  nameAr: true,
  description: true,
  categoryId: true,
  keywords: true,
  isActive: true,
  sortOrder: true,
});

export const insertRssFeedSchema = createInsertSchema(rssFeeds).pick({
  name: true,
  url: true,
  categoryId: true,
  subcategoryId: true,
  countryId: true,
  language: true,
  isActive: true,
  updateFrequency: true,
});

export const insertNewsItemSchema = createInsertSchema(newsItems).pick({
  title: true,
  excerpt: true,
  content: true,
  url: true,
  source: true,
  sourceUrl: true,
  author: true,
  tags: true,
  categoryId: true,
  subcategoryId: true,
  countryId: true,
  imageUrl: true,
  publishedAt: true,
  isActive: true,
  // LiveArabia Protocol fields
  language: true,
  isTranslated: true,
  originalLanguage: true,
  originalTitle: true,
  translatedTitle: true,
  originalSource: true,
  translatedSource: true,
  translationConfidence: true,
  osfoorAISummary: true,
});

export const insertPageSettingsSchema = createInsertSchema(pageSettings).pick({
  pageId: true,
  name: true,
  path: true,
  categories: true,
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).pick({
  name: true,
  email: true,
  subject: true,
  message: true,
  category: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Subcategory = typeof subcategories.$inferSelect;
export type RssFeed = typeof rssFeeds.$inferSelect;
export type Country = typeof countries.$inferSelect;
export type NewsItem = typeof newsItems.$inferSelect;
export type PageSettings = typeof pageSettings.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type InsertSubcategory = z.infer<typeof insertSubcategorySchema>;
export type InsertRssFeed = z.infer<typeof insertRssFeedSchema>;
export type InsertCountry = z.infer<typeof insertCountrySchema>;
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;
export type InsertPageSettings = z.infer<typeof insertPageSettingsSchema>;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
