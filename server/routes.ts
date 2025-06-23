import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { feedAggregator } from "./feedAggregator";
import { youtubeService } from "./youtubeService";
import { twitterService } from "./twitterService";
import { 
  insertPageSettingsSchema, 
  insertContactMessageSchema,
  insertUserSchema, 
  insertCategorySchema, 
  insertSubcategorySchema,
  insertRssFeedSchema,
  insertCountrySchema, 
  insertNewsItemSchema,
  insertYoutubeChannelSchema,
  insertYoutubeVideoSchema,
  insertTwitterProfileSchema,
  insertTwitterTweetSchema,
  insertTwitterHashtagSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/users/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const user = await storage.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const category = await storage.getCategoryById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  });

  app.get("/api/categories/name/:name", async (req, res) => {
    const name = decodeURIComponent(req.params.name);
    const category = await storage.getCategoryByName(name);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  });

  // Country routes
  app.get("/api/countries", async (req, res) => {
    try {
      const countries = await storage.getCountries();
      res.json(countries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/countries/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const country = await storage.getCountryById(id);
    if (!country) {
      return res.status(404).json({ message: "Country not found" });
    }
    res.json(country);
  });

  // News routes
  app.get("/api/news", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const news = await storage.getNewsItems(limit, offset);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Debug endpoint to check subcategory data
  app.get("/api/news/debug", async (req, res) => {
    try {
      const raNews = await storage.getNewsItems(10, 0);
      const filtered = raNews.filter(item => item.source === 'Ra');
      res.json({
        total: raNews.length,
        raArticles: filtered.length,
        sample: filtered.slice(0, 3).map(item => ({
          id: item.id,
          title: item.title?.substring(0, 50),
          source: item.source,
          categoryId: item.categoryId,
          subcategoryId: item.subcategoryId
        }))
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/category/:categoryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const news = await storage.getNewsItemsByCategory(categoryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // NewsBeat Protocol: Category rollup - latest 5 from all subcategories
  app.get("/api/news/category/:categoryId/rollup", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const news = await storage.getCategoryRollupNews(categoryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // NewsBeat Protocol: Category news filtered by country
  app.get("/api/news/category/:categoryId/country/:countryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const countryId = req.params.countryId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const news = await storage.getCategoryCountryNews(categoryId, countryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // NewsBeat Protocol: Subcategory latest 5 news
  app.get("/api/news/subcategory/:subcategoryId", async (req, res) => {
    try {
      const subcategoryId = req.params.subcategoryId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const news = await storage.getNewsItemsBySubcategory(subcategoryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/country/:countryId", async (req, res) => {
    try {
      const countryId = parseInt(req.params.countryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const news = await storage.getNewsItemsByCountry(countryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // LiveArabia Protocol: Manual translation trigger
  app.post("/api/livearabia/translate", async (req, res) => {
    try {
      const { liveArabiaService } = await import('./liveArabiaService');
      const stats = await liveArabiaService.getTranslationStats();
      res.json({ message: "Translation service running", stats });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      const news = await storage.searchNewsItems(query, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const newsItem = await storage.getNewsItemById(id);
    if (!newsItem) {
      return res.status(404).json({ message: "News item not found" });
    }
    res.json(newsItem);
  });

  // Subcategory routes
  app.get("/api/subcategories", async (req, res) => {
    try {
      const subcategories = await storage.getSubcategories();
      res.json(subcategories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/subcategories/category/:categoryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const subcategories = await storage.getSubcategoriesByCategory(categoryId);
      res.json(subcategories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/subcategories", async (req, res) => {
    try {
      const subcategoryData = insertSubcategorySchema.parse(req.body);
      const subcategory = await storage.createSubcategory(subcategoryData);
      res.status(201).json(subcategory);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // RSS Feed management routes
  app.get("/api/rss-feeds", async (req, res) => {
    try {
      const feeds = await storage.getRssFeeds();
      res.json(feeds);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/rss-feeds/category/:categoryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const feeds = await storage.getRssFeedsByCategory(categoryId);
      res.json(feeds);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const feed = await storage.getRssFeedById(id);
      if (!feed) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      res.json(feed);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/rss-feeds", async (req, res) => {
    try {
      const feedData = insertRssFeedSchema.parse(req.body);
      const feed = await storage.createRssFeed(feedData);
      res.status(201).json(feed);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertRssFeedSchema.partial().parse(req.body);
      const feed = await storage.updateRssFeed(id, updates);
      res.json(feed);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin News Management Center - Single Source of Truth
  app.get("/api/admin/categories-with-subcategories", async (req, res) => {
    try {
      const categoriesWithSubs = await storage.getCategoriesWithSubcategories();
      res.json(categoriesWithSubs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/subcategories", async (req, res) => {
    try {
      const subcategoryData = insertSubcategorySchema.parse(req.body);
      const subcategory = await storage.createSubcategory(subcategoryData);
      res.status(201).json(subcategory);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/admin/subcategories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertSubcategorySchema.partial().parse(req.body);
      const subcategory = await storage.updateSubcategory(id, updates);
      if (!subcategory) {
        return res.status(404).json({ message: "Subcategory not found" });
      }
      res.json(subcategory);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/admin/subcategories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteSubcategory(id);
      if (!success) {
        return res.status(404).json({ message: "Subcategory not found" });
      }
      res.json({ message: "Subcategory deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/admin/subcategories/reorder", async (req, res) => {
    try {
      const { updates } = req.body;
      await storage.reorderSubcategories(updates);
      res.json({ message: "Subcategories reordered successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/admin/rss-feeds", async (req, res) => {
    try {
      const feedData = insertRssFeedSchema.parse(req.body);
      const feed = await storage.createRssFeed(feedData);
      res.status(201).json(feed);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/admin/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertRssFeedSchema.partial().parse(req.body);
      const feed = await storage.updateRssFeed(id, updates);
      if (!feed) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      res.json(feed);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/admin/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteRssFeed(id);
      if (!success) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      res.json({ message: "RSS feed deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Weighted Round-Robin News Endpoint
  app.get("/api/news/subcategory/:id/weighted", async (req, res) => {
    try {
      const subcategoryId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 5;
      const news = await storage.getNewsItemsWithWeightedRoundRobin(subcategoryId, limit);
      res.json(news);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertRssFeedSchema.partial().parse(req.body);
      const feed = await storage.updateRssFeed(id, updates);
      res.json(feed);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteRssFeed(id);
      res.json({ message: "RSS feed deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Feed aggregator control routes
  app.post("/api/feeds/update", async (req, res) => {
    try {
      await feedAggregator.updateAllFeeds();
      res.json({ message: "Feed update initiated successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/feeds/stats", async (req, res) => {
    try {
      const stats = feedAggregator.getFeedStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Page settings endpoints
  app.get("/api/page-settings", async (req, res) => {
    try {
      const pageSettings = await storage.getAllPageSettings();
      res.json(pageSettings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/page-settings/:pageId", async (req, res) => {
    try {
      const pageId = req.params.pageId;
      const pageSettings = await storage.getPageSettings(pageId);
      if (!pageSettings) {
        return res.status(404).json({ message: "Page settings not found" });
      }
      res.json(pageSettings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/page-settings", async (req, res) => {
    try {
      const validation = insertPageSettingsSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validation.error.issues 
        });
      }
      
      const pageSettings = await storage.savePageSettings(validation.data);
      res.status(201).json(pageSettings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/page-settings/:pageId", async (req, res) => {
    try {
      const pageId = req.params.pageId;
      const validation = insertPageSettingsSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validation.error.issues 
        });
      }
      
      const pageSettings = await storage.updatePageSettings(pageId, validation.data);
      res.json(pageSettings);
    } catch (error: any) {
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Feed management routes
  app.get("/api/feeds", async (req, res) => {
    try {
      const feeds = feedAggregator.getFeeds();
      res.json(feeds);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/feeds/stats", async (req, res) => {
    try {
      const stats = feedAggregator.getFeedStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/feeds/update", async (req, res) => {
    try {
      await feedAggregator.updateAllFeeds();
      res.json({ message: "Feed update initiated successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/feeds/:feedId/status", async (req, res) => {
    try {
      const { feedId } = req.params;
      const { isActive } = req.body;
      await feedAggregator.updateFeedStatus(feedId, isActive);
      res.json({ message: "Feed status updated successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Contact message routes
  app.get("/api/contact-messages", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const messages = await storage.getContactMessages(limit, offset);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/contact-messages/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const message = await storage.getContactMessageById(id);
      if (!message) {
        return res.status(404).json({ message: "Contact message not found" });
      }
      res.json(message);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/contact-messages", async (req, res) => {
    try {
      const validation = insertContactMessageSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validation.error.issues 
        });
      }
      
      const contactMessage = await storage.createContactMessage(validation.data);
      res.status(201).json(contactMessage);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/contact-messages/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, adminNotes } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const message = await storage.updateContactMessageStatus(id, status, adminNotes);
      res.json(message);
    } catch (error: any) {
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/contact-messages/:id/resolved", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isResolved } = req.body;
      
      if (typeof isResolved !== "boolean") {
        return res.status(400).json({ message: "isResolved must be a boolean" });
      }
      
      const message = await storage.markContactMessageAsResolved(id, isResolved);
      res.json(message);
    } catch (error: any) {
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // YouTube API routes
  app.get("/api/youtube/trending-videos", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 12;
      const videos = await youtubeService.getTrendingVideos(limit);
      res.json(videos);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/youtube/clear-cache", async (req, res) => {
    try {
      youtubeService.clearCache();
      res.json({ message: "YouTube cache cleared successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/youtube/trending-channels", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 6;
      const channels = await youtubeService.getTrendingChannels(limit);
      res.json(channels);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // YouTube Admin Management routes
  app.post("/api/youtube/channels", async (req, res) => {
    try {
      const channelData = insertYoutubeChannelSchema.parse(req.body);
      const adminUser = req.body.adminUser || 'admin';
      await youtubeService.addChannelToWhitelist(channelData, adminUser);
      res.status(201).json({ message: "Channel added successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/youtube/videos", async (req, res) => {
    try {
      const videoData = insertYoutubeVideoSchema.parse(req.body);
      const adminUser = req.body.adminUser || 'admin';
      await youtubeService.addVideoToFeatured(videoData, adminUser);
      res.status(201).json({ message: "Video added successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/youtube/channels/:channelId/blacklist", async (req, res) => {
    try {
      const { channelId } = req.params;
      const { reason, adminUser = 'admin' } = req.body;
      await youtubeService.blacklistChannel(channelId, reason, adminUser);
      res.json({ message: "Channel blacklisted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/youtube/videos/:videoId/blacklist", async (req, res) => {
    try {
      const { videoId } = req.params;
      const { reason, adminUser = 'admin' } = req.body;
      await youtubeService.blacklistVideo(videoId, reason, adminUser);
      res.json({ message: "Video blacklisted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Blog API Routes
  const { blogService } = await import('./blogService');

  // Get all blog posts
  app.get('/api/blog/posts', async (req, res) => {
    try {
      const { status, limit } = req.query;
      const posts = await blogService.getPosts(
        status as string, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json(posts);
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      res.status(500).json({ message: 'Failed to fetch blog posts' });
    }
  });

  // Get single blog post by slug
  app.get('/api/blog/posts/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const post = await blogService.getPostBySlug(slug);
      
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      // Increment view count
      await blogService.incrementViews(post.id);
      
      res.json(post);
    } catch (error) {
      console.error('Error fetching blog post:', error);
      res.status(500).json({ message: 'Failed to fetch blog post' });
    }
  });

  // Create new blog post (admin only)
  app.post('/api/blog/posts', async (req, res) => {
    try {
      const postData = req.body;
      const newPost = await blogService.createPost(postData);
      res.status(201).json(newPost);
    } catch (error) {
      console.error('Error creating blog post:', error);
      res.status(500).json({ message: 'Failed to create blog post' });
    }
  });

  // Update blog post (admin only)
  app.put('/api/blog/posts/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updatedPost = await blogService.updatePost(parseInt(id), updates);
      
      if (!updatedPost) {
        return res.status(404).json({ message: 'Post not found' });
      }
      
      res.json(updatedPost);
    } catch (error) {
      console.error('Error updating blog post:', error);
      res.status(500).json({ message: 'Failed to update blog post' });
    }
  });

  // Delete blog post (admin only)
  app.delete('/api/blog/posts/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await blogService.deletePost(parseInt(id));
      
      if (!deleted) {
        return res.status(404).json({ message: 'Post not found' });
      }
      
      res.json({ message: 'Post deleted successfully' });
    } catch (error) {
      console.error('Error deleting blog post:', error);
      res.status(500).json({ message: 'Failed to delete blog post' });
    }
  });

  // Get blog categories
  app.get('/api/blog/categories', async (req, res) => {
    try {
      const categories = await blogService.getCategories();
      res.json(categories);
    } catch (error) {
      console.error('Error fetching blog categories:', error);
      res.status(500).json({ message: 'Failed to fetch blog categories' });
    }
  });

  // Create blog category (admin only)
  app.post('/api/blog/categories', async (req, res) => {
    try {
      const categoryData = req.body;
      const newCategory = await blogService.createCategory(categoryData);
      res.status(201).json(newCategory);
    } catch (error) {
      console.error('Error creating blog category:', error);
      res.status(500).json({ message: 'Failed to create blog category' });
    }
  });

  // Get blog tags
  app.get('/api/blog/tags', async (req, res) => {
    try {
      const tags = await blogService.getTags();
      res.json(tags);
    } catch (error) {
      console.error('Error fetching blog tags:', error);
      res.status(500).json({ message: 'Failed to fetch blog tags' });
    }
  });

  // RSS Feed
  app.get('/blog/rss.xml', async (req, res) => {
    try {
      const rssFeed = await blogService.generateRSSFeed();
      res.set('Content-Type', 'application/rss+xml');
      res.send(rssFeed);
    } catch (error) {
      console.error('Error generating RSS feed:', error);
      res.status(500).json({ message: 'Failed to generate RSS feed' });
    }
  });

  // Blog API Routes (Arabic Primary)
  app.get("/api/blog/posts", async (req, res) => {
    try {
      // Mock data for Arabic blog posts with advanced SEO features
      const posts = [
        {
          id: 1,
          title: "إطلاق ميزات جديدة في منصة عصفور",
          titleEn: "New Features Launch in Osfoor Platform",
          slug: "new-features-launch-osfoor",
          excerpt: "نحن متحمسون لتقديم مجموعة من الميزات الجديدة التي ستحسن من تجربة المستخدمين في تتبع الأخبار العربية",
          excerptEn: "We're excited to introduce new features that will enhance user experience in tracking Arabic news",
          featuredImage: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=400&fit=crop",
          publishedAt: new Date().toISOString(),
          viewCount: 245,
          readingTime: 3,
          seoScore: 92,
          category: {
            name: "تحديثات المنتج",
            nameEn: "Product Updates",
            slug: "product-updates"
          },
          tags: ["منصة", "ميزات جديدة", "أخبار"],
          author: {
            name: "فريق عصفور",
            avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
          }
        },
        {
          id: 2,
          title: "تحسينات في خوارزمية تجميع الأخبار",
          titleEn: "News Aggregation Algorithm Improvements",
          slug: "news-algorithm-improvements",
          excerpt: "تم تطوير خوارزميات أكثر ذكاءً لتجميع وتصنيف الأخبار من مصادر متعددة عبر الوطن العربي",
          excerptEn: "Developed smarter algorithms for aggregating and categorizing news from multiple sources across the Arab world",
          featuredImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop",
          publishedAt: new Date(Date.now() - 86400000).toISOString(),
          viewCount: 189,
          readingTime: 5,
          seoScore: 88,
          category: {
            name: "تقنية",
            nameEn: "Technology",
            slug: "technology"
          },
          tags: ["خوارزمية", "ذكاء اصطناعي", "تحسينات"],
          author: {
            name: "فريق التطوير",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face"
          }
        },
        {
          id: 3,
          title: "دعم مصادر إخبارية جديدة من دول الخليج",
          titleEn: "New Gulf News Sources Support",
          slug: "gulf-news-sources-support",
          excerpt: "إضافة دعم لأكثر من 50 مصدر إخباري جديد من دول مجلس التعاون الخليجي لتوسيع تغطيتنا الإخبارية",
          excerptEn: "Added support for over 50 new news sources from GCC countries to expand our news coverage",
          featuredImage: "https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=400&fit=crop",
          publishedAt: new Date(Date.now() - 172800000).toISOString(),
          viewCount: 156,
          readingTime: 4,
          seoScore: 85,
          category: {
            name: "إعلان",
            nameEn: "Announcement",
            slug: "announcement"
          },
          tags: ["مصادر", "الخليج", "توسع"],
          author: {
            name: "مدير المحتوى",
            avatar: "https://images.unsplash.com/photo-1494790108755-2616b9a7ddb4?w=40&h=40&fit=crop&crop=face"
          }
        }
      ];
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.get("/api/blog/categories", async (req, res) => {
    try {
      const categories = [
        {
          id: 1,
          name: "تحديثات المنتج",
          nameEn: "Product Updates",
          slug: "product-updates",
          postCount: 12
        },
        {
          id: 2,
          name: "تقنية",
          nameEn: "Technology",
          slug: "technology",
          postCount: 8
        },
        {
          id: 3,
          name: "إعلان",
          nameEn: "Announcement",
          slug: "announcement",
          postCount: 5
        }
      ];
      res.json(categories);
    } catch (error) {
      console.error("Error fetching blog categories:", error);
      res.status(500).json({ message: "Failed to fetch blog categories" });
    }
  });

  app.post("/api/blog/subscribe", async (req, res) => {
    try {
      const { email, subscriptionType, preferences } = req.body;
      
      if (!email || !email.includes('@')) {
        return res.status(400).json({ success: false, message: "عنوان بريد إلكتروني صحيح مطلوب" });
      }
      
      // Simulate successful subscription
      res.json({ success: true, message: "تم الاشتراك بنجاح! سنرسل لك آخر التحديثات." });
    } catch (error) {
      console.error("Error subscribing email:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/blog/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      // Mock search results
      const posts = [
        {
          id: 1,
          title: "نتائج البحث عن: " + query,
          slug: "search-results",
          excerpt: "هذه نتائج البحث للكلمة المطلوبة",
          publishedAt: new Date().toISOString(),
          viewCount: 42,
          readingTime: 2,
          seoScore: 75
        }
      ];
      
      res.json(posts);
    } catch (error) {
      console.error("Error searching posts:", error);
      res.status(500).json({ message: "Failed to search posts" });
    }
  });

  app.get("/api/blog/rss", async (req, res) => {
    try {
      const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>عصفور - مدونة التحديثات</title>
    <description>آخر التحديثات والأخبار من منصة عصفور</description>
    <link>https://osfoor.com/arabic-blog</link>
    <language>ar</language>
    <item>
      <title><![CDATA[إطلاق ميزات جديدة في منصة عصفور]]></title>
      <description><![CDATA[نحن متحمسون لتقديم مجموعة من الميزات الجديدة]]></description>
      <link>https://osfoor.com/arabic-blog/new-features-launch</link>
      <guid>https://osfoor.com/arabic-blog/new-features-launch</guid>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>
  </channel>
</rss>`;
      
      res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
      res.send(rss);
    } catch (error) {
      console.error("Error generating RSS feed:", error);
      res.status(500).json({ message: "Failed to generate RSS feed" });
    }
  });

  // Experiments API Routes
  app.get("/api/experiments", async (req, res) => {
    try {
      const { category, status } = req.query;
      
      const experiments = [
        {
          id: 1,
          name: "Smart News Summarizer",
          nameAr: "ملخص الأخبار الذكي",
          description: "AI-powered article summaries that capture key points in under 100 words",
          descriptionAr: "ملخصات المقالات المدعومة بالذكاء الاصطناعي التي تلتقط النقاط الرئيسية في أقل من 100 كلمة",
          category: "AI Tools",
          categoryAr: "أدوات الذكاء الاصطناعي",
          status: "beta",
          icon: "🤖",
          route: "/experiments/smart-summarizer",
          isActive: true,
          requiresAuth: true,
          averageRating: "4.2",
          totalRatings: 157,
          userCount: 892,
          features: ["Real-time processing", "Multi-language support", "Custom length"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Bias Detection Tool",
          nameAr: "أداة كشف التحيز",
          description: "Advanced AI system that identifies potential bias and subjective language in news articles",
          descriptionAr: "نظام ذكي متقدم يحدد التحيز المحتمل واللغة الذاتية في المقالات الإخبارية",
          category: "AI Tools",
          categoryAr: "أدوات الذكاء الاصطناعي",
          status: "alpha",
          icon: "⚖️",
          route: "/experiments/bias-detector",
          isActive: true,
          requiresAuth: true,
          averageRating: "3.8",
          totalRatings: 89,
          userCount: 324,
          features: ["Political bias detection", "Source credibility", "Sentiment analysis"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 3,
          name: "Immersive Reader Mode",
          nameAr: "وضع القراءة الغامر",
          description: "Distraction-free reading experience with customizable fonts, spacing, and themes",
          descriptionAr: "تجربة قراءة خالية من المشتتات مع خطوط وتباعد وموضوعات قابلة للتخصيص",
          category: "Reading Experience",
          categoryAr: "تجربة القراءة",
          status: "beta",
          icon: "📖",
          route: "/experiments/immersive-reader",
          isActive: true,
          requiresAuth: false,
          averageRating: "4.6",
          totalRatings: 234,
          userCount: 1247,
          features: ["Dark mode", "Font selection", "Reading speed tracking"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 4,
          name: "News Trend Analyzer",
          nameAr: "محلل اتجاهات الأخبار",
          description: "Interactive charts and graphs showing real-time story popularity and trending topics",
          descriptionAr: "مخططات ورسوم بيانية تفاعلية تظهر شعبية القصص في الوقت الفعلي والمواضيع الرائجة",
          category: "Data Visualization",
          categoryAr: "تصور البيانات",
          status: "beta",
          icon: "📊",
          route: "/experiments/trend-analyzer",
          isActive: true,
          requiresAuth: true,
          averageRating: "4.1",
          totalRatings: 112,
          userCount: 567,
          features: ["Real-time updates", "Customizable timeframes", "Export data"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 5,
          name: "Voice Article Reader",
          nameAr: "قارئ المقالات الصوتي",
          description: "High-quality text-to-speech with multiple Arabic and English voices",
          descriptionAr: "تحويل النص إلى كلام عالي الجودة مع أصوات متعددة باللغتين العربية والإنجليزية",
          category: "Reading Experience",
          categoryAr: "تجربة القراءة",
          status: "alpha",
          icon: "🔊",
          route: "/experiments/voice-reader",
          isActive: true,
          requiresAuth: true,
          averageRating: "3.9",
          totalRatings: 76,
          userCount: 298,
          features: ["Multiple voices", "Speed control", "Offline support"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 6,
          name: "Smart News Feed",
          nameAr: "تغذية الأخبار الذكية",
          description: "Machine learning-powered personalized content curation based on reading habits",
          descriptionAr: "تنسيق المحتوى المخصص المدعوم بالتعلم الآلي بناءً على عادات القراءة",
          category: "Personalization",
          categoryAr: "التخصيص",
          status: "beta",
          icon: "🎯",
          route: "/experiments/smart-feed",
          isActive: true,
          requiresAuth: true,
          averageRating: "4.4",
          totalRatings: 189,
          userCount: 743,
          features: ["Learning algorithm", "Topic preferences", "Reading time optimization"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 7,
          name: "Fact-Check Assistant",
          nameAr: "مساعد التحقق من الحقائق",
          description: "Real-time fact verification using multiple trusted sources and databases",
          descriptionAr: "التحقق من الحقائق في الوقت الفعلي باستخدام مصادر وقواعد بيانات موثوقة متعددة",
          category: "AI Tools",
          categoryAr: "أدوات الذكاء الاصطناعي",
          status: "alpha",
          icon: "✅",
          route: "/experiments/fact-checker",
          isActive: true,
          requiresAuth: true,
          averageRating: "4.0",
          totalRatings: 145,
          userCount: 421,
          features: ["Source verification", "Claim tracking", "Credibility scores"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 8,
          name: "Geographic News Mapper",
          nameAr: "خريطة الأخبار الجغرافية",
          description: "Interactive world map showing news distribution and regional story clusters",
          descriptionAr: "خريطة العالم التفاعلية التي تظهر توزيع الأخبار ومجموعات القصص الإقليمية",
          category: "Data Visualization",
          categoryAr: "تصور البيانات",
          status: "beta",
          icon: "🗺️",
          route: "/experiments/news-mapper",
          isActive: true,
          requiresAuth: false,
          averageRating: "4.3",
          totalRatings: 201,
          userCount: 892,
          features: ["Global coverage", "Real-time updates", "Story clustering"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];

      let filteredExperiments = experiments;

      if (category) {
        filteredExperiments = filteredExperiments.filter(exp => 
          exp.category.toLowerCase() === category.toLowerCase() ||
          exp.categoryAr === category
        );
      }

      if (status) {
        filteredExperiments = filteredExperiments.filter(exp => exp.status === status);
      }

      res.json(filteredExperiments);
    } catch (error) {
      console.error("Error fetching experiments:", error);
      res.status(500).json({ message: "Failed to fetch experiments" });
    }
  });

  app.get("/api/experiments/categories", async (req, res) => {
    try {
      const categories = [
        { id: "ai-tools", name: "AI Tools", nameAr: "أدوات الذكاء الاصطناعي", count: 3 },
        { id: "reading-experience", name: "Reading Experience", nameAr: "تجربة القراءة", count: 2 },
        { id: "data-visualization", name: "Data Visualization", nameAr: "تصور البيانات", count: 2 },
        { id: "personalization", name: "Personalization", nameAr: "التخصيص", count: 1 },
        { id: "collaboration", name: "Collaboration", nameAr: "التعاون", count: 0 }
      ];
      
      res.json(categories);
    } catch (error) {
      console.error("Error fetching experiment categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/experiments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const experiment = {
        id: parseInt(id),
        name: "Smart News Summarizer",
        nameAr: "ملخص الأخبار الذكي",
        description: "AI-powered article summaries that capture key points in under 100 words with advanced natural language processing",
        descriptionAr: "ملخصات المقالات المدعومة بالذكاء الاصطناعي التي تلتقط النقاط الرئيسية في أقل من 100 كلمة مع معالجة اللغة الطبيعية المتقدمة",
        category: "AI Tools",
        categoryAr: "أدوات الذكاء الاصطناعي",
        status: "beta",
        icon: "🤖",
        route: "/experiments/smart-summarizer",
        isActive: true,
        requiresAuth: true,
        averageRating: "4.2",
        totalRatings: 157,
        userCount: 892,
        features: ["Real-time processing", "Multi-language support", "Custom length", "Key phrase extraction"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(experiment);
    } catch (error) {
      console.error("Error fetching experiment:", error);
      res.status(500).json({ message: "Failed to fetch experiment" });
    }
  });

  app.post("/api/experiments/:id/rating", async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;
      
      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be between 1 and 5" });
      }

      // Mock response for rating submission
      const response = {
        id: Date.now(),
        experimentId: parseInt(id),
        rating,
        comment: comment || "",
        createdAt: new Date().toISOString(),
        message: "Rating submitted successfully"
      };

      res.json(response);
    } catch (error) {
      console.error("Error submitting rating:", error);
      res.status(500).json({ message: "Failed to submit rating" });
    }
  });

  app.post("/api/experiments/:id/feedback", async (req, res) => {
    try {
      const { id } = req.params;
      const { feedbackType, title, description, priority } = req.body;
      
      if (!feedbackType || !title || !description) {
        return res.status(400).json({ message: "Missing required feedback fields" });
      }

      const response = {
        id: Date.now(),
        experimentId: parseInt(id),
        feedbackType,
        title,
        description,
        priority: priority || "medium",
        status: "open",
        createdAt: new Date().toISOString(),
        message: "Feedback submitted successfully"
      };

      res.json(response);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      res.status(500).json({ message: "Failed to submit feedback" });
    }
  });

  // YouTube trending content API for homepage
  app.get("/api/youtube/trending", async (req, res) => {
    try {
      const trendingVideos = [
        {
          id: "dQw4w9WgXcQ",
          title: "أفضل 10 نصائح للنجاح في الحياة",
          channelTitle: "قناة النجاح العربية",
          thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg",
          duration: "12:34",
          viewCount: "2.5M",
          publishedAt: "2024-06-20T10:30:00Z"
        },
        {
          id: "9bZkp7q19f0",
          title: "رحلة عبر التاريخ الإسلامي",
          channelTitle: "التاريخ العربي",
          thumbnail: "https://img.youtube.com/vi/9bZkp7q19f0/mqdefault.jpg",
          duration: "25:45",
          viewCount: "1.8M",
          publishedAt: "2024-06-19T14:20:00Z"
        },
        {
          id: "JGwWNGJdvx8",
          title: "طبخات عربية سهلة وسريعة",
          channelTitle: "مطبخ الشرق",
          thumbnail: "https://img.youtube.com/vi/JGwWNGJdvx8/mqdefault.jpg",
          duration: "8:22",
          viewCount: "3.2M",
          publishedAt: "2024-06-18T16:45:00Z"
        }
      ];

      res.json(trendingVideos);
    } catch (error) {
      console.error("Error fetching YouTube trending:", error);
      res.status(500).json({ message: "Failed to fetch YouTube trending content" });
    }
  });

  // Twitter API Routes
  
  // Get Twitter profiles
  app.get("/api/twitter/profiles", async (req, res) => {
    try {
      const { limit = 50, offset = 0, featured } = req.query;
      
      let profiles;
      if (featured === 'true') {
        profiles = await twitterService.getFeaturedProfiles(Number(limit));
      } else {
        profiles = await twitterService.getProfiles(Number(limit), Number(offset));
      }
      
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching Twitter profiles:", error);
      res.status(500).json({ message: "Failed to fetch Twitter profiles" });
    }
  });

  // Get Twitter tweets
  app.get("/api/twitter/tweets", async (req, res) => {
    try {
      const { limit = 50, offset = 0, trending, handle } = req.query;
      
      let tweets;
      if (trending === 'true') {
        tweets = await twitterService.getTrendingTweets(Number(limit));
      } else if (handle) {
        tweets = await twitterService.getTweetsByProfile(String(handle), Number(limit));
      } else {
        tweets = await twitterService.getTweets(Number(limit), Number(offset));
      }
      
      res.json(tweets);
    } catch (error) {
      console.error("Error fetching Twitter tweets:", error);
      res.status(500).json({ message: "Failed to fetch Twitter tweets" });
    }
  });

  // Get Twitter hashtags
  app.get("/api/twitter/hashtags", async (req, res) => {
    try {
      const { limit = 50, offset = 0, trending } = req.query;
      
      let hashtags;
      if (trending === 'true') {
        hashtags = await twitterService.getTrendingHashtags(Number(limit));
      } else {
        hashtags = await twitterService.getHashtags(Number(limit), Number(offset));
      }
      
      res.json(hashtags);
    } catch (error) {
      console.error("Error fetching Twitter hashtags:", error);
      res.status(500).json({ message: "Failed to fetch Twitter hashtags" });
    }
  });

  // Removed trending topics route - not in original requirements

  // Search Twitter content
  app.get("/api/twitter/search", async (req, res) => {
    try {
      const { q, type = 'tweets', limit = 20 } = req.query;
      
      if (!q) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      let results;
      if (type === 'profiles') {
        results = await twitterService.searchProfiles(String(q), Number(limit));
      } else {
        results = await twitterService.searchTweets(String(q), Number(limit));
      }
      
      res.json(results);
    } catch (error) {
      console.error("Error searching Twitter content:", error);
      res.status(500).json({ message: "Failed to search Twitter content" });
    }
  });

  // Get Twitter analytics/stats
  app.get("/api/twitter/stats", async (req, res) => {
    try {
      const [profileStats, tweetStats, hashtagStats] = await Promise.all([
        twitterService.getProfileStats(),
        twitterService.getTweetStats(),
        twitterService.getHashtagStats()
      ]);
      
      res.json({
        profiles: profileStats,
        tweets: tweetStats,
        hashtags: hashtagStats
      });
    } catch (error) {
      console.error("Error fetching Twitter stats:", error);
      res.status(500).json({ message: "Failed to fetch Twitter stats" });
    }
  });

  // Sync live Twitter data
  app.post("/api/twitter/sync", async (req, res) => {
    try {
      await twitterService.syncAllLiveData();
      res.json({ message: "Live Twitter data synced successfully" });
    } catch (error) {
      console.error("Error syncing live Twitter data:", error);
      res.status(500).json({ message: "Failed to sync live Twitter data" });
    }
  });

  // Dedicated endpoint for syncing real Arabic tweets
  app.post("/api/twitter/sync-arabic-tweets", async (req, res) => {
    try {
      await twitterService.syncRealArabicTweets();
      res.json({ message: "Real Arabic tweets synced successfully" });
    } catch (error) {
      console.error("Error syncing real Arabic tweets:", error);
      res.status(500).json({ message: "Failed to sync real Arabic tweets" });
    }
  });

  // Force update with high-quality Arabic tweets
  app.post("/api/twitter/force-update-tweets", async (req, res) => {
    try {
      await twitterService.createHighQualityArabicTweets();
      res.json({ message: "High-quality Arabic tweets updated successfully" });
    } catch (error) {
      console.error("Error updating Arabic tweets:", error);
      res.status(500).json({ message: "Failed to update Arabic tweets" });
    }
  });

  // Initialize Twitter data (fallback to mock if live sync fails)
  app.post("/api/twitter/initialize", async (req, res) => {
    try {
      // Try live data first
      await twitterService.syncAllLiveData();
      res.json({ message: "Live Twitter data initialized successfully" });
    } catch (error) {
      console.error("Live sync failed, using fallback:", error);
      try {
        await twitterService.generateMockData();
        res.json({ message: "Twitter fallback data initialized" });
      } catch (fallbackError) {
        console.error("Error with fallback data:", fallbackError);
        res.status(500).json({ message: "Failed to initialize Twitter data" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
