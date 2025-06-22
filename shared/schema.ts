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
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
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
  feedId: integer("feed_id").references(() => rssFeeds.id),
  imageUrl: varchar("image_url", { length: 1000 }),
  publishedAt: timestamp("published_at"),
  views: integer("views").default(0),
  isActive: boolean("is_active").default(true),
  // LiveArabia Protocol fields
  language: varchar("language", { length: 5 }).default("ar"),
  isTranslated: boolean("is_translated").default(false),
  originalLanguage: varchar("original_language", { length: 5 }),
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
  feedId: true,
  imageUrl: true,
  publishedAt: true,
  isActive: true,
  language: true,
  isTranslated: true,
  originalLanguage: true,
  translationConfidence: true,
  osfoorAISummary: true,
});

// YouTube Content Management Tables
export const youtubeChannels = pgTable("youtube_channels", {
  id: serial("id").primaryKey(),
  channelId: varchar("channel_id", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  nameAr: varchar("name_ar", { length: 200 }),
  description: text("description"),
  avatar: text("avatar"),
  subscribers: varchar("subscribers", { length: 50 }),
  videoCount: varchar("video_count", { length: 50 }),
  channelUrl: text("channel_url"),
  status: varchar("status", { length: 20 }).default("active"), // active, whitelisted, blacklisted
  priority: integer("priority").default(0),
  isActive: boolean("is_active").default(true),
  adminNotes: text("admin_notes"),
  dateAdded: timestamp("date_added").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const youtubeVideos = pgTable("youtube_videos", {
  id: serial("id").primaryKey(),
  videoId: varchar("video_id", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  titleAr: varchar("title_ar", { length: 500 }),
  description: text("description"),
  thumbnail: text("thumbnail"),
  duration: varchar("duration", { length: 20 }),
  views: varchar("views", { length: 50 }),
  likes: varchar("likes", { length: 50 }),
  publishedAt: timestamp("published_at"),
  channelId: varchar("channel_id", { length: 100 }).notNull(),
  channelName: varchar("channel_name", { length: 200 }),
  videoUrl: text("video_url"),
  embedUrl: text("embed_url"),
  status: varchar("status", { length: 20 }).default("active"), // active, featured, blacklisted
  priority: integer("priority").default(0),
  manualAdd: boolean("manual_add").default(false),
  isActive: boolean("is_active").default(true),
  language: varchar("language", { length: 10 }).default("ar"),
  adminNotes: text("admin_notes"),
  dateAdded: timestamp("date_added").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const youtubeChannelBlacklist = pgTable("youtube_channel_blacklist", {
  id: serial("id").primaryKey(),
  channelId: varchar("channel_id", { length: 100 }).notNull(),
  reason: text("reason"),
  bannedBy: varchar("banned_by", { length: 100 }),
  dateBanned: timestamp("date_banned").defaultNow(),
  isActive: boolean("is_active").default(true),
});

export const youtubeVideoBlacklist = pgTable("youtube_video_blacklist", {
  id: serial("id").primaryKey(),
  videoId: varchar("video_id", { length: 100 }).notNull(),
  reason: text("reason"),
  bannedBy: varchar("banned_by", { length: 100 }),
  dateBanned: timestamp("date_banned").defaultNow(),
  isActive: boolean("is_active").default(true),
});

export const youtubeAdminLogs = pgTable("youtube_admin_logs", {
  id: serial("id").primaryKey(),
  action: varchar("action", { length: 100 }).notNull(),
  targetType: varchar("target_type", { length: 50 }).notNull(), // channel, video
  targetId: varchar("target_id", { length: 100 }).notNull(),
  adminUser: varchar("admin_user", { length: 100 }),
  timestamp: timestamp("timestamp").defaultNow(),
  notes: text("notes"),
  oldData: json("old_data"),
  newData: json("new_data"),
});

// YouTube Zod schemas
export const insertYoutubeChannelSchema = createInsertSchema(youtubeChannels).pick({
  channelId: true,
  name: true,
  nameAr: true,
  description: true,
  avatar: true,
  subscribers: true,
  videoCount: true,
  channelUrl: true,
  status: true,
  priority: true,
  isActive: true,
  adminNotes: true,
});

export const insertYoutubeVideoSchema = createInsertSchema(youtubeVideos).pick({
  videoId: true,
  title: true,
  titleAr: true,
  description: true,
  thumbnail: true,
  duration: true,
  views: true,
  likes: true,
  publishedAt: true,
  channelId: true,
  channelName: true,
  videoUrl: true,
  embedUrl: true,
  status: true,
  priority: true,
  manualAdd: true,
  isActive: true,
  language: true,
  adminNotes: true,
});

// YouTube Type definitions
export type YoutubeChannel = typeof youtubeChannels.$inferSelect;
export type InsertYoutubeChannel = z.infer<typeof insertYoutubeChannelSchema>;
export type YoutubeVideo = typeof youtubeVideos.$inferSelect;
export type InsertYoutubeVideo = z.infer<typeof insertYoutubeVideoSchema>;

// Experiments Schema
export const experiments = pgTable("experiments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  description: text("description").notNull(),
  descriptionAr: text("description_ar").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  categoryAr: varchar("category_ar", { length: 100 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("beta"), // alpha, beta, stable
  icon: varchar("icon", { length: 100 }),
  route: varchar("route", { length: 255 }),
  isActive: boolean("is_active").default(true),
  requiresAuth: boolean("requires_auth").default(true),
  averageRating: numeric("average_rating", { precision: 3, scale: 2 }).default("0"),
  totalRatings: integer("total_ratings").default(0),
  userCount: integer("user_count").default(0),
  features: text("features").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userExperiments = pgTable("user_experiments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  experimentId: integer("experiment_id").notNull().references(() => experiments.id),
  isEnabled: boolean("is_enabled").default(true),
  enabledAt: timestamp("enabled_at").defaultNow(),
  lastUsed: timestamp("last_used"),
});

export const experimentRatings = pgTable("experiment_ratings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  experimentId: integer("experiment_id").notNull().references(() => experiments.id),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const experimentFeedback = pgTable("experiment_feedback", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  experimentId: integer("experiment_id").notNull().references(() => experiments.id),
  feedbackType: varchar("feedback_type", { length: 50 }).notNull(), // bug, suggestion, general
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high
  status: varchar("status", { length: 20 }).default("open"), // open, in-progress, resolved
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Experiment Relations
export const experimentsRelations = relations(experiments, ({ many }) => ({
  userExperiments: many(userExperiments),
  ratings: many(experimentRatings),
  feedback: many(experimentFeedback),
}));

export const userExperimentsRelations = relations(userExperiments, ({ one }) => ({
  user: one(users, {
    fields: [userExperiments.userId],
    references: [users.id],
  }),
  experiment: one(experiments, {
    fields: [userExperiments.experimentId],
    references: [experiments.id],
  }),
}));

export const experimentRatingsRelations = relations(experimentRatings, ({ one }) => ({
  user: one(users, {
    fields: [experimentRatings.userId],
    references: [users.id],
  }),
  experiment: one(experiments, {
    fields: [experimentRatings.experimentId],
    references: [experiments.id],
  }),
}));

export const experimentFeedbackRelations = relations(experimentFeedback, ({ one }) => ({
  user: one(users, {
    fields: [experimentFeedback.userId],
    references: [users.id],
  }),
  experiment: one(experiments, {
    fields: [experimentFeedback.experimentId],
    references: [experiments.id],
  }),
}));

// Experiment Type definitions
export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = typeof experiments.$inferInsert;
export type UserExperiment = typeof userExperiments.$inferSelect;
export type InsertUserExperiment = typeof userExperiments.$inferInsert;
export type ExperimentRating = typeof experimentRatings.$inferSelect;
export type InsertExperimentRating = typeof experimentRatings.$inferInsert;
export type ExperimentFeedback = typeof experimentFeedback.$inferSelect;
export type InsertExperimentFeedback = typeof experimentFeedback.$inferInsert;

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

// Blog tables for Arabic content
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

export const blogTags = pgTable("blog_tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  nameEn: varchar("name_en", { length: 100 }),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  postCount: integer("post_count").default(0),
  color: varchar("color", { length: 7 }).default("#3B82F6"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Additional post tags table
export const blogPostTags = pgTable("blog_post_tags", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  tagId: integer("tag_id").notNull(),
});

// Blog Relations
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
  author: one(users, {
    fields: [blogPosts.authorId],
    references: [users.id],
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

export const insertBlogCategorySchema = createInsertSchema(blogCategories).pick({
  name: true,
  nameEn: true,
  description: true,
  descriptionEn: true,
  parentId: true,
  metaTitle: true,
  metaDescription: true,
  isActive: true,
});

export const insertBlogTagSchema = createInsertSchema(blogTags).pick({
  name: true,
  nameEn: true,
  color: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts);

export const insertBlogPostTagSchema = createInsertSchema(blogPostTags).pick({
  postId: true,
  tagId: true,
});

// Type definitions
export type EmailSubscription = typeof emailSubscriptions.$inferSelect;
export type InsertEmailSubscription = z.infer<typeof insertEmailSubscriptionSchema>;
export type BlogCategory = typeof blogCategories.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type BlogTag = typeof blogTags.$inferSelect;
export type BlogPostTag = typeof blogPostTags.$inferSelect;

export type InsertBlogCategory = z.infer<typeof insertBlogCategorySchema>;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type InsertBlogTag = z.infer<typeof insertBlogTagSchema>;
export type InsertBlogPostTag = z.infer<typeof insertBlogPostTagSchema>;

export type YoutubeChannelBlacklist = typeof youtubeChannelBlacklist.$inferSelect;
export type YoutubeVideoBlacklist = typeof youtubeVideoBlacklist.$inferSelect;
export type YoutubeAdminLog = typeof youtubeAdminLogs.$inferSelect;

// Twitter Content Management Tables
export const twitterProfiles = pgTable("twitter_profiles", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull(),
  handle: varchar("handle", { length: 100 }).notNull().unique(),
  displayName: varchar("display_name", { length: 200 }),
  bio: text("bio"),
  bioAr: text("bio_ar"),
  avatar: text("avatar"),
  headerImage: text("header_image"),
  followersCount: varchar("followers_count", { length: 50 }),
  followingCount: varchar("following_count", { length: 50 }),
  tweetsCount: varchar("tweets_count", { length: 50 }),
  verified: boolean("verified").default(false),
  profileUrl: text("profile_url"),
  location: varchar("location", { length: 200 }),
  website: text("website"),
  joinedDate: varchar("joined_date", { length: 50 }),
  status: varchar("status", { length: 20 }).default("active"), // active, featured, blacklisted
  priority: integer("priority").default(0),
  trendingScore: numeric("trending_score", { precision: 10, scale: 2 }).default("0"),
  engagementRate: numeric("engagement_rate", { precision: 5, scale: 2 }).default("0"),
  arabicContentScore: numeric("arabic_content_score", { precision: 5, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  lastFetched: timestamp("last_fetched"),
  adminNotes: text("admin_notes"),
  dateAdded: timestamp("date_added").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const twitterTweets = pgTable("twitter_tweets", {
  id: serial("id").primaryKey(),
  tweetId: varchar("tweet_id", { length: 100 }).notNull().unique(),
  username: varchar("username", { length: 100 }).notNull(),
  handle: varchar("handle", { length: 100 }).notNull(),
  content: text("content").notNull(),
  contentAr: text("content_ar"),
  hasMedia: boolean("has_media").default(false),
  mediaUrls: text("media_urls").array(),
  mediaType: varchar("media_type", { length: 50 }), // photo, video, gif
  retweetCount: integer("retweet_count").default(0),
  likeCount: integer("like_count").default(0),
  replyCount: integer("reply_count").default(0),
  quoteCount: integer("quote_count").default(0),
  publishedAt: timestamp("published_at"),
  tweetUrl: text("tweet_url"),
  isRetweet: boolean("is_retweet").default(false),
  originalTweetId: varchar("original_tweet_id", { length: 100 }),
  quotedTweetId: varchar("quoted_tweet_id", { length: 100 }),
  inReplyToTweetId: varchar("in_reply_to_tweet_id", { length: 100 }),
  language: varchar("language", { length: 10 }).default("ar"),
  languageConfidence: numeric("language_confidence", { precision: 5, scale: 2 }),
  sentiment: varchar("sentiment", { length: 20 }), // positive, negative, neutral
  trendingScore: numeric("trending_score", { precision: 10, scale: 2 }).default("0"),
  engagementScore: numeric("engagement_score", { precision: 10, scale: 2 }).default("0"),
  arabicRelevance: numeric("arabic_relevance", { precision: 5, scale: 2 }).default("0"),
  status: varchar("status", { length: 20 }).default("active"), // active, featured, blacklisted
  priority: integer("priority").default(0),
  manualAdd: boolean("manual_add").default(false),
  isActive: boolean("is_active").default(true),
  hashtags: text("hashtags").array(),
  mentions: text("mentions").array(),
  adminNotes: text("admin_notes"),
  dateAdded: timestamp("date_added").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const twitterHashtags = pgTable("twitter_hashtags", {
  id: serial("id").primaryKey(),
  hashtag: varchar("hashtag", { length: 200 }).notNull().unique(),
  hashtagAr: varchar("hashtag_ar", { length: 200 }),
  description: text("description"),
  descriptionAr: text("description_ar"),
  tweetCount: integer("tweet_count").default(0),
  trendingScore: numeric("trending_score", { precision: 10, scale: 2 }).default("0"),
  regionTrending: json("region_trending").$type<{
    country: string;
    score: number;
    rank: number;
  }[]>().default([]),
  peakTrendingDate: timestamp("peak_trending_date"),
  category: varchar("category", { length: 100 }),
  categoryAr: varchar("category_ar", { length: 100 }),
  language: varchar("language", { length: 10 }).default("ar"),
  status: varchar("status", { length: 20 }).default("active"), // active, trending, blacklisted
  priority: integer("priority").default(0),
  isActive: boolean("is_active").default(true),
  adminNotes: text("admin_notes"),
  firstSeen: timestamp("first_seen").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const twitterTrendingTopics = pgTable("twitter_trending_topics", {
  id: serial("id").primaryKey(),
  topic: varchar("topic", { length: 300 }).notNull(),
  topicAr: varchar("topic_ar", { length: 300 }),
  tweetVolume: integer("tweet_volume").default(0),
  trendingRank: integer("trending_rank"),
  country: varchar("country", { length: 50 }),
  countryCode: varchar("country_code", { length: 10 }),
  woeid: integer("woeid"), // Where On Earth ID
  trendType: varchar("trend_type", { length: 50 }), // hashtag, keyword, event
  relatedHashtags: text("related_hashtags").array(),
  description: text("description"),
  descriptionAr: text("description_ar"),
  startTime: timestamp("start_time"),
  peakTime: timestamp("peak_time"),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in minutes
  status: varchar("status", { length: 20 }).default("active"),
  isActive: boolean("is_active").default(true),
  adminNotes: text("admin_notes"),
  dateAdded: timestamp("date_added").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const twitterBlacklist = pgTable("twitter_blacklist", {
  id: serial("id").primaryKey(),
  itemType: varchar("item_type", { length: 50 }).notNull(), // profile, tweet, hashtag
  itemId: varchar("item_id", { length: 100 }).notNull(),
  itemValue: text("item_value").notNull(), // username, tweet content, hashtag
  reason: text("reason"),
  bannedBy: varchar("banned_by", { length: 100 }),
  dateBanned: timestamp("date_banned").defaultNow(),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
});

export const twitterAdminLogs = pgTable("twitter_admin_logs", {
  id: serial("id").primaryKey(),
  action: varchar("action", { length: 100 }).notNull(),
  targetType: varchar("target_type", { length: 50 }).notNull(), // profile, tweet, hashtag, topic
  targetId: varchar("target_id", { length: 100 }).notNull(),
  adminUser: varchar("admin_user", { length: 100 }),
  timestamp: timestamp("timestamp").defaultNow(),
  notes: text("notes"),
  oldData: json("old_data"),
  newData: json("new_data"),
});

export const twitterApiMetrics = pgTable("twitter_api_metrics", {
  id: serial("id").primaryKey(),
  endpointType: varchar("endpoint_type", { length: 100 }).notNull(),
  requestCount: integer("request_count").default(0),
  successCount: integer("success_count").default(0),
  errorCount: integer("error_count").default(0),
  rateLimitHits: integer("rate_limit_hits").default(0),
  lastRequest: timestamp("last_request"),
  lastSuccess: timestamp("last_success"),
  lastError: timestamp("last_error"),
  avgResponseTime: numeric("avg_response_time", { precision: 8, scale: 2 }),
  date: timestamp("date").defaultNow(),
});

// Twitter Zod schemas
export const insertTwitterProfileSchema = createInsertSchema(twitterProfiles).pick({
  username: true,
  handle: true,
  displayName: true,
  bio: true,
  bioAr: true,
  avatar: true,
  headerImage: true,
  followersCount: true,
  followingCount: true,
  tweetsCount: true,
  verified: true,
  profileUrl: true,
  location: true,
  website: true,
  joinedDate: true,
  status: true,
  priority: true,
  isActive: true,
  adminNotes: true,
});

export const insertTwitterTweetSchema = createInsertSchema(twitterTweets).pick({
  tweetId: true,
  username: true,
  handle: true,
  content: true,
  contentAr: true,
  hasMedia: true,
  mediaUrls: true,
  mediaType: true,
  retweetCount: true,
  likeCount: true,
  replyCount: true,
  quoteCount: true,
  publishedAt: true,
  tweetUrl: true,
  isRetweet: true,
  originalTweetId: true,
  quotedTweetId: true,
  inReplyToTweetId: true,
  language: true,
  languageConfidence: true,
  sentiment: true,
  status: true,
  priority: true,
  manualAdd: true,
  isActive: true,
  hashtags: true,
  mentions: true,
  adminNotes: true,
});

export const insertTwitterHashtagSchema = createInsertSchema(twitterHashtags).pick({
  hashtag: true,
  hashtagAr: true,
  description: true,
  descriptionAr: true,
  tweetCount: true,
  regionTrending: true,
  peakTrendingDate: true,
  category: true,
  categoryAr: true,
  language: true,
  status: true,
  priority: true,
  isActive: true,
  adminNotes: true,
});

// Twitter Type definitions
export type TwitterProfile = typeof twitterProfiles.$inferSelect;
export type InsertTwitterProfile = z.infer<typeof insertTwitterProfileSchema>;
export type TwitterTweet = typeof twitterTweets.$inferSelect;
export type InsertTwitterTweet = z.infer<typeof insertTwitterTweetSchema>;
export type TwitterHashtag = typeof twitterHashtags.$inferSelect;
export type InsertTwitterHashtag = z.infer<typeof insertTwitterHashtagSchema>;
export type TwitterTrendingTopic = typeof twitterTrendingTopics.$inferSelect;
export type TwitterBlacklist = typeof twitterBlacklist.$inferSelect;
export type TwitterAdminLog = typeof twitterAdminLogs.$inferSelect;
export type TwitterApiMetric = typeof twitterApiMetrics.$inferSelect;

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
