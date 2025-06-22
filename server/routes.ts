import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { feedAggregator } from "./feedAggregator";
import { youtubeService } from "./youtubeService";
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
  insertYoutubeVideoSchema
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
      const limit = parseInt(req.query.limit as string) || 8;
      const videos = await youtubeService.getTrendingVideos(limit);
      res.json(videos);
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

  const httpServer = createServer(app);
  return httpServer;
}
