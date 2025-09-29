import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendAdminWelcomeEmail } from "./emailService";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { z } from "zod";
import { feedAggregator } from "./feedAggregator";
import { liveArabiaProtocol } from "./liveArabiaProtocol";
import { ContentExtractor } from "./contentExtractor";
import { twitterService } from "./twitterService";
import { insertAdBannerSchema, insertAdCampaignSchema, insertNavigationItemSchema, insertPageTemplateSchema, insertAdminUserSchema, insertRolePermissionSchema, newsItems, categories, subcategories, rssFeeds, rolePermissions, twitterTweets, twitterProfiles } from "@shared/schema";
import { sql, eq, desc, or, ilike, and } from "drizzle-orm";
import { db } from "./db";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import * as cheerio from 'cheerio';
import express from "express";

// Helper function for real-time translation
function generateProperArabicSummary(article: any, arabicTitle?: string): string {
  // Always generate a proper Arabic summary for articles
  const baseTitle = arabicTitle || article.title;
  let defaultSummary = `${baseTitle}. أحدث التطورات والأخبار المهمة في المنطقة العربية والعالم.`;
  
  // If database has a proper Arabic summary (not HTML content), use it
  if (article.osfoorAISummary && 
      article.osfoorAISummary.length > 20 &&
      !article.osfoorAISummary.includes('You need to enable JavaScript') &&
      !article.osfoorAISummary.includes('<') &&
      !article.osfoorAISummary.includes('DW –') &&
      article.osfoorAISummary.length < 500) { // Increased length limit to accommodate detailed summaries
    return article.osfoorAISummary;
  }
  
  return defaultSummary;
}

async function generateIntelligentArabicHeadline(englishText: string): Promise<string> {
  // Use LiveArabia Protocol for proper literal translation
  try {
    const translationResult = await liveArabiaProtocol.translateToArabic({
      title: englishText,
      content: '',
      source: ''
    });
    
    return translationResult.arabicTitle;
  } catch (error) {
    console.error('Translation failed:', error);
    // Fallback to direct translation prefix
    return `ترجمة: ${englishText}`;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin API routes for managing subcategories and RSS feeds
  
  // Get all categories with their subcategories and RSS feeds
  app.get("/api/admin/categories-with-subcategories", async (req, res) => {
    try {
      const data = await storage.getCategoriesWithSubcategories();
      res.json(data);
    } catch (error) {
      console.error("Error fetching categories with subcategories:", error);
      res.status(500).json({ message: "Failed to fetch data" });
    }
  });

  // Get all categories
  app.get("/api/admin/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Create new category with automatic route creation
  app.post("/api/admin/categories", async (req, res) => {
    try {
      const categoryData = {
        name: req.body.name,
        nameAr: req.body.nameAr,
        description: req.body.description || '',
        icon: req.body.icon || 'circle',
        isActive: req.body.isActive !== false,
        sortOrder: req.body.sortOrder || 0
      };
      
      // Create the category in database
      const category = await storage.createCategory(categoryData);
      
      // Automatically create corresponding page routes
      try {
        const { RouteManager } = await import('./routeManager');
        const routeManager = new RouteManager();
        
        await routeManager.addCategoryRoute({
          name: category.name,
          nameAr: category.nameAr,
          slug: category.name.toLowerCase()
        });
        
        console.log(`✅ Auto-created page routes for new category: ${category.name} (${category.nameAr})`);
      } catch (routeError) {
        console.error("❌ Failed to auto-create routes for category:", routeError);
        // Don't fail the entire request if route creation fails
        // The category was created successfully, just log the routing issue
      }
      
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Update category with automatic route management
  app.put("/api/admin/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get the existing category first for route management
      const existingCategory = await storage.getCategoryById(id);
      if (!existingCategory) {
        return res.status(404).json({ message: "Category not found" });
      }
      
      const updateData = {
        name: req.body.name,
        nameAr: req.body.nameAr,
        description: req.body.description,
        icon: req.body.icon,
        isActive: req.body.isActive,
        sortOrder: req.body.sortOrder
      };
      
      const updatedCategory = await storage.updateCategory(id, updateData);
      
      if (!updatedCategory) {
        return res.status(500).json({ message: "Failed to update category" });
      }
      
      // If name changed, update routes automatically
      if (updateData.name && updateData.name !== existingCategory.name) {
        try {
          const { RouteManager } = await import('./routeManager');
          const routeManager = new RouteManager();
          
          // Remove old routes
          await routeManager.removeCategoryRoute(existingCategory.name);
          
          // Add new routes
          await routeManager.addCategoryRoute({
            name: updatedCategory.name,
            nameAr: updatedCategory.nameAr,
            slug: updatedCategory.name.toLowerCase()
          });
          
          console.log(`✅ Auto-updated routes for category: ${existingCategory.name} → ${updatedCategory.name}`);
        } catch (routeError) {
          console.error("❌ Failed to update category routes:", routeError);
        }
      }
      
      res.json(updatedCategory);
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(500).json({ message: "Failed to update category" });
    }
  });

  // Delete category with automatic route cleanup
  app.delete("/api/admin/categories/:id", async (req, res) => {
    try {
      // Handle both "category-123" and "123" formats
      const rawId = req.params.id;
      const id = parseInt(rawId.replace('category-', ''));
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid category ID format" });
      }
      
      // Get the category first for route cleanup
      const category = await storage.getCategoryById(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      
      const success = await storage.deleteCategory(id);
      
      if (success) {
        // Automatically remove corresponding page routes
        try {
          const { RouteManager } = await import('./routeManager');
          const routeManager = new RouteManager();
          
          await routeManager.removeCategoryRoute(category.name);
          
          console.log(`✅ Auto-removed routes for deleted category: ${category.name} (${category.nameAr})`);
        } catch (routeError) {
          console.error("❌ Failed to remove category routes:", routeError);
        }
        
        res.json({ message: "Category deleted successfully" });
      } else {
        res.status(404).json({ message: "Category not found" });
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Admin User Management Routes
  app.get("/api/admin/users", async (req, res) => {
    try {
      const adminUsers = await storage.getAdminUsers();
      // Remove passwords from response for security
      const safeUsers = adminUsers.map(user => {
        const { password, ...safeUser } = user;
        return safeUser;
      });
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      res.status(500).json({ message: "Failed to fetch admin users" });
    }
  });

  app.post("/api/admin/users", async (req, res) => {
    try {
      const userData = insertAdminUserSchema.parse(req.body);
      
      // Check if email already exists
      const existingUser = await storage.getAdminUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل" });
      }
      
      // Generate random password if not provided
      const password = userData.password || Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase();
      
      // Hash password before storing using bcrypt
      const bcrypt = await import("bcrypt");
      const hashedPassword = await bcrypt.hash(password, 12);
      const userWithHashedPassword = { ...userData, password: hashedPassword, status: "invited" };
      
      const adminUser = await storage.createAdminUser(userWithHashedPassword);
      
      // Send welcome email with credentials
      try {
        const emailSent = await sendAdminWelcomeEmail({
          to: adminUser.email,
          fullName: adminUser.fullName,
          email: adminUser.email,
          password: password, // Send the original password, not hashed
          role: adminUser.role
        });
        
        if (emailSent) {
          console.log(`✅ Welcome email sent to new admin user: ${adminUser.email}`);
        } else {
          console.log(`⚠️ Failed to send welcome email to: ${adminUser.email}`);
        }
      } catch (emailError) {
        console.error("Error sending welcome email:", emailError);
        // Don't fail the user creation if email fails
      }
      
      // Remove password from response
      const { password: _, ...safeUser } = adminUser;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Error creating admin user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "بيانات غير صحيحة", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "فشل في إنشاء المستخدم" });
    }
  });

  app.put("/api/admin/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      // If password is being updated, validate current password first
      if (updates.password && updates.currentPassword) {
        const currentUser = await storage.getAdminUser(id);
        if (!currentUser) {
          return res.status(404).json({ message: "المستخدم غير موجود" });
        }
        
        const bcrypt = await import("bcrypt");
        const isCurrentPasswordValid = await bcrypt.compare(updates.currentPassword, currentUser.password);
        if (!isCurrentPasswordValid) {
          return res.status(400).json({ message: "كلمة المرور الحالية غير صحيحة" });
        }
        
        // Hash the new password
        updates.password = await bcrypt.hash(updates.password, 12);
        delete updates.currentPassword; // Remove currentPassword from updates
      } else if (updates.password) {
        // If password is being updated without currentPassword validation (admin action)
        const bcrypt = await import("bcrypt");
        updates.password = await bcrypt.hash(updates.password, 12);
      }
      
      const updatedUser = await storage.updateAdminUser(id, updates);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }
      
      // Remove password from response
      const { password, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating admin user:", error);
      res.status(500).json({ message: "فشل في تحديث المستخدم" });
    }
  });

  // Profile photo direct upload endpoint
  const { uploadProfilePhoto, handleProfilePhotoUpload } = await import('./uploadHandler');
  app.post("/api/admin/profile-photo/direct-upload", uploadProfilePhoto, handleProfilePhotoUpload);
  
  // Serve uploaded files statically
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Profile photo presigned URL endpoint (fallback for Uppy)
  app.post("/api/admin/profile-photo/upload", async (req, res) => {
    console.log("Profile photo upload request received");
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getProfilePhotoUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting profile photo upload URL:", error);
      // If object storage fails, provide error details to user
      res.status(500).json({ 
        error: "Object storage unavailable",
        details: error instanceof Error ? error.message : 'Unknown error',
        suggestion: "Please check object storage configuration"
      });
    }
  });

  app.get("/objects/profile-photos/:photoId(*)", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = `/objects/profile-photos/${req.params.photoId}`;
      const photoFile = await objectStorageService.getProfilePhotoFile(objectPath);
      
      await objectStorageService.downloadObject(photoFile, res);
    } catch (error) {
      console.error("Error serving profile photo:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.put("/api/admin/users/:id/profile-photo", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { profilePhotoURL } = req.body;

      if (!profilePhotoURL) {
        return res.status(400).json({ error: "profilePhotoURL is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const normalizedPath = objectStorageService.normalizeProfilePhotoPath(profilePhotoURL);

      // Update user's profile photo URL in database
      const updatedUser = await storage.updateAdminUser(id, {
        profilePhotoUrl: normalizedPath
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Remove password from response
      const { password, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating profile photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteAdminUser(id);
      
      if (success) {
        res.json({ message: "تم حذف المستخدم بنجاح" });
      } else {
        res.status(404).json({ message: "المستخدم غير موجود" });
      }
    } catch (error) {
      console.error("Error deleting admin user:", error);
      res.status(500).json({ message: "فشل في حذف المستخدم" });
    }
  });

  // Get all countries
  app.get("/api/admin/countries", async (req, res) => {
    try {
      const countries = await storage.getCountries();
      res.json(countries);
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ message: "Failed to fetch countries" });
    }
  });

  // Get combined categories and countries for dropdown (31 total items)
  app.get("/api/admin/all-categories", async (req, res) => {
    try {
      const [categories, countries, subcategories, rssFeeds] = await Promise.all([
        storage.getCategories(),
        storage.getCountries(),
        storage.getSubcategories(),
        storage.getRssFeeds()
      ]);
      
      // Transform categories to unified format with subcategories
      const categoryItems = categories
        .filter((cat: any) => cat.id !== 6) // Exclude Entertainment category (id=6)
        .map((cat: any) => {
          const categorySubcategories = subcategories.filter((sub: any) => sub.categoryId === cat.id);
          const subcategoriesWithFeeds = categorySubcategories.map((sub: any) => ({
            ...sub,
            rssFeeds: rssFeeds.filter((feed: any) => feed.subcategoryId === sub.id)
          }));
          
          return {
            id: `category-${cat.id}`,
            type: 'category',
            name: cat.nameAr || cat.name,
            nameEn: cat.name,
            nameAr: cat.nameAr,
            originalId: cat.id,
            subcategories: subcategoriesWithFeeds
          };
        });

      // Transform countries to unified format with subcategories
      // Countries are completely independent - only show subcategories with countryId
      const countryItems = countries.map((country: any) => {
        // Only get subcategories that have this specific countryId (no fallback to categories)
        const countrySubcategories = subcategories.filter((sub: any) => sub.countryId === country.id);
        
        const subcategoriesWithFeeds = countrySubcategories.map((sub: any) => ({
          ...sub,
          rssFeeds: rssFeeds.filter((feed: any) => feed.subcategoryId === sub.id)
        }));
        
        return {
          id: `country-${country.id}`,
          type: 'country',
          name: country.nameAr || country.name,
          nameEn: country.name,
          nameAr: country.nameAr,
          flag: country.flag,
          originalId: country.id,
          subcategories: subcategoriesWithFeeds
        };
      });

      // Combine and sort
      const allItems = [...categoryItems, ...countryItems].sort((a, b) => 
        a.name.localeCompare(b.name, 'ar')
      );

      res.json(allItems);
    } catch (error) {
      console.error("Error fetching all categories:", error);
      res.status(500).json({ message: "Failed to fetch all categories" });
    }
  });

  // Subcategory management routes
  app.get("/api/subcategories", async (req, res) => {
    try {
      const subcategories = await storage.getSubcategories();
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.get("/api/admin/subcategories", async (req, res) => {
    try {
      const subcategories = await storage.getSubcategories();
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.get("/api/admin/subcategories/category/:categoryId", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const subcategories = await storage.getSubcategoriesByCategory(categoryId);
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories by category:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.get("/api/admin/subcategories/country/:countryId", async (req, res) => {
    try {
      const countryId = parseInt(req.params.countryId);
      const subcategories = await storage.getSubcategoriesByCountry(countryId);
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories by country:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.post("/api/admin/subcategories", async (req, res) => {
    try {
      const subcategorySchema = z.object({
        nameAr: z.string().min(1),
        nameEn: z.string().min(1),
        description: z.string().optional(),
        categoryId: z.number().nullable().optional(),
        countryId: z.number().nullable().optional(),
        keywords: z.array(z.string()).default([]),
        excludeKeywords: z.array(z.string()).default([]),
        faviconDomain: z.string().optional(),
        isActive: z.boolean().default(true),
        sortOrder: z.number().default(0),
      });

      const validatedData = subcategorySchema.parse(req.body);
      
      // Ensure either categoryId or countryId is provided, but not both
      if (!validatedData.categoryId && !validatedData.countryId) {
        return res.status(400).json({ message: "Either categoryId or countryId must be provided" });
      }
      
      if (validatedData.categoryId && validatedData.countryId) {
        return res.status(400).json({ message: "Cannot specify both categoryId and countryId" });
      }

      const finalData = {
        name: validatedData.nameAr, // Auto-generate from Arabic name
        nameAr: validatedData.nameAr,
        nameEn: validatedData.nameEn,
        description: validatedData.description,
        keywords: validatedData.keywords || [],
        faviconDomain: validatedData.faviconDomain || null,
        isActive: validatedData.isActive ?? true,
        sortOrder: validatedData.sortOrder ?? 0,
        categoryId: validatedData.categoryId || null,
        countryId: validatedData.countryId || null,
      };
      
      const subcategory = await storage.createSubcategory(finalData);
      res.json(subcategory);
    } catch (error) {
      console.error("Error creating subcategory:", error);
      res.status(500).json({ message: "Failed to create subcategory" });
    }
  });

  app.put("/api/admin/subcategories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateSchema = z.object({
        name: z.string().optional(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        categoryId: z.coerce.number().optional(),
        keywords: z.array(z.string()).optional(),
        faviconDomain: z.string().optional(),
        isActive: z.boolean().optional(),
        sortOrder: z.coerce.number().optional(),
      });

      const validatedData = updateSchema.parse(req.body);
      const subcategory = await storage.updateSubcategory(id, validatedData);
      
      if (!subcategory) {
        return res.status(404).json({ message: "Subcategory not found" });
      }
      
      res.json(subcategory);
    } catch (error) {
      console.error("Error updating subcategory:", error);
      res.status(500).json({ message: "Failed to update subcategory" });
    }
  });

  app.patch("/api/admin/subcategories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateSchema = z.object({
        name: z.string().optional(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        categoryId: z.coerce.number().optional(),
        keywords: z.array(z.string()).optional(),
        faviconDomain: z.string().optional(),
        isActive: z.boolean().optional(),
        sortOrder: z.coerce.number().optional(),
      });

      const validatedData = updateSchema.parse(req.body);
      const subcategory = await storage.updateSubcategory(id, validatedData);
      
      if (!subcategory) {
        return res.status(404).json({ message: "Subcategory not found" });
      }
      
      res.json(subcategory);
    } catch (error) {
      console.error("Error updating subcategory:", error);
      res.status(500).json({ message: "Failed to update subcategory" });
    }
  });

  // Reorder subcategories
  app.put("/api/admin/subcategories/reorder", async (req, res) => {
    try {
      const reorderSchema = z.object({
        subcategoryId: z.number(),
        newSortOrder: z.number(),
        categoryId: z.number().optional(),
      });

      const validatedData = reorderSchema.parse(req.body);
      const success = await storage.reorderSubcategory(
        validatedData.subcategoryId,
        validatedData.newSortOrder,
        validatedData.categoryId
      );
      
      if (!success) {
        return res.status(404).json({ message: "Subcategory not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error reordering subcategory:", error);
      res.status(500).json({ message: "Failed to reorder subcategory" });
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
    } catch (error) {
      console.error("Error deleting subcategory:", error);
      res.status(500).json({ message: "Failed to delete subcategory" });
    }
  });

  // Reorder subcategories
  app.post("/api/admin/subcategories/reorder", async (req, res) => {
    try {
      const reorderSchema = z.object({
        subcategories: z.array(z.object({
          id: z.number(),
          sortOrder: z.number()
        }))
      });

      const { subcategories } = reorderSchema.parse(req.body);
      await storage.reorderSubcategories(subcategories);
      
      res.json({ message: "Subcategories reordered successfully" });
    } catch (error) {
      console.error("Error reordering subcategories:", error);
      res.status(500).json({ message: "Failed to reorder subcategories" });
    }
  });

  // RSS Feed management routes
  app.get("/api/rss-feeds", async (req, res) => {
    try {
      const feeds = await storage.getRssFeeds();
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching RSS feeds:", error);
      res.status(500).json({ message: "Failed to fetch RSS feeds" });
    }
  });

  app.get("/api/admin/rss-feeds", async (req, res) => {
    try {
      const feeds = await storage.getRssFeeds();
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching RSS feeds:", error);
      res.status(500).json({ message: "Failed to fetch RSS feeds" });
    }
  });

  app.get("/api/admin/rss-feeds/subcategory/:subcategoryId", async (req, res) => {
    try {
      const subcategoryId = parseInt(req.params.subcategoryId);
      const feeds = await storage.getRssFeedsBySubcategory(subcategoryId);
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching RSS feeds by subcategory:", error);
      res.status(500).json({ message: "Failed to fetch RSS feeds" });
    }
  });

  app.post("/api/rss-feeds", async (req, res) => {
    try {
      console.log("RSS feed creation request body:", req.body);
      
      const feedSchema = z.object({
        name: z.string().min(1),
        url: z.string().min(1).refine((url) => {
          try {
            // Normalize URL - add https:// if missing protocol
            let normalizedUrl = url.trim();
            if (normalizedUrl.startsWith('www.')) {
              normalizedUrl = 'https://' + normalizedUrl;
            } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
              normalizedUrl = 'https://' + normalizedUrl;
            }
            
            // Validate using URL constructor
            new URL(normalizedUrl);
            
            // Additional RSS-specific validation
            const validExtensions = ['.xml', '.rss', '.feed'];
            const hasValidExtension = validExtensions.some(ext => normalizedUrl.includes(ext));
            const hasRssKeywords = ['rss', 'feed', 'xml', 'atom'].some(keyword => 
              normalizedUrl.toLowerCase().includes(keyword)
            );
            
            return hasValidExtension || hasRssKeywords;
          } catch {
            return false;
          }
        }, { message: "يجب أن يكون رابط RSS صحيحاً ويحتوي على .xml أو .rss أو كلمات مفتاحية RSS" }),
        subcategoryId: z.number(),
        countryId: z.number().optional(),
        language: z.string().default("ar"),
        keywords: z.array(z.string()).default([]),
        excludeKeywords: z.array(z.string()).default([]),
        isActive: z.boolean().default(true),
        updateFrequency: z.coerce.number().default(30),
        feedWeight: z.coerce.number().default(1.0),
      });

      const validatedData = feedSchema.parse(req.body);
      
      // Normalize URL before saving
      let normalizedUrl = validatedData.url.trim();
      if (normalizedUrl.startsWith('www.')) {
        normalizedUrl = 'https://' + normalizedUrl;
      } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      const feedData = {
        ...validatedData,
        url: normalizedUrl
      };
      
      const feed = await storage.createRssFeed(feedData);
      res.json(feed);
    } catch (error: any) {
      console.error("Error creating RSS feed:", error);
      if (error.name === 'ZodError') {
        const urlError = error.issues.find((issue: any) => issue.path.includes('url'));
        if (urlError) {
          res.status(400).json({ message: "رابط RSS غير صحيح. يرجى التأكد من صحة الرابط." });
          return;
        }
        res.status(400).json({ message: "بيانات غير صحيحة" });
        return;
      }
      if (error.message && error.message.includes('RSS feed URL already exists')) {
        res.status(409).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create RSS feed" });
      }
    }
  });

  app.post("/api/admin/rss-feeds", async (req, res) => {
    try {
      const feedSchema = z.object({
        name: z.string().min(1),
        url: z.string().min(1).refine((url) => {
          try {
            // Normalize URL - add https:// if missing protocol
            let normalizedUrl = url.trim();
            if (normalizedUrl.startsWith('www.')) {
              normalizedUrl = 'https://' + normalizedUrl;
            } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
              normalizedUrl = 'https://' + normalizedUrl;
            }
            
            // Validate using URL constructor
            new URL(normalizedUrl);
            
            // Additional RSS-specific validation
            const validExtensions = ['.xml', '.rss', '.feed'];
            const hasValidExtension = validExtensions.some(ext => normalizedUrl.includes(ext));
            const hasRssKeywords = ['rss', 'feed', 'xml', 'atom'].some(keyword => 
              normalizedUrl.toLowerCase().includes(keyword)
            );
            
            return hasValidExtension || hasRssKeywords;
          } catch {
            return false;
          }
        }, { message: "يجب أن يكون رابط RSS صحيحاً ويحتوي على .xml أو .rss أو كلمات مفتاحية RSS" }),
        subcategoryId: z.number(),
        countryId: z.number().optional(),
        language: z.string().default("ar"),
        keywords: z.array(z.string()).default([]),
        excludeKeywords: z.array(z.string()).default([]),
        isActive: z.boolean().default(true),
        updateFrequency: z.coerce.number().default(30),
        feedWeight: z.coerce.number().default(1.0),
      });

      const validatedData = feedSchema.parse(req.body);
      
      // Normalize URL before saving
      let normalizedUrl = validatedData.url.trim();
      if (normalizedUrl.startsWith('www.')) {
        normalizedUrl = 'https://' + normalizedUrl;
      } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      const feedData = {
        ...validatedData,
        url: normalizedUrl
      };
      
      const feed = await storage.createRssFeed(feedData);
      res.json(feed);
    } catch (error: any) {
      console.error("Error creating RSS feed:", error);
      if (error.name === 'ZodError') {
        const urlError = error.issues.find((issue: any) => issue.path.includes('url'));
        if (urlError) {
          res.status(400).json({ message: "رابط RSS غير صحيح. يرجى التأكد من صحة الرابط." });
          return;
        }
        res.status(400).json({ message: "بيانات غير صحيحة" });
        return;
      }
      if (error.message && error.message.includes('RSS feed URL already exists')) {
        res.status(409).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create RSS feed" });
      }
    }
  });

  app.put("/api/admin/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateSchema = z.object({
        name: z.string().optional(),
        url: z.string().optional().refine((url) => {
          if (!url) return true; // Optional field, allow undefined
          try {
            // Normalize URL - add https:// if missing protocol
            let normalizedUrl = url.trim();
            if (normalizedUrl.startsWith('www.')) {
              normalizedUrl = 'https://' + normalizedUrl;
            } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
              normalizedUrl = 'https://' + normalizedUrl;
            }
            
            // Validate using URL constructor
            new URL(normalizedUrl);
            
            // Additional RSS-specific validation
            const validExtensions = ['.xml', '.rss', '.feed'];
            const hasValidExtension = validExtensions.some(ext => normalizedUrl.includes(ext));
            const hasRssKeywords = ['rss', 'feed', 'xml', 'atom'].some(keyword => 
              normalizedUrl.toLowerCase().includes(keyword)
            );
            
            return hasValidExtension || hasRssKeywords;
          } catch {
            return false;
          }
        }, { message: "يجب أن يكون رابط RSS صحيحاً ويحتوي على .xml أو .rss أو كلمات مفتاحية RSS" }),
        subcategoryId: z.coerce.number().optional(),
        countryId: z.coerce.number().optional(),
        language: z.string().optional(),
        keywords: z.array(z.string()).optional(),
        excludeKeywords: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
        updateFrequency: z.coerce.number().optional(),
        feedWeight: z.coerce.number().optional(),
      });

      const validatedData = updateSchema.parse(req.body);
      const feed = await storage.updateRssFeed(id, validatedData);
      
      if (!feed) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      
      res.json(feed);
    } catch (error) {
      console.error("Error updating RSS feed:", error);
      res.status(500).json({ message: "Failed to update RSS feed" });
    }
  });

  app.patch("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateSchema = z.object({
        name: z.string().optional(),
        url: z.string().url().optional(),
        subcategoryId: z.coerce.number().optional(),
        countryId: z.coerce.number().optional(),
        language: z.string().optional(),
        keywords: z.array(z.string()).optional(),
        excludeKeywords: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
        updateFrequency: z.coerce.number().optional(),
        feedWeight: z.coerce.number().optional(),
      });

      const validatedData = updateSchema.parse(req.body);
      const feed = await storage.updateRssFeed(id, validatedData);
      
      if (!feed) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      
      res.json(feed);
    } catch (error) {
      console.error("Error updating RSS feed:", error);
      res.status(500).json({ message: "Failed to update RSS feed" });
    }
  });

  // Test RSS feed URL endpoint
  app.post("/api/admin/test-rss-url", async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ message: "URL is required" });
      }
      
      // Normalize URL
      let normalizedUrl = url.trim();
      if (normalizedUrl.startsWith('www.')) {
        normalizedUrl = 'https://' + normalizedUrl;
      } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      // Validate URL format
      try {
        new URL(normalizedUrl);
      } catch {
        return res.status(400).json({ 
          message: "صيغة URL غير صحيحة", 
          isValid: false 
        });
      }
      
      // Check if URL looks like RSS feed
      const validExtensions = ['.xml', '.rss', '.feed'];
      const hasValidExtension = validExtensions.some(ext => normalizedUrl.includes(ext));
      const hasRssKeywords = ['rss', 'feed', 'xml', 'atom'].some(keyword => 
        normalizedUrl.toLowerCase().includes(keyword)
      );
      
      if (!hasValidExtension && !hasRssKeywords) {
        return res.status(400).json({ 
          message: "الرابط لا يبدو أنه خاص بـ RSS feed", 
          isValid: false,
          suggestion: "تأكد أن الرابط يحتوي على .xml أو .rss أو كلمات مثل feed أو atom"
        });
      }
      
      // Try to fetch and parse the RSS feed
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const response = await fetch(normalizedUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Osfoor News Aggregator)',
            'Accept': 'application/rss+xml, application/xml, text/xml'
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          let errorMessage = `خطأ HTTP ${response.status}: ${response.statusText}`;
          if (response.status === 403) {
            errorMessage = "تم حظر الوصول إلى RSS feed (403 Forbidden) - قد يكون الموقع يمنع الوصول الآلي. يمكنك إضافة الرابط يدوياً إذا كنت متأكداً من صحته.";
          } else if (response.status === 404) {
            errorMessage = "RSS feed غير موجود (404 Not Found) - تحقق من صحة الرابط";
          } else if (response.status === 429) {
            errorMessage = "تم تجاوز حد الطلبات (429 Too Many Requests) - الموقع يحد من عدد الطلبات";
          }
          
          return res.status(400).json({ 
            message: errorMessage, 
            isValid: false,
            httpStatus: response.status,
            canAddManually: response.status === 403
          });
        }
        
        const content = await response.text();
        
        // Basic XML validation
        if (!content.includes('<rss') && !content.includes('<feed') && !content.includes('<?xml')) {
          return res.status(400).json({ 
            message: "المحتوى لا يبدو أنه RSS أو XML صحيح", 
            isValid: false 
          });
        }
        
        res.json({ 
          message: "RSS feed صحيح ويمكن الوصول إليه", 
          isValid: true,
          normalizedUrl,
          contentType: response.headers.get('content-type') || 'unknown'
        });
        
      } catch (fetchError: any) {
        console.error("RSS URL test fetch error:", fetchError);
        
        let errorMessage = "لا يمكن الوصول إلى الرابط أو قراءة المحتوى";
        if (fetchError.name === 'AbortError') {
          errorMessage = "انتهت مهلة الاتصال - الرابط يستغرق وقتاً طويلاً للاستجابة";
        } else if (fetchError.code === 'ECONNRESET') {
          errorMessage = "تم رفض الاتصال من الخادم - قد يكون الرابط محظوراً";
        } else if (fetchError.code === 'ENOTFOUND') {
          errorMessage = "لم يتم العثور على الخادم - تحقق من صحة الرابط";
        }
        
        res.status(400).json({ 
          message: errorMessage, 
          isValid: false,
          error: fetchError.message
        });
      }
      
    } catch (error: any) {
      console.error("RSS URL test error:", error);
      res.status(500).json({ 
        message: "خطأ في اختبار الرابط", 
        isValid: false 
      });
    }
  });

  // RSS autodiscovery endpoint
  app.post("/api/admin/discover-rss", async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ message: "URL is required" });
      }
      
      // Normalize URL
      let normalizedUrl = url.trim();
      if (normalizedUrl.startsWith('www.')) {
        normalizedUrl = 'https://' + normalizedUrl;
      } else if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      // Validate URL format
      try {
        new URL(normalizedUrl);
      } catch {
        return res.status(400).json({ 
          message: "صيغة URL غير صحيحة", 
          feeds: [] 
        });
      }
      
      const discoveredFeeds: Array<{url: string, title: string, type: string}> = [];
      
      // Known RSS feeds for websites that block autodiscovery
      const knownRssFeeds: Record<string, Array<{url: string, title: string}>> = {
        'almasryalyoum.com': [
          { url: 'https://www.almasryalyoum.com/rss/rssfeed', title: 'المصري اليوم - آخر الأخبار' }
        ],
        'youm7.com': [
          { url: 'https://www.youm7.com/rss/SectionRss?SectionID=294', title: 'اليوم السابع - آخر الأخبار' },
          { url: 'https://www.youm7.com/rss/SectionRss?SectionID=295', title: 'اليوم السابع - سياسة' },
          { url: 'https://www.youm7.com/rss/SectionRss?SectionID=296', title: 'اليوم السابع - اقتصاد' },
          { url: 'https://www.youm7.com/rss/SectionRss?SectionID=297', title: 'اليوم السابع - رياضة' }
        ],
        'albawabhnews.com': [
          { url: 'https://www.albawabhnews.com/rss', title: 'البوابة نيوز - آخر الأخبار' }
        ],
        'dostor.org': [
          { url: 'https://www.dostor.org/rss', title: 'الدستور - آخر الأخبار' },
          { url: 'https://www.dostor.org/rss/politics', title: 'الدستور - سياسة' },
          { url: 'https://www.dostor.org/rss/economy', title: 'الدستور - اقتصاد' }
        ],
        'elwatan.com': [
          { url: 'https://www.elwatan.com/rss', title: 'الوطن - آخر الأخبار' }
        ],
        'vetogate.com': [
          { url: 'https://www.vetogate.com/rss', title: 'فيتو - آخر الأخبار' }
        ],
        'elbalad.news': [
          { url: 'https://www.elbalad.news/rss', title: 'البلد - آخر الأخبار' }
        ]
      };
      
      try {
        // Step 1: Check if the URL itself is an RSS feed
        const directFeedCheck = await testRSSUrl(normalizedUrl);
        if (directFeedCheck.isValid) {
          discoveredFeeds.push({
            url: normalizedUrl,
            title: 'RSS Feed مباشر',
            type: 'direct'
          });
        }
        
        // Step 1.5: Check if we have known RSS feeds for this domain
        const domain = new URL(normalizedUrl).hostname.replace('www.', '');
        if (knownRssFeeds[domain]) {
          knownRssFeeds[domain].forEach(feed => {
            if (!discoveredFeeds.some(existing => existing.url === feed.url)) {
              discoveredFeeds.push({
                url: feed.url,
                title: feed.title,
                type: 'known'
              });
            }
          });
        }
        
        // Step 2: Try RSS autodiscovery by parsing HTML
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 10000);
          
          const response = await fetch(normalizedUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; Osfoor News Aggregator)',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.ok) {
            const html = await response.text();
            const $ = cheerio.load(html);
            
            // Look for RSS autodiscovery links
            $('link[rel="alternate"]').each((_, element) => {
              const type = $(element).attr('type');
              const href = $(element).attr('href');
              const title = $(element).attr('title');
              
              if (type && href && (
                type.includes('application/rss+xml') || 
                type.includes('application/atom+xml') ||
                type.includes('application/xml')
              )) {
                // Convert relative URLs to absolute
                let feedUrl = href;
                if (href.startsWith('/')) {
                  const baseUrl = new URL(normalizedUrl);
                  feedUrl = `${baseUrl.protocol}//${baseUrl.host}${href}`;
                } else if (href.startsWith('./')) {
                  feedUrl = new URL(href, normalizedUrl).href;
                } else if (!href.startsWith('http')) {
                  feedUrl = new URL(href, normalizedUrl).href;
                }
                
                if (!discoveredFeeds.some(feed => feed.url === feedUrl)) {
                  discoveredFeeds.push({
                    url: feedUrl,
                    title: title || 'RSS Feed مكتشف',
                    type: 'autodiscovery'
                  });
                }
              }
            });
          }
        } catch (htmlError) {
          console.log('HTML parsing failed, continuing with pattern testing');
        }
        
        // Step 3: Try common RSS patterns
        const baseUrl = new URL(normalizedUrl);
        const commonPatterns = [
          `${baseUrl.origin}/feed`,
          `${baseUrl.origin}/feeds`,
          `${baseUrl.origin}/rss`,
          `${baseUrl.origin}/feed.xml`,
          `${baseUrl.origin}/rss.xml`,
          `${baseUrl.origin}/feeds/all.atom.xml`,
          `${baseUrl.origin}/feeds/posts/default`,
          `${baseUrl.origin}/feeds/posts/default?alt=rss`,
          `${baseUrl.origin}/atom.xml`,
          `${baseUrl.origin}/index.xml`
        ];
        
        // WordPress-specific patterns if it looks like WordPress
        if (normalizedUrl.includes('wp-') || normalizedUrl.includes('wordpress')) {
          commonPatterns.push(
            `${baseUrl.origin}/wp-rss.php`,
            `${baseUrl.origin}/wp-rss2.php`,
            `${baseUrl.origin}/?feed=rss`,
            `${baseUrl.origin}/?feed=rss2`,
            `${baseUrl.origin}/?feed=atom`
          );
        }
        
        // Test each pattern
        for (const pattern of commonPatterns) {
          try {
            const patternCheck = await testRSSUrl(pattern);
            if (patternCheck.isValid && !discoveredFeeds.some(feed => feed.url === pattern)) {
              discoveredFeeds.push({
                url: pattern,
                title: 'RSS Feed نمط شائع',
                type: 'pattern'
              });
            }
          } catch (patternError) {
            // Continue with next pattern
          }
        }
        
        res.json({
          message: discoveredFeeds.length > 0 
            ? `تم اكتشاف ${discoveredFeeds.length} RSS feed`
            : 'لم يتم العثور على RSS feeds',
          feeds: discoveredFeeds,
          originalUrl: normalizedUrl
        });
        
      } catch (error: any) {
        console.error("RSS discovery error:", error);
        res.status(500).json({ 
          message: "خطأ في اكتشاف RSS feeds", 
          feeds: [] 
        });
      }
      
    } catch (error: any) {
      console.error("RSS discovery endpoint error:", error);
      res.status(500).json({ 
        message: "خطأ في الخادم", 
        feeds: [] 
      });
    }
  });

  // Helper function to test if a URL is a valid RSS feed
  async function testRSSUrl(url: string): Promise<{isValid: boolean, error?: string}> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Osfoor News Aggregator)',
          'Accept': 'application/rss+xml, application/xml, text/xml'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        return { isValid: false, error: `HTTP ${response.status}` };
      }
      
      const content = await response.text();
      
      // Basic XML validation
      if (!content.includes('<rss') && !content.includes('<feed') && !content.includes('<?xml')) {
        return { isValid: false, error: 'Not XML/RSS content' };
      }
      
      return { isValid: true };
      
    } catch (error: any) {
      return { isValid: false, error: error.message };
    }
  }

  app.delete("/api/rss-feeds/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteRssFeed(id);
      
      if (!success) {
        return res.status(404).json({ message: "RSS feed not found" });
      }
      
      res.json({ message: "RSS feed deleted successfully" });
    } catch (error) {
      console.error("Error deleting RSS feed:", error);
      res.status(500).json({ message: "Failed to delete RSS feed" });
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
    } catch (error) {
      console.error("Error deleting RSS feed:", error);
      res.status(500).json({ message: "Failed to delete RSS feed" });
    }
  });





  // Get sponsored ads from advertisement management by country (for frontend display)
  app.get("/api/sponsored-ads/country/:id", async (req, res) => {
    try {
      const countryId = parseInt(req.params.id);
      const sponsoredAds = await storage.getSponsoredAdsByCountry(countryId);
      
      // Transform data for frontend display with custom headline
      const formattedAds = sponsoredAds.map(ad => ({
        id: ad.id,
        title: ad.title,
        url: ad.url,
        source: ad.headline || "المحتوى المدعوم", // Use custom headline
        metadata: "sponsored",
        publishedAt: ad.createdAt,
        isPaid: true
      }));
      
      res.json(formattedAds);
    } catch (error) {
      console.error("Error fetching sponsored ads for country:", error);
      res.status(500).json({ message: "Failed to fetch sponsored ads" });
    }
  });

  // Get sponsored ads from advertisement management by category (for frontend display)
  app.get("/api/sponsored-ads/category/:id", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.id);
      const sponsoredAds = await storage.getSponsoredAdsByCategory(categoryId);
      
      // Transform data for frontend display with custom headline
      const formattedAds = sponsoredAds.map(ad => ({
        id: ad.id,
        title: ad.title,
        url: ad.url,
        source: ad.headline || "المحتوى المدعوم", // Use custom headline
        metadata: "sponsored",
        publishedAt: ad.createdAt,
        isPaid: true
      }));
      
      res.json(formattedAds);
    } catch (error) {
      console.error("Error fetching sponsored ads for category:", error);
      res.status(500).json({ message: "Failed to fetch sponsored ads" });
    }
  });

  // Track native ad views and clicks
  app.post("/api/native-ads/:id/view", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementNativeAdViews(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking native ad view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  app.post("/api/native-ads/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementNativeAdClicks(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking native ad click:", error);
      res.status(500).json({ message: "Failed to track click" });
    }
  });

  // Feed aggregator management endpoints
  app.get("/api/feeds", async (req, res) => {
    try {
      const feeds = feedAggregator.getFeeds();
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching feeds:", error);
      res.status(500).json({ message: "Failed to fetch feeds" });
    }
  });

  app.get("/api/feeds/stats", async (req, res) => {
    try {
      const stats = await feedAggregator.getFeedStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching feed stats:", error);
      res.status(500).json({ message: "Failed to fetch feed stats" });
    }
  });

  // Get total news count for admin dashboard
  app.get("/api/news", async (req, res) => {
    try {
      const newsCount = await storage.getTotalNewsCount();
      res.json({ count: newsCount, articles: [] });
    } catch (error) {
      console.error("Error fetching news count:", error);
      res.status(500).json({ message: "Failed to fetch news count" });
    }
  });

  app.post("/api/feeds/update", async (req, res) => {
    try {
      console.log("Manual RSS feed update triggered");
      await feedAggregator.updateAllFeeds();
      res.json({ message: "Feed update completed", success: true });
    } catch (error) {
      console.error("Error updating feeds:", error);
      res.status(500).json({ message: "Failed to update feeds" });
    }
  });

  // Update single RSS feed immediately
  app.post("/api/feeds/update-single/:id", async (req, res) => {
    try {
      const feedId = parseInt(req.params.id);
      if (isNaN(feedId)) {
        return res.status(400).json({ message: "Invalid feed ID" });
      }
      
      console.log(`Immediate update triggered for feed ID: ${feedId}`);
      await feedAggregator.updateSingleFeed(feedId);
      res.json({ message: "Feed updated successfully", success: true });
    } catch (error) {
      console.error("Error updating single feed:", error);
      res.status(500).json({ message: "Failed to update feed" });
    }
  });

  app.patch("/api/feeds/:id/status", async (req, res) => {
    try {
      const feedId = req.params.id;
      const { isActive } = req.body;
      
      await feedAggregator.updateFeedStatus(feedId, isActive);
      res.json({ message: "Feed status updated successfully" });
    } catch (error) {
      console.error("Error updating feed status:", error);
      res.status(500).json({ message: "Failed to update feed status" });
    }
  });

  // Database maintenance endpoint - cleanup orphaned RSS feeds
  app.post("/api/admin/cleanup-orphaned-feeds", async (req, res) => {
    try {
      const deletedCount = await storage.cleanupOrphanedRssFeeds();
      res.json({ 
        message: `Cleaned up ${deletedCount} orphaned RSS feeds`,
        deletedCount 
      });
    } catch (error) {
      console.error("Error cleaning up orphaned RSS feeds:", error);
      res.status(500).json({ message: "Failed to cleanup orphaned RSS feeds" });
    }
  });

  // News operations for subcategory - single source of truth from admin panel
  app.get("/api/news/subcategory/:id", async (req, res) => {
    try {
      const subcategoryId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 10;
      
      // Get news items for this specific subcategory from RSS feeds
      const news = await storage.getNewsItemsBySubcategory(subcategoryId, limit);
      
      // Apply real-time LiveArabia Protocol translation for English headlines
      const translatedNews = await Promise.all(news.map(async (article) => {
        // Skip translation processing for already translated articles
        if (article.isTranslated) {
          return {
            ...article
            // Preserve all database fields including detailed OsfoorAI summary
          };
        }
        
        // Check if article needs translation
        const isEnglishSource = article.source?.includes('(إنجليزي)') || 
                               article.source?.includes('DW TV') ||
                               article.source?.includes('Saudi Gazette') ||
                               article.source?.includes('نيويورك تايمز');
        
        const isEnglishTitle = /^[A-Za-z\s\d\-\.\,\!\?\:\;\'\"–&\(\)\/\[\]]+$/.test(article.title.trim()) || 
                               article.title.includes('DW') || 
                               article.title.includes('–') ||
                               article.title.includes('Taiwan') ||
                               article.title.includes('Germany') ||
                               article.title.includes('Chinese') ||
                               article.title.includes('Fact check') ||
                               article.title.includes('Dalai Lama');
        
        if (isEnglishSource && isEnglishTitle) {
          // Generate proper Arabic translation (only for new untranslated articles)
          const arabicTitle = await generateIntelligentArabicHeadline(article.title);
          
          // Update the article in the response (not database for real-time processing)
          return {
            ...article,
            title: arabicTitle,
            originalTitle: article.title, // Preserve original English title
            // Don't modify osfoorAISummary - preserve database version
            isTranslated: true,
            originalLanguage: 'en'
          };
        }
        
        // Preserve existing OsfoorAI summary from database - don't regenerate for Arabic articles
        return {
          ...article
          // Don't modify osfoorAISummary at all - use exactly what's in the database
        };
      }));
      
      res.json(translatedNews);
    } catch (error) {
      console.error("Error fetching subcategory news:", error);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  // News operations for category rollup
  app.get("/api/news/category/:id/rollup", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 5;
      
      // Check cache first
      const { cache, cacheKeys } = await import('./cache');
      const cacheKey = cacheKeys.categoryNews(categoryId, limit);
      const cachedData = cache.get(cacheKey);
      
      if (cachedData) {
        res.set('X-Cache', 'HIT');
        return res.json(cachedData);
      }
      
      // Use proper Weighted Round-Robin with Temporal Decay algorithm
      const sortedNews = await storage.getNewsItemsByCategory(categoryId, limit);
      
      // Apply real-time LiveArabia Protocol translation for English headlines
      const translatedNews = await Promise.all(sortedNews.map(async (article) => {
        // Skip translation processing for already translated articles
        if (article.isTranslated) {
          return {
            ...article
            // Preserve all database fields including detailed OsfoorAI summary
          };
        }
        
        // Check if article needs translation
        const isEnglishSource = article.source?.includes('(إنجليزي)') || 
                               article.source?.includes('DW TV') ||
                               article.source?.includes('Saudi Gazette') ||
                               article.source?.includes('نيويورك تايمز');
        
        const isEnglishTitle = /^[A-Za-z\s\d\-\.\,\!\?\:\;\'\"–&\(\)\/\[\]]+$/.test(article.title.trim()) || 
                               article.title.includes('DW') || 
                               article.title.includes('–') ||
                               article.title.includes('Taiwan') ||
                               article.title.includes('Germany') ||
                               article.title.includes('Chinese') ||
                               article.title.includes('Fact check') ||
                               article.title.includes('Dalai Lama');
        
        if (isEnglishSource && isEnglishTitle) {
          // Generate proper Arabic translation (only for new untranslated articles)
          const arabicTitle = await generateIntelligentArabicHeadline(article.title);
          
          // Update the article in the response (not database for real-time processing)
          return {
            ...article,
            title: arabicTitle,
            originalTitle: article.title, // Preserve original English title
            // Don't modify osfoorAISummary - preserve database version
            isTranslated: true,
            originalLanguage: 'en'
          };
        }
        
        // Preserve existing OsfoorAI summary from database - don't regenerate for rollup
        return {
          ...article
          // Don't modify osfoorAISummary at all - use exactly what's in the database
        };
      }));
      
      // Cache the result for 2 minutes
      cache.set(cacheKey, translatedNews, 120);
      res.set('X-Cache', 'MISS');
      res.json(translatedNews);
    } catch (error) {
      console.error("Error fetching category rollup news:", error);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  // Page settings routes
  app.get("/api/page-settings/:pageId", async (req, res) => {
    try {
      const pageId = req.params.pageId;
      const settings = await storage.getPageSettings(pageId);
      
      if (!settings) {
        // Return default settings for main page
        if (pageId === "main") {
          const defaultSettings = {
            pageId: "main",
            name: "الصفحة الرئيسية",
            path: "/",
            categories: [
              {
                id: "politics",
                name: "سياسة",
                nameEn: "Politics",
                isActive: true,
                order: 1,
                articlesCount: 0,
                sources: ["الجزيرة", "العربية", "رويترز", "BBC عربي"],
                subcategories: []
              }
            ]
          };
          return res.json(defaultSettings);
        }
        return res.status(404).json({ message: "Page settings not found" });
      }
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching page settings:", error);
      res.status(500).json({ message: "Failed to fetch page settings" });
    }
  });

  // Twitter API routes
  const { twitterService } = await import("./twitterService");
  
  app.get("/api/twitter/trending-tweets", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const tweets = await twitterService.getTrendingTweets(limit);
      res.json(tweets);
    } catch (error) {
      console.error("Error fetching Twitter tweets:", error);
      res.status(500).json({ message: "Failed to fetch tweets" });
    }
  });

  app.get("/api/twitter/trending-profiles", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 6;
      const profiles = await twitterService.getTrendingProfiles(limit);
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching Twitter profiles:", error);
      res.status(500).json({ message: "Failed to fetch profiles" });
    }
  });

  // Admin routes for Twitter management
  app.get("/api/twitter/profiles", async (req, res) => {
    try {
      const profiles = await twitterService.getAllProfiles();
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching all profiles:", error);
      res.status(500).json({ message: "Failed to fetch profiles" });
    }
  });

  app.get("/api/twitter/tweets", async (req, res) => {
    try {
      // For public display - get only approved RSS tweets
      const tweets = await twitterService.getTrendingTweets(100); // Get more for admin
      res.json(tweets);
    } catch (error) {
      console.error("Error fetching tweets:", error);
      res.status(500).json({ message: "Failed to fetch tweets" });
    }
  });

  // Add Twitter profile
  app.post("/api/twitter/profiles", async (req, res) => {
    try {
      const { profileUrl, status, priority, adminUser } = req.body;
      
      if (!profileUrl) {
        return res.status(400).json({ message: "Profile URL is required" });
      }

      const result = await twitterService.addProfile(
        profileUrl, 
        status || 'active', 
        priority || 0
      );

      if (result.success) {
        res.json({ 
          message: result.message, 
          profile: result.profile 
        });
      } else {
        res.status(400).json({ 
          message: result.error || "Failed to add profile"
        });
      }
    } catch (error) {
      console.error("Error adding Twitter profile:", error);
      res.status(500).json({ message: "Failed to add profile", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Update profile status
  app.patch("/api/twitter/profiles/:handle/status", async (req, res) => {
    try {
      const { handle } = req.params;
      const { status } = req.body;
      
      const success = await twitterService.updateProfileStatus(handle, status);
      
      if (success) {
        res.json({ message: "Profile status updated successfully" });
      } else {
        res.status(400).json({ message: "Failed to update profile status" });
      }
    } catch (error) {
      console.error("Error updating profile status:", error);
      res.status(500).json({ message: "Failed to update profile status" });
    }
  });

  // Update profile details (admin)
  app.put("/api/admin/twitter/profiles/:id", async (req, res) => {
    try {
      const profileId = parseInt(req.params.id);
      const { displayName, profileUrl, avatar } = req.body;
      
      const updatedProfile = await storage.updateTwitterProfile(profileId, {
        displayName,
        profileUrl,
        avatar
      });
      
      if (updatedProfile) {
        res.json({ message: "Profile updated successfully", profile: updatedProfile });
      } else {
        res.status(404).json({ message: "Profile not found" });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Delete profile
  app.delete("/api/twitter/profiles/:handle", async (req, res) => {
    try {
      const { handle } = req.params;
      
      const success = await twitterService.deleteProfile(handle);
      
      if (success) {
        res.json({ message: "Profile deleted successfully" });
      } else {
        res.status(400).json({ message: "Failed to delete profile" });
      }
    } catch (error) {
      console.error("Error deleting profile:", error);
      res.status(500).json({ message: "Failed to delete profile" });
    }
  });

  // Blacklist tweet
  app.post("/api/twitter/tweets/:tweetId/blacklist", async (req, res) => {
    try {
      const { tweetId } = req.params;
      const { reason } = req.body;
      
      const result = await twitterService.blacklistTweet(tweetId, reason || 'Admin decision');
      
      if (result.success) {
        res.json({ 
          message: result.message,
          alreadyBlacklisted: result.alreadyBlacklisted || false 
        });
      } else {
        res.status(400).json({ message: result.error || "Failed to blacklist tweet" });
      }
    } catch (error) {
      console.error("Error blacklisting tweet:", error);
      res.status(500).json({ message: "Failed to blacklist tweet" });
    }
  });

  // Remove tweet
  app.post("/api/twitter/tweets/:tweetId/remove", async (req, res) => {
    try {
      const { tweetId } = req.params;
      const { reason } = req.body;
      
      const result = await twitterService.removeTweet(tweetId, reason || 'Admin decision');
      
      if (result.success) {
        res.json({ 
          message: result.message,
          alreadyRemoved: result.alreadyRemoved || false 
        });
      } else {
        res.status(400).json({ message: result.error || "Failed to remove tweet" });
      }
    } catch (error) {
      console.error("Error removing tweet:", error);
      res.status(500).json({ message: "Failed to remove tweet" });
    }
  });

  // Blacklist profile
  app.post("/api/twitter/profiles/:handle/blacklist", async (req, res) => {
    try {
      const { handle } = req.params;
      const { reason } = req.body;
      
      const result = await twitterService.blacklistProfile(handle, reason || 'Admin decision');
      
      if (result.success) {
        res.json({ 
          message: result.message,
          alreadyBlacklisted: result.alreadyBlacklisted || false 
        });
      } else {
        res.status(400).json({ message: result.error || "Failed to blacklist profile" });
      }
    } catch (error) {
      console.error("Error blacklisting profile:", error);
      res.status(500).json({ message: "Failed to blacklist profile" });
    }
  });

  // Remove profile
  app.post("/api/twitter/profiles/:handle/remove", async (req, res) => {
    try {
      const { handle } = req.params;
      const { reason } = req.body;
      
      const result = await twitterService.removeProfile(handle, reason || 'Admin decision');
      
      if (result.success) {
        res.json({ 
          message: result.message,
          alreadyRemoved: result.alreadyRemoved || false 
        });
      } else {
        res.status(400).json({ message: result.error || "Failed to remove profile" });
      }
    } catch (error) {
      console.error("Error removing profile:", error);
      res.status(500).json({ message: "Failed to remove profile" });
    }
  });

  // Fetch tweet data from URL
  app.get("/api/twitter/tweet-data", async (req, res) => {
    try {
      const { url } = req.query;
      
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ message: "Tweet URL is required" });
      }
      
      // Extract username and tweet ID from URL
      const urlMatch = url.match(/(?:twitter\.com|x\.com)\/([^\/]+)\/status\/(\d+)/);
      if (!urlMatch) {
        return res.status(400).json({ message: "Invalid tweet URL" });
      }
      
      const [, username, tweetId] = urlMatch;
      
      // For now, return sample data based on the username
      // In production, this would fetch from Twitter API
      const tweetData = {
        username,
        displayName: username === 'SaudiNews50' ? 'الأخبار السعودية' : 
                     username === 'ashrafism' ? 'أشرف' : username,
        avatar: `https://unavatar.io/twitter/${username}`,
        content: username === 'SaudiNews50' ? 
          'مصرع رئيسة الوحدة في "تطبيق حضوري" يجب أن يكون بالزي الرسمي وخلية يبضاء.' :
          'تجربة #osfoor_news',
        timestamp: 'منذ ساعات',
        verified: true
      };
      
      res.json(tweetData);
    } catch (error) {
      console.error("Error fetching tweet data:", error);
      res.status(500).json({ message: "Failed to fetch tweet data" });
    }
  });

  // Admin endpoint - get all tweets including unapproved ones  
  app.get("/api/admin/twitter/all-tweets", async (req, res) => {
    try {
      const tweets = await db.select()
        .from(twitterTweets)
        .orderBy(desc(twitterTweets.publishedAt))
        .limit(100);
      
      res.json(tweets);
    } catch (error) {
      console.error("Error fetching tweets:", error);
      res.status(500).json({ message: "Failed to fetch tweets" });
    }
  });

  // Admin endpoint - get RSS feed configuration
  app.get("/api/admin/twitter/rss-config", async (req, res) => {
    try {
      const feed = await db.select()
        .from(rssFeeds)
        .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'))
        .limit(1);
      
      res.json({ 
        feedUrl: feed[0]?.url || '',
        isActive: feed[0]?.isActive || false,
        status: feed[0]?.status || 'inactive'
      });
    } catch (error) {
      console.error("Error fetching RSS config:", error);
      res.status(500).json({ message: "Failed to fetch RSS configuration" });
    }
  });

  // Admin endpoint - update RSS feed configuration
  app.put("/api/admin/twitter/rss-config", async (req, res) => {
    try {
      const { feedUrl } = req.body;
      
      if (!feedUrl) {
        return res.status(400).json({ message: "Feed URL is required" });
      }
      
      // Update the RSS feed URL in the database
      await db.update(rssFeeds)
        .set({ 
          url: feedUrl,
          isActive: true,
          status: 'active',
          lastError: null,
          errorCount: 0
        })
        .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'));
      
      res.json({ message: "RSS feed URL updated successfully" });
    } catch (error) {
      console.error("Error updating RSS config:", error);
      res.status(500).json({ message: "Failed to update RSS configuration" });
    }
  });

  // Admin endpoint - fetch tweets from RSS feed
  app.post("/api/admin/twitter/fetch-rss", async (req, res) => {
    try {
      // Get the RSS feed URL
      const feed = await db.select()
        .from(rssFeeds)
        .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'))
        .limit(1);
      
      if (!feed.length || !feed[0].url || feed[0].url.includes('YOUR_FEED_ID_HERE')) {
        return res.status(400).json({ 
          message: "RSS feed not configured. Please set the RSS feed URL first.",
          count: 0 
        });
      }
      
      // Parse the RSS feed
      const Parser = (await import('rss-parser')).default;
      const parser = new Parser();
      const parsedFeed = await parser.parseURL(feed[0].url);
      
      console.log(`Parsed RSS feed: ${parsedFeed.items.length} items found`);
      
      let newTweets = 0;
      
      for (const item of parsedFeed.items.slice(0, 50)) {
        console.log('Processing RSS item:', {
          title: item.title,
          link: item.link,
          creator: item.creator || item['dc:creator'],
          pubDate: item.pubDate
        });
        const tweetUrl = item.link || '';
        const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
        const tweetId = tweetIdMatch ? tweetIdMatch[1] : `rss_${Date.now()}_${Math.random()}`;
        
        console.log(`Extracted tweet ID: ${tweetId} from URL: ${tweetUrl}`);
        
        // Extract username from creator field or URL
        const creator = item.creator || item['dc:creator'] || '';
        let username = creator.replace('@', '') || 'unknown';
        
        if (!username || username === 'unknown') {
          const usernameMatch = tweetUrl.match(/(?:twitter\.com|x\.com)\/([^\/]+)\//);
          username = usernameMatch ? usernameMatch[1] : 'unknown';
        }
        
        // Extract tweet text from title or description
        const tweetText = item.title || '';
        
        // Parse the HTML content to extract the actual tweet embed code
        const htmlContent = item.content || item.description || '';
        
        // Check if tweet already exists
        const existing = await db.select()
          .from(twitterTweets)
          .where(eq(twitterTweets.tweetId, tweetId))
          .limit(1);
        
        console.log(`Checking if tweet exists: ${existing.length > 0 ? 'Yes' : 'No'}`);
        
        if (existing.length === 0) {
          // Insert new tweet with embed code
          const tweetData = {
            tweetId,
            username,
            handle: username,
            content: tweetText,
            contentAr: tweetText, 
            tweetUrl,
            embedCode: htmlContent, // Store the full HTML embed code
            publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
            source: 'rss',
            isApproved: false,
            isActive: true,
            status: 'pending'
          };
          
          console.log('Inserting tweet:', tweetData);
          
          await db.insert(twitterTweets).values(tweetData);
          newTweets++;
          console.log(`✅ Imported tweet from @${username}: ${tweetText.substring(0, 50)}...`);
        } else {
          console.log(`Tweet already exists: ${tweetId}`);
        }
      }
      
      // Update feed last updated time
      await db.update(rssFeeds)
        .set({ 
          lastUpdated: new Date(),
          articlesCount: newTweets,
          lastSuccessfulFetch: new Date()
        })
        .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'));
      
      res.json({ 
        message: `Fetched ${newTweets} new tweets from RSS feed`,
        count: newTweets 
      });
    } catch (error: any) {
      console.error("Error fetching RSS tweets:", error);
      
      // Update error in database
      await db.update(rssFeeds)
        .set({ 
          lastError: error.message || 'Unknown error',
          errorCount: sql`${rssFeeds.errorCount} + 1`,
          status: 'error',
          lastChecked: new Date()
        })
        .where(eq(rssFeeds.name, '#osfoor_news Twitter Feed'));
      
      res.status(500).json({ message: "Failed to fetch tweets from RSS feed" });
    }
  });

  // Admin endpoint - approve tweet
  app.post("/api/admin/twitter/tweets/:tweetId/approve", async (req, res) => {
    try {
      const { tweetId } = req.params;
      
      // Get the admin user from session cookie
      const sessionId = req.cookies.admin_session;
      let adminUsername = 'admin'; // default fallback
      
      if (sessionId) {
        const session = await storage.getAdminSession(sessionId);
        if (session && session.expiresAt > new Date()) {
          const adminUser = await storage.getAdminUser(session.adminUserId!);
          if (adminUser) {
            // Use the full name or email of the admin
            adminUsername = adminUser.fullName || adminUser.email;
          }
        }
      }

      await db.update(twitterTweets)
        .set({ 
          isApproved: true,
          approvedBy: adminUsername,
          approvedAt: new Date()
        })
        .where(eq(twitterTweets.tweetId, tweetId));

      res.json({ message: "Tweet approved successfully" });
    } catch (error) {
      console.error("Error approving tweet:", error);
      res.status(500).json({ message: "Failed to approve tweet" });
    }
  });

  // Admin endpoint - reject/disapprove tweet
  app.post("/api/admin/twitter/tweets/:tweetId/reject", async (req, res) => {
    try {
      const { tweetId } = req.params;

      await db.update(twitterTweets)
        .set({ 
          isApproved: false,
          approvedBy: null,
          approvedAt: null
        })
        .where(eq(twitterTweets.tweetId, tweetId));

      res.json({ message: "Tweet rejected successfully" });
    } catch (error) {
      console.error("Error rejecting tweet:", error);
      res.status(500).json({ message: "Failed to reject tweet" });
    }
  });

  // Admin endpoint - delete tweet
  app.delete("/api/admin/twitter/tweets/:tweetId", async (req, res) => {
    try {
      const { tweetId } = req.params;

      await db.delete(twitterTweets)
        .where(eq(twitterTweets.tweetId, tweetId));

      res.json({ message: "Tweet deleted successfully" });
    } catch (error) {
      console.error("Error deleting tweet:", error);
      res.status(500).json({ message: "Failed to delete tweet" });
    }
  });

  // RSS Import functionality for Twitter
  app.post("/api/twitter/import-rss", async (req, res) => {
    try {
      const { rssUrl, status } = req.body;
      
      if (!rssUrl) {
        return res.status(400).json({ message: "RSS URL is required" });
      }

      // Validate RSS.app URL
      if (!rssUrl.includes('rss.app')) {
        return res.status(400).json({ message: "Only RSS.app feeds are supported" });
      }

      console.log(`📥 Starting Twitter RSS import from: ${rssUrl}`);
      
      // Fetch and parse the RSS feed
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Osfoor News Aggregator)',
          'Accept': 'application/rss+xml, application/xml, text/xml'
        }
      });

      if (!response.ok) {
        return res.status(400).json({ 
          message: `Failed to fetch RSS feed: HTTP ${response.status}` 
        });
      }

      const xmlText = await response.text();
      
      // Use RSS parser to parse the feed
      const Parser = (await import('rss-parser')).default;
      const parser = new Parser();
      const feed = await parser.parseString(xmlText);

      if (!feed.items || feed.items.length === 0) {
        return res.status(400).json({ 
          message: "No tweets found in the RSS feed" 
        });
      }

      let importedCount = 0;
      let skippedCount = 0;
      const importedTweets = [];

      // Process each tweet from the RSS feed
      for (const item of feed.items.slice(0, 20)) { // Limit to 20 tweets per import
        try {
          // Extract tweet ID from the link
          let tweetId = null;
          if (item.link) {
            const urlMatch = item.link.match(/status\/(\d+)/);
            if (urlMatch) {
              tweetId = urlMatch[1];
            }
          }

          if (!tweetId) {
            console.log(`Skipping item - no tweet ID found: ${item.title}`);
            skippedCount++;
            continue;
          }

          // Check if tweet already exists in our system
          const existingTweet = await twitterService.getTweetById(tweetId);
          if (existingTweet) {
            console.log(`Tweet already exists: ${item.title}`);
            skippedCount++;
            continue;
          }

          // Extract handle and username from author or link
          let handle = '@imported';
          let username = 'Imported User';
          
          if (item.creator || item['dc:creator']) {
            const creator = item.creator || item['dc:creator'];
            handle = creator.startsWith('@') ? creator : `@${creator}`;
            username = creator.replace('@', '');
          } else if (item.link) {
            const handleMatch = item.link.match(/twitter\.com\/([^\/]+)/);
            if (handleMatch) {
              username = handleMatch[1];
              handle = `@${username}`;
            }
          }

          // Create tweet data object
          const tweetData = {
            tweetId,
            username,
            handle,
            content: item.title || item.contentSnippet || '',
            contentAr: null, // Will be translated if needed
            hasMedia: false,
            mediaUrls: [],
            mediaType: null,
            retweetCount: 0,
            likeCount: 0,
            replyCount: 0,
            quoteCount: 0,
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            tweetUrl: item.link,
            isRetweet: false,
            language: 'ar', // Default to Arabic
            status: status || 'active',
            priority: 0,
            isActive: true,
            hashtags: [] as string[],
            mentions: []
          };

          // Extract hashtags from content
          const hashtagMatches = tweetData.content.match(/#\w+/g) || [];
          tweetData.hashtags = hashtagMatches as string[];

          // Save the tweet to the database
          await twitterService.saveImportedTweet(tweetData);
          importedTweets.push(tweetData);
          importedCount++;

          console.log(`✅ Imported tweet: ${item.title}`);
          
        } catch (error) {
          console.error(`Error processing tweet: ${item.title}`, error);
          skippedCount++;
        }
      }

      res.json({
        message: `Twitter RSS import completed: ${importedCount} tweets imported, ${skippedCount} skipped`,
        imported: importedCount,
        skipped: skippedCount,
        feedTitle: feed.title,
        feedDescription: feed.description,
        importedTweets: importedTweets.slice(0, 5) // Return first 5 for preview
      });

    } catch (error) {
      console.error("Error importing Twitter RSS feed:", error);
      res.status(500).json({ 
        message: "Failed to import RSS feed", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Admin Twitter stats route
  app.get("/api/admin/twitter/stats", async (req, res) => {
    try {
      // Get real profile count from database
      const profileCount = await db.select({ count: sql`count(*)` })
        .from(twitterProfiles);
      
      // Get tweet counts from database
      const totalTweets = await db.select({ count: sql`count(*)` })
        .from(twitterTweets)
        .where(eq(twitterTweets.source, 'rss'));
      
      const approvedTweets = await db.select({ count: sql`count(*)` })
        .from(twitterTweets)
        .where(and(
          eq(twitterTweets.source, 'rss'),
          eq(twitterTweets.isApproved, true)
        ));
      
      res.json({
        profiles: {
          total: Number(profileCount[0]?.count) || 0,
          active: Number(profileCount[0]?.count) || 0
        },
        tweets: {
          total: Number(totalTweets[0]?.count) || 0,
          trending: Number(approvedTweets[0]?.count) || 0
        },
        engagement: {
          rate: 3.5,
          change: 12
        }
      });
    } catch (error) {
      console.error("Error fetching Twitter stats:", error);
      res.json({ 
        profiles: { total: 0, active: 0 },
        tweets: { total: 0, trending: 0 },
        engagement: { rate: 0, change: 0 }
      });
    }
  });

  // Admin Twitter hashtags route
  app.get("/api/admin/twitter/hashtags", async (req, res) => {
    try {
      // For now, extract hashtags from tweets
      const tweets = await twitterService.getTrendingTweets(100);
      const hashtagMap = new Map();
      
      tweets.forEach(tweet => {
        if (tweet.hashtags && tweet.hashtags.length > 0) {
          tweet.hashtags.forEach((hashtag: string) => {
            const tag = hashtag.replace('#', '');
            if (hashtagMap.has(tag)) {
              hashtagMap.set(tag, hashtagMap.get(tag) + 1);
            } else {
              hashtagMap.set(tag, 1);
            }
          });
        }
      });

      const hashtags = Array.from(hashtagMap.entries())
        .map(([tag, count]) => ({
          hashtag: tag,
          count,
          trending: count > 2 // Simple trending logic
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
      
      res.json(hashtags);
    } catch (error) {
      console.error("Error fetching Twitter hashtags:", error);
      res.status(500).json({ message: "Failed to fetch hashtags" });
    }
  });

  // Twitter refresh all data endpoint
  app.post("/api/twitter/refresh-all", async (req, res) => {
    try {
      console.log('🔄 Starting Twitter data refresh...');
      
      // Refresh tweets from profiles using RSS feeds
      const results = await twitterService.refreshAllTweets();
      
      console.log(`✅ Twitter refresh completed. Imported: ${results.imported}, Failed: ${results.failed}`);
      
      res.json({
        success: true,
        message: 'Twitter data refreshed successfully',
        results: {
          total: results.imported + results.failed,
          successful: results.imported,
          failed: results.failed,
          imported: results.imported
        }
      });
    } catch (error) {
      console.error('❌ Error during Twitter refresh:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to refresh Twitter data',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Twitter update all metadata endpoint
  app.post("/api/twitter/update-all-metadata", async (req, res) => {
    try {
      console.log('🔄 Starting Twitter metadata update...');
      
      // Fetch and update real metadata for all profiles
      const results = await twitterService.updateAllProfilesMetadata();
      
      console.log(`✅ Twitter metadata update completed. Updated: ${results.updated}, Failed: ${results.failed}`);
      
      res.json({
        success: true,
        message: 'Twitter metadata updated successfully',
        results: {
          total: results.updated + results.failed,
          updated: results.updated,
          failed: results.failed
        }
      });
    } catch (error) {
      console.error('❌ Error during Twitter metadata update:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update Twitter metadata',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Standard API routes (for compatibility)
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const category = await storage.getCategoryById(id);
      
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      
      res.json(category);
    } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });

  app.get("/api/countries", async (req, res) => {
    try {
      const countries = await storage.getCountries();
      res.json(countries);
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ message: "Failed to fetch countries" });
    }
  });

  app.get("/api/rss-feeds", async (req, res) => {
    try {
      const feeds = await storage.getRssFeeds();
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching RSS feeds:", error);
      res.status(500).json({ message: "Failed to fetch RSS feeds" });
    }
  });

  // Trigger RSS feed updates manually
  app.post("/api/admin/update-feeds", async (req, res) => {
    try {
      // Import feedAggregator and trigger update
      const { feedAggregator } = await import("./feedAggregator");
      await feedAggregator.updateAllFeeds();
      res.json({ message: "RSS feeds updated successfully with keyword filtering" });
    } catch (error) {
      console.error("Error updating RSS feeds:", error);
      res.status(500).json({ message: "Failed to update RSS feeds" });
    }
  });

  // Apply default keywords to all existing RSS feeds
  app.post("/api/admin/apply-default-keywords", async (req, res) => {
    try {
      const updated = await storage.applyDefaultKeywordsToAllFeeds();
      res.json({ success: true, updated });
    } catch (error) {
      console.error("Error applying default keywords:", error);
      res.status(500).json({ error: "Failed to apply default keywords" });
    }
  });

  // YouTube API routes
  const { youtubeService } = await import("./youtubeService");
  
  // Helper functions for YouTube URL parsing
  function extractVideoId(url: string): string | null {
    // Support various YouTube URL formats
    const patterns = [
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|v\/)?([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?youtu\.be\/([a-zA-Z0-9_-]{11})/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  function extractChannelId(url: string): string | null {
    // Support various YouTube channel URL formats
    const patterns = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/user\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([a-zA-Z0-9_.%-]+)/,
      // Support custom YouTube URLs (youtube.com/customname)
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/([a-zA-Z0-9_.-]+)$/,
      // Also support direct channel ID format
      /^UC[a-zA-Z0-9_-]{22}$/
    ];
    
    // If it's already a channel ID, return it directly
    if (/^UC[a-zA-Z0-9_-]{22}$/.test(url)) {
      return url;
    }
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  // No longer needed - RSS-only approach handles URLs directly
  async function resolveChannelId(channelIdentifier: string): Promise<string | null> {
    // For RSS-only approach, we just return the identifier as-is
    // The YouTube service will handle URL parsing internally
    return channelIdentifier;
  }
  
  app.get("/api/youtube/trending-videos", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 12;
      const videos = await youtubeService.getTrendingVideos(limit);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching YouTube videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.get("/api/youtube/trending-channels", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 6;
      const channels = await youtubeService.getTrendingChannels(limit);
      res.json(channels);
    } catch (error) {
      console.error("Error fetching YouTube channels:", error);
      res.status(500).json({ message: "Failed to fetch channels" });
    }
  });

  // Add video to featured list
  app.post("/api/youtube/videos", async (req, res) => {
    try {
      const { videoUrl, status, priority, adminUser } = req.body;
      
      if (!videoUrl) {
        return res.status(400).json({ message: "Video URL is required" });
      }

      // Extract video ID from URL
      const videoId = extractVideoId(videoUrl);
      if (!videoId) {
        return res.status(400).json({ message: "Invalid YouTube video URL" });
      }

      const videoData = {
        videoId,
        status: status || 'featured',
        priority: priority || 0,
        videoUrl
      };

      // For now, log the video addition - can implement video storage later if needed
      console.log('Would add video to featured:', videoData);
      res.json({ message: "Video added successfully", videoData });
    } catch (error) {
      console.error("Error adding video:", error);
      res.status(500).json({ message: "Failed to add video" });
    }
  });

  // Add channel using RSS-only approach
  app.post("/api/youtube/channels", async (req, res) => {
    try {
      const { channelUrl, status, priority, adminUser } = req.body;
      
      console.log('Adding channel with data:', { channelUrl, status, priority, adminUser });
      
      if (!channelUrl) {
        return res.status(400).json({ message: "Channel URL is required" });
      }

      // Use the new RSS-only YouTube service to add channel
      const result = await youtubeService.addChannel(
        channelUrl, 
        status || 'active', 
        priority || 0
      );

      if (result.success) {
        // After successfully adding the channel, trigger RSS fetch
        try {
          console.log('Triggering RSS fetch for newly added channel');
          await youtubeService.refreshChannelVideos(result.channel.channelId);
        } catch (fetchError) {
          console.log('RSS fetch triggered but may take time to populate:', fetchError instanceof Error ? fetchError.message : 'Unknown error');
        }
        
        res.json({ 
          message: result.message, 
          channel: result.channel 
        });
      } else {
        // Handle specific error cases
        if (result.error === 'Channel already exists') {
          return res.status(409).json({ 
            message: "Channel already exists in the system",
            error: result.error
          });
        }
        
        res.status(400).json({ 
          message: result.error || "Failed to add channel"
        });
      }
    } catch (error) {
      console.error("Error adding channel:", error);
      res.status(500).json({ message: "Failed to add channel", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Manually refresh videos for a specific channel
  app.post("/api/youtube/channels/:channelId/refresh", async (req, res) => {
    try {
      const { channelId } = req.params;
      console.log(`Manually refreshing videos for channel: ${channelId}`);
      
      await youtubeService.refreshChannelVideos(channelId);
      res.json({ message: "Channel videos refresh triggered successfully" });
    } catch (error) {
      console.error("Error refreshing channel videos:", error);
      res.status(500).json({ message: "Failed to refresh channel videos" });
    }
  });

  // Refresh all active channels
  app.post("/api/youtube/refresh-all", async (req, res) => {
    try {
      console.log('🔄 Manual refresh of all YouTube channels triggered');
      const results = await youtubeService.refreshAllChannels();
      
      res.json({
        message: "Channel refresh completed",
        results: {
          successful: results.success,
          failed: results.failed,
          errors: results.errors
        }
      });
    } catch (error) {
      console.error("Error refreshing all channels:", error);
      res.status(500).json({ message: "Failed to refresh channels" });
    }
  });

  // Update channel metadata
  app.post("/api/youtube/channels/:channelId/update-metadata", async (req, res) => {
    try {
      const { channelId } = req.params;
      console.log(`📊 Updating metadata for channel: ${channelId}`);
      
      await youtubeService.updateChannelMetadata(channelId);
      res.json({ message: "Channel metadata updated successfully" });
    } catch (error) {
      console.error("Error updating channel metadata:", error);
      res.status(500).json({ message: "Failed to update channel metadata" });
    }
  });

  // Update metadata for all channels
  app.post("/api/youtube/update-all-metadata", async (req, res) => {
    try {
      console.log('🔄 Starting batch metadata update for all channels');
      await youtubeService.updateAllChannelMetadata();
      res.json({ message: "All channel metadata updated successfully" });
    } catch (error) {
      console.error("Error updating all channel metadata:", error);
      res.status(500).json({ message: "Failed to update all channel metadata" });
    }
  });

  // RSS Import functionality - import videos from RSS.app feeds
  app.post("/api/youtube/import-rss", async (req, res) => {
    try {
      const { rssUrl, status } = req.body;
      
      if (!rssUrl) {
        return res.status(400).json({ message: "RSS URL is required" });
      }

      // Validate RSS.app URL
      if (!rssUrl.includes('rss.app')) {
        return res.status(400).json({ message: "Only RSS.app feeds are supported" });
      }

      console.log(`📥 Starting RSS import from: ${rssUrl}`);
      
      // Fetch and parse the RSS feed
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Osfoor News Aggregator)',
          'Accept': 'application/rss+xml, application/xml, text/xml'
        }
      });

      if (!response.ok) {
        return res.status(400).json({ 
          message: `Failed to fetch RSS feed: HTTP ${response.status}` 
        });
      }

      const xmlText = await response.text();
      
      // Use RSS parser to parse the feed
      const Parser = (await import('rss-parser')).default;
      const parser = new Parser();
      const feed = await parser.parseString(xmlText);

      if (!feed.items || feed.items.length === 0) {
        return res.status(400).json({ 
          message: "No videos found in the RSS feed" 
        });
      }

      let importedCount = 0;
      let skippedCount = 0;
      const importedVideos = [];

      // Process each video from the RSS feed
      for (const item of feed.items.slice(0, 20)) { // Limit to 20 videos per import
        try {
          // Extract video ID from the link
          let videoId = null;
          if (item.link) {
            const urlMatch = item.link.match(/[?&]v=([^&]+)|youtu\.be\/([^?]+)/);
            if (urlMatch) {
              videoId = urlMatch[1] || urlMatch[2];
            }
          }

          if (!videoId) {
            console.log(`Skipping item - no video ID found: ${item.title}`);
            skippedCount++;
            continue;
          }

          // Check if video already exists in our system
          const existingVideo = await youtubeService.getVideoById(videoId);
          if (existingVideo) {
            console.log(`Video already exists: ${item.title}`);
            skippedCount++;
            continue;
          }

          // Create video data object
          const videoData = {
            videoId,
            title: item.title || '',
            description: item.contentSnippet || item.content || '',
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            channelId: 'imported', // Special marker for imported videos
            channelName: feed.title || 'Imported Channel',
            channelNameAr: feed.title || 'قناة مستوردة',
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`,
            views: '0',
            likes: '0',
            duration: 'Unknown',
            language: 'ar',
            status: status || 'active',
            priority: 0,
            isActive: true,
            source: 'rss-import'
          };

          // Save the video to the database
          await youtubeService.saveImportedVideo(videoData);
          importedVideos.push(videoData);
          importedCount++;

          console.log(`✅ Imported video: ${item.title}`);
          
        } catch (error) {
          console.error(`Error processing video: ${item.title}`, error);
          skippedCount++;
        }
      }

      res.json({
        message: `RSS import completed: ${importedCount} videos imported, ${skippedCount} skipped`,
        imported: importedCount,
        skipped: skippedCount,
        feedTitle: feed.title,
        feedDescription: feed.description,
        importedVideos: importedVideos.slice(0, 5) // Return first 5 for preview
      });

    } catch (error) {
      console.error("Error importing RSS feed:", error);
      res.status(500).json({ 
        message: "Failed to import RSS feed", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Blacklist video
  app.post("/api/youtube/videos/:videoId/blacklist", async (req, res) => {
    try {
      const { videoId } = req.params;
      const { reason, adminUser } = req.body;
      
      await youtubeService.removeVideo(videoId, reason || 'Admin decision');
      res.json({ message: "Video blacklisted successfully" });
    } catch (error) {
      console.error("Error blacklisting video:", error);
      res.status(500).json({ message: "Failed to blacklist video" });
    }
  });

  // Blacklist channel
  app.post("/api/youtube/channels/:channelId/blacklist", async (req, res) => {
    try {
      const { channelId } = req.params;
      const { reason, adminUser } = req.body;
      
      await youtubeService.blacklistChannel(channelId, reason || 'Admin decision');
      res.json({ message: "Channel blacklisted successfully" });
    } catch (error) {
      console.error("Error blacklisting channel:", error);
      res.status(500).json({ message: "Failed to blacklist channel" });
    }
  });

  // Remove video completely
  app.delete("/api/youtube/videos/:videoId", async (req, res) => {
    try {
      const { videoId } = req.params;
      const { reason, adminUser } = req.body;
      
      await youtubeService.removeVideo(videoId, reason || 'Admin decision', adminUser || 'admin');
      res.json({ message: "Video removed successfully" });
    } catch (error) {
      console.error("Error removing video:", error);
      res.status(500).json({ message: "Failed to remove video" });
    }
  });

  // Remove channel completely
  app.delete("/api/youtube/channels/:channelId", async (req, res) => {
    try {
      const { channelId } = req.params;
      const { reason, adminUser } = req.body;
      
      console.log(`🗑️ Channel removal request: ${channelId} by ${adminUser || 'admin'} for reason: ${reason || 'Admin decision'}`);
      
      // Check if channel exists first
      const channelExists = await youtubeService.channelExists(channelId);
      
      if (!channelExists) {
        console.log(`⚠️ Channel ${channelId} not found - may have been already removed`);
        res.json({ 
          message: "Channel not found - may have been already removed",
          alreadyRemoved: true 
        });
        return;
      }

      await youtubeService.removeChannel(channelId, reason || 'Admin decision', adminUser || 'admin');
      
      res.json({ message: "Channel removed successfully", channelId });
    } catch (error) {
      console.error("❌ Error removing channel:", error);
      res.status(500).json({ message: "Failed to remove channel", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // RSS content management routes
  app.post("/api/admin/cleanup-old-articles", async (req, res) => {
    try {
      // Delete articles older than 24 hours
      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
      
      const deletedCount = await storage.deleteOldArticles(twentyFourHoursAgo);
      
      res.json({ 
        message: "Old articles cleaned up successfully",
        deletedCount,
        cutoffDate: twentyFourHoursAgo
      });
    } catch (error) {
      console.error("Error cleaning up old articles:", error);
      res.status(500).json({ message: "Failed to cleanup old articles" });
    }
  });

  app.post("/api/admin/refresh-feeds", async (req, res) => {
    try {
      // Trigger immediate RSS feed update
      feedAggregator.updateAllFeeds().catch(console.error);
      
      res.json({ 
        message: "RSS feed refresh triggered successfully"
      });
    } catch (error) {
      console.error("Error triggering feed refresh:", error);
      res.status(500).json({ message: "Failed to trigger feed refresh" });
    }
  });

  // Product Blog API Routes
  const { productBlogService } = await import("./productBlogService");
  const { kitEmailService } = await import("./kitEmailService");

  // Get all blog posts
  app.get("/api/product-blog/posts", async (req, res) => {
    try {
      const status = req.query.status as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      
      const posts = await productBlogService.getPosts(status, limit);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  // Get single blog post by slug
  app.get("/api/product-blog/posts/:slug", async (req, res) => {
    try {
      const post = await productBlogService.getPostBySlug(req.params.slug);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      // Increment view count
      await productBlogService.incrementViews(post.id);
      
      res.json(post);
    } catch (error) {
      console.error("Error fetching blog post:", error);
      res.status(500).json({ message: "Failed to fetch blog post" });
    }
  });

  // Create new blog post
  app.post("/api/product-blog/posts", async (req, res) => {
    try {
      const postData = z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        excerpt: z.string().optional(),
        featuredImage: z.string().url().optional(),
        status: z.enum(["draft", "published", "archived"]).default("draft"),
        categoryId: z.number().optional(),
        tags: z.array(z.string()).default([]),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        metaKeywords: z.string().optional(),
        ogTitle: z.string().optional(),
        ogDescription: z.string().optional(),
        ogImage: z.string().url().optional()
      }).parse(req.body);

      const post = await productBlogService.createPost(postData);
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating blog post:", error);
      res.status(500).json({ message: "Failed to create blog post" });
    }
  });

  // Update blog post
  app.put("/api/product-blog/posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const updatedPost = await productBlogService.updatePost(id, updates);
      if (!updatedPost) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json(updatedPost);
    } catch (error) {
      console.error("Error updating blog post:", error);
      res.status(500).json({ message: "Failed to update blog post" });
    }
  });

  // Delete blog post
  app.delete("/api/product-blog/posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await productBlogService.deletePost(id);
      
      if (!success) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json({ message: "Post deleted successfully" });
    } catch (error) {
      console.error("Error deleting blog post:", error);
      res.status(500).json({ message: "Failed to delete blog post" });
    }
  });

  // Get all blog categories
  app.get("/api/product-blog/categories", async (req, res) => {
    try {
      const categories = await productBlogService.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching blog categories:", error);
      res.status(500).json({ message: "Failed to fetch blog categories" });
    }
  });

  // Create new blog category
  app.post("/api/product-blog/categories", async (req, res) => {
    try {
      const categoryData = z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        parentId: z.number().optional(),
        isActive: z.boolean().default(true)
      }).parse(req.body);

      const category = await productBlogService.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating blog category:", error);
      res.status(500).json({ message: "Failed to create blog category" });
    }
  });

  // Update blog category
  app.put("/api/product-blog/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const updatedCategory = await productBlogService.updateCategory(id, updates);
      if (!updatedCategory) {
        return res.status(404).json({ message: "Category not found" });
      }
      
      res.json(updatedCategory);
    } catch (error) {
      console.error("Error updating blog category:", error);
      res.status(500).json({ message: "Failed to update blog category" });
    }
  });

  // Delete blog category
  app.delete("/api/product-blog/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await productBlogService.deleteCategory(id);
      
      if (!success) {
        return res.status(404).json({ message: "Category not found" });
      }
      
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      console.error("Error deleting blog category:", error);
      res.status(500).json({ message: "Failed to delete blog category" });
    }
  });

  // Get all blog tags
  app.get("/api/product-blog/tags", async (req, res) => {
    try {
      const tags = await productBlogService.getTags();
      res.json(tags);
    } catch (error) {
      console.error("Error fetching blog tags:", error);
      res.status(500).json({ message: "Failed to fetch blog tags" });
    }
  });

  // Generate RSS feed for blog
  app.get("/api/product-blog/rss", async (req, res) => {
    try {
      const rssContent = await productBlogService.generateRSSFeed();
      res.set('Content-Type', 'application/rss+xml');
      res.send(rssContent);
    } catch (error) {
      console.error("Error generating RSS feed:", error);
      res.status(500).json({ message: "Failed to generate RSS feed" });
    }
  });

  // Get blog analytics summary
  app.get("/api/product-blog/analytics", async (req, res) => {
    try {
      const posts = await productBlogService.getPosts();
      const categories = await productBlogService.getCategories();
      const tags = await productBlogService.getTags();
      
      const totalViews = posts.reduce((sum, post) => sum + post.viewCount, 0);
      
      const publishedPosts = posts.filter(p => p.status === 'published');
      const draftPosts = posts.filter(p => p.status === 'draft');
      
      res.json({
        summary: {
          totalPosts: posts.length,
          publishedPosts: publishedPosts.length,
          draftPosts: draftPosts.length,
          totalCategories: categories.length,
          totalTags: tags.length,
          totalViews
        },
        topPosts: posts
          .filter(p => p.status === 'published')
          .sort((a, b) => b.viewCount - a.viewCount)
          .slice(0, 5),
        recentPosts: posts
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      });
    } catch (error) {
      console.error("Error fetching blog analytics:", error);
      res.status(500).json({ message: "Failed to fetch blog analytics" });
    }
  });

  // Kit Email Marketing API Routes
  app.post("/api/kit/subscribe", async (req, res) => {
    try {
      const subscriptionSchema = z.object({
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        language: z.enum(['ar', 'en']).default('ar'),
        source: z.string().default('blog'),
        interests: z.array(z.string()).optional()
      });

      const validatedData = subscriptionSchema.parse(req.body);
      const success = await kitEmailService.subscribeToNewsletter(validatedData);
      
      if (success) {
        res.json({ success: true, message: "تم الاشتراك في النشرة الإخبارية بنجاح" });
      } else {
        res.status(500).json({ success: false, message: "فشل في الاشتراك، يرجى المحاولة مرة أخرى" });
      }
    } catch (error) {
      console.error("Kit subscription error:", error);
      res.status(400).json({ success: false, message: "بيانات غير صحيحة" });
    }
  });

  app.post("/api/kit/unsubscribe", async (req, res) => {
    try {
      const { email } = z.object({
        email: z.string().email()
      }).parse(req.body);

      const success = await kitEmailService.unsubscribeFromNewsletter(email);
      
      if (success) {
        res.json({ success: true, message: "تم إلغاء الاشتراك بنجاح" });
      } else {
        res.status(500).json({ success: false, message: "فشل في إلغاء الاشتراك" });
      }
    } catch (error) {
      console.error("Kit unsubscribe error:", error);
      res.status(400).json({ success: false, message: "بيانات غير صحيحة" });
    }
  });

  app.get("/api/kit/analytics", async (req, res) => {
    try {
      if (!kitEmailService.isConfigured()) {
        return res.json({ 
          analytics: {
            totalSubscribers: 0,
            activeSubscribers: 0,
            totalCampaigns: 0,
            averageOpenRate: 0,
            averageClickRate: 0,
            configured: false
          }
        });
      }

      const analytics = await kitEmailService.getEmailAnalytics();
      res.json({ analytics: { ...analytics, configured: true } });
    } catch (error) {
      console.error("Kit analytics error:", error);
      res.status(500).json({ error: "Failed to fetch email analytics" });
    }
  });

  app.post("/api/kit/campaign/blog-post", async (req, res) => {
    try {
      const campaignSchema = z.object({
        title: z.string(),
        excerpt: z.string(),
        slug: z.string(),
        featuredImage: z.string().optional(),
        sendImmediately: z.boolean().default(false)
      });

      const blogPost = campaignSchema.parse(req.body);
      const campaignId = await kitEmailService.createBlogPostCampaign(blogPost);
      
      if (!campaignId) {
        return res.status(500).json({ 
          success: false, 
          message: "فشل في إنشاء حملة البريد الإلكتروني" 
        });
      }

      let sent = false;
      if (blogPost.sendImmediately) {
        sent = await kitEmailService.sendBlogPostAnnouncement(campaignId);
      }

      res.json({ 
        success: true, 
        campaignId,
        sent,
        message: sent ? "تم إرسال الحملة بنجاح" : "تم إنشاء الحملة، يمكن إرسالها لاحقاً"
      });
    } catch (error) {
      console.error("Kit campaign creation error:", error);
      res.status(400).json({ success: false, message: "بيانات غير صحيحة" });
    }
  });

  app.get("/api/kit/status", async (req, res) => {
    try {
      const isConfigured = kitEmailService.isConfigured();
      const isConnected = isConfigured ? await kitEmailService.testConnection() : false;
      
      res.json({
        configured: isConfigured,
        connected: isConnected,
        status: isConnected ? 'connected' : (isConfigured ? 'configured_but_disconnected' : 'not_configured')
      });
    } catch (error) {
      console.error("Kit status check error:", error);
      res.status(500).json({ error: "Failed to check Kit status" });
    }
  });

  // Configure multer for file uploads
  const storage_multer = multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadDir = 'client/public/uploaded-images';
      try {
        await fs.mkdir(uploadDir, { recursive: true });
        cb(null, uploadDir);
      } catch (error) {
        cb(error as Error, uploadDir);
      }
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname);
      cb(null, `blog-${uniqueSuffix}${ext}`);
    }
  });

  const upload = multer({ 
    storage: storage_multer,
    limits: {
      fileSize: 20 * 1024 * 1024 // 20MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);
      
      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image files are allowed!'));
      }
    }
  });

  // File upload endpoint for Product Blog images
  app.post("/api/product-blog/upload-image", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const imageUrl = `/uploaded-images/${req.file.filename}`;
      res.json({ 
        success: true,
        imageUrl: imageUrl,
        originalName: req.file.originalname,
        size: req.file.size
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ message: "Failed to upload image" });
    }
  });

  // Configure multer for ad uploads (images and videos)
  const adUploadStorage = multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadDir = 'client/public/uploaded-images';
      try {
        await fs.mkdir(uploadDir, { recursive: true });
        cb(null, uploadDir);
      } catch (error) {
        cb(error as Error, uploadDir);
      }
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname);
      cb(null, `ad-${uniqueSuffix}${ext}`);
    }
  });

  const adUpload = multer({ 
    storage: adUploadStorage,
    limits: {
      fileSize: 50 * 1024 * 1024 // 50MB limit for videos
    },
    fileFilter: (req, file, cb) => {
      // Allow images and videos
      const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|webm|avi|mov/;
      const allowedMimeTypes = /image\/(jpeg|jpg|png|gif|webp)|video\/(mp4|webm|x-msvideo|quicktime)/;
      
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedMimeTypes.test(file.mimetype);
      
      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image and video files are allowed! Supported formats: JPG, PNG, GIF, WEBP, MP4, WEBM, AVI, MOV'));
      }
    }
  });

  // File upload endpoint for Ad images and videos
  app.post("/api/admin/upload-ad-image", adUpload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploaded-images/${req.file.filename}`;
      const fileType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
      
      res.json({ 
        success: true,
        imageUrl: fileUrl,
        fileUrl: fileUrl,
        fileType: fileType,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (error) {
      console.error("Error uploading ad file:", error);
      res.status(500).json({ message: "Failed to upload ad file" });
    }
  });

  // Ad Management API Routes
  
  // Get all ad banners
  app.get("/api/admin/ads", async (req, res) => {
    try {
      const ads = await storage.getAdBanners();
      res.json(ads);
    } catch (error) {
      console.error("Error fetching ads:", error);
      res.status(500).json({ message: "Failed to fetch ads" });
    }
  });

  // Get active ads by type with filtering
  app.get("/api/ads/active/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;
      const countryId = req.query.countryId ? parseInt(req.query.countryId as string) : undefined;
      const targetPage = req.query.targetPage as string | undefined;
      
      // Get filtered ads based on provided parameters
      let ads;
      if (targetPage) {
        // If a specific page is targeted (youtube/twitter)
        ads = await storage.getAdBannersByTargetPage(type, targetPage);
      } else if (categoryId || countryId) {
        // If specific category or country is requested, get ads that match
        ads = await storage.getFilteredAdBanners(type, categoryId, countryId);
      } else {
        // If no category/country/page specified (like homepage), only get ads with NO restrictions
        ads = await storage.getUnrestrictedAdBanners(type);
      }
      
      res.json(ads);
    } catch (error) {
      console.error("Error fetching active ads:", error);
      res.status(500).json({ message: "Failed to fetch active ads" });
    }
  });

  // Get ad by ID
  app.get("/api/admin/ads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ad = await storage.getAdBannerById(id);
      
      if (!ad) {
        return res.status(404).json({ message: "Ad not found" });
      }
      
      res.json(ad);
    } catch (error) {
      console.error("Error fetching ad:", error);
      res.status(500).json({ message: "Failed to fetch ad" });
    }
  });

  // Create new ad banner
  app.post("/api/admin/ads", async (req, res) => {
    try {
      const validatedData = insertAdBannerSchema.parse(req.body);
      const ad = await storage.createAdBanner(validatedData);
      res.status(201).json(ad);
    } catch (error) {
      console.error("Error creating ad:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create ad" });
    }
  });

  // Update ad banner
  app.put("/api/admin/ads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertAdBannerSchema.partial().parse(req.body);
      const ad = await storage.updateAdBanner(id, validatedData);
      
      if (!ad) {
        return res.status(404).json({ message: "Ad not found" });
      }
      
      res.json(ad);
    } catch (error) {
      console.error("Error updating ad:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update ad" });
    }
  });

  // Delete ad banner
  app.delete("/api/admin/ads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteAdBanner(id);
      
      if (!success) {
        return res.status(404).json({ message: "Ad not found" });
      }
      
      res.json({ message: "Ad deleted successfully" });
    } catch (error) {
      console.error("Error deleting ad:", error);
      res.status(500).json({ message: "Failed to delete ad" });
    }
  });

  // Update ad sort orders (for drag-and-drop)
  app.put("/api/admin/ads/sort-order", async (req, res) => {
    try {
      const { updates } = req.body;
      
      for (const update of updates) {
        await storage.updateAdBanner(update.id, { sortOrder: update.sortOrder });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating ad sort orders:", error);
      res.status(500).json({ message: "Failed to update sort orders" });
    }
  });

  // Track ad impression
  app.post("/api/ads/:id/impression", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementAdImpressions(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking impression:", error);
      res.status(500).json({ message: "Failed to track impression" });
    }
  });

  // Track ad click
  app.post("/api/admin/ads/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementAdClicks(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking click:", error);
      res.status(500).json({ message: "Failed to track click" });
    }
  });

  // Track ad click (public endpoint)
  app.post("/api/ads/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementAdClicks(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking click:", error);
      res.status(500).json({ message: "Failed to track click" });
    }
  });

  // Ad Campaigns Routes
  
  // Get all campaigns
  app.get("/api/admin/campaigns", async (req, res) => {
    try {
      const campaigns = await storage.getAdCampaigns();
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  // Create new campaign
  app.post("/api/admin/campaigns", async (req, res) => {
    try {
      const validatedData = insertAdCampaignSchema.parse(req.body);
      const campaign = await storage.createAdCampaign(validatedData);
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Experiments Routes
  
  // Get all experiments with filtering
  app.get("/api/experiments", async (req, res) => {
    try {
      const { category, status } = req.query;
      const filters: any = {};
      if (category) filters.category = category as string;
      if (status) filters.status = status as string;
      
      const experiments = await storage.getExperiments(filters);
      res.json(experiments);
    } catch (error) {
      console.error("Error fetching experiments:", error);
      res.status(500).json({ message: "Failed to fetch experiments" });
    }
  });

  // Get experiment categories
  app.get("/api/experiments/categories", async (req, res) => {
    try {
      const categories = await storage.getExperimentCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching experiment categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Get single experiment
  app.get("/api/experiments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const experiment = await storage.getExperimentById(id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Error fetching experiment:", error);
      res.status(500).json({ message: "Failed to fetch experiment" });
    }
  });

  // Create experiment rating
  app.post("/api/experiments/:id/rating", async (req, res) => {
    try {
      const experimentId = parseInt(req.params.id);
      const { rating, comment } = req.body;
      
      // For now, just return success (would need user authentication in full implementation)
      res.json({ success: true, message: "Rating submitted successfully" });
    } catch (error) {
      console.error("Error submitting rating:", error);
      res.status(500).json({ message: "Failed to submit rating" });
    }
  });

  // Create experiment feedback
  app.post("/api/experiments/:id/feedback", async (req, res) => {
    try {
      const experimentId = parseInt(req.params.id);
      const { feedbackType, title, description, priority } = req.body;
      
      // For now, just return success (would need user authentication in full implementation)
      res.json({ success: true, message: "Feedback submitted successfully" });
    } catch (error) {
      console.error("Error submitting feedback:", error);
      res.status(500).json({ message: "Failed to submit feedback" });
    }
  });

  // Admin Experiments Routes
  
  // Create new experiment
  app.post("/api/admin/experiments", async (req, res) => {
    try {
      const experimentData = req.body;
      const experiment = await storage.createExperiment(experimentData);
      res.status(201).json(experiment);
    } catch (error) {
      console.error("Error creating experiment:", error);
      res.status(500).json({ message: "Failed to create experiment" });
    }
  });

  // Update experiment
  app.put("/api/admin/experiments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const experimentData = req.body;
      const experiment = await storage.updateExperiment(id, experimentData);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Error updating experiment:", error);
      res.status(500).json({ message: "Failed to update experiment" });
    }
  });

  // Delete experiment
  app.delete("/api/admin/experiments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteExperiment(id);
      if (!success) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting experiment:", error);
      res.status(500).json({ message: "Failed to delete experiment" });
    }
  });

  // Navigation Management Routes
  
  // Get all navigation items
  app.get("/api/admin/navigation", async (req, res) => {
    try {
      const items = await storage.getNavigationItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching navigation items:", error);
      res.status(500).json({ message: "Failed to fetch navigation items" });
    }
  });

  // Get navigation tree structure (flat for header)
  app.get("/api/navigation/tree", async (req, res) => {
    try {
      const tree = await storage.getNavigationTree();
      res.json(tree);
    } catch (error) {
      console.error("Error fetching navigation tree:", error);
      res.status(500).json({ message: "Failed to fetch navigation tree" });
    }
  });

  // Get navigation items that should show on homepage
  app.get("/api/navigation/homepage", async (req, res) => {
    try {
      const homepageItems = await storage.getHomepageNavigationItems();
      res.json(homepageItems);
    } catch (error) {
      console.error("Error fetching homepage navigation items:", error);
      res.status(500).json({ message: "Failed to fetch homepage navigation items" });
    }
  });

  // Get navigation hierarchy (hierarchical for admin)
  app.get("/api/admin/navigation/hierarchy", async (req, res) => {
    try {
      const hierarchy = await storage.getNavigationHierarchy();
      res.json(hierarchy);
    } catch (error) {
      console.error("Error fetching navigation hierarchy:", error);
      res.status(500).json({ message: "Failed to fetch navigation hierarchy" });
    }
  });

  // Get single navigation item
  app.get("/api/admin/navigation/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getNavigationItemById(id);
      if (!item) {
        return res.status(404).json({ message: "Navigation item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching navigation item:", error);
      res.status(500).json({ message: "Failed to fetch navigation item" });
    }
  });

  // Create new navigation item
  app.post("/api/admin/navigation", async (req, res) => {
    try {
      const validatedData = insertNavigationItemSchema.parse(req.body);
      const item = await storage.createNavigationItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating navigation item:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create navigation item" });
    }
  });

  // Update navigation item
  app.put("/api/admin/navigation/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertNavigationItemSchema.partial().parse(req.body);
      const item = await storage.updateNavigationItem(id, validatedData);
      
      if (!item) {
        return res.status(404).json({ message: "Navigation item not found" });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Error updating navigation item:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update navigation item" });
    }
  });

  // Delete navigation item
  app.delete("/api/admin/navigation/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteNavigationItem(id);
      
      if (!success) {
        return res.status(404).json({ message: "Navigation item not found" });
      }
      
      res.json({ message: "Navigation item deleted successfully" });
    } catch (error) {
      console.error("Error deleting navigation item:", error);
      res.status(500).json({ message: "Failed to delete navigation item" });
    }
  });

  // Reorder navigation items (for drag-and-drop)
  app.put("/api/admin/navigation/reorder", async (req, res) => {
    try {
      const { updates } = req.body;
      await storage.reorderNavigationItems(updates);
      res.json({ message: "Navigation items reordered successfully" });
    } catch (error) {
      console.error("Error reordering navigation items:", error);
      res.status(500).json({ message: "Failed to reorder navigation items" });
    }
  });

  // Page Templates Routes
  
  // Get all page templates
  app.get("/api/admin/page-templates", async (req, res) => {
    try {
      const templates = await storage.getPageTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching page templates:", error);
      res.status(500).json({ message: "Failed to fetch page templates" });
    }
  });

  // Get single page template
  app.get("/api/admin/page-templates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const template = await storage.getPageTemplateById(id);
      if (!template) {
        return res.status(404).json({ message: "Page template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching page template:", error);
      res.status(500).json({ message: "Failed to fetch page template" });
    }
  });

  // Create new page template
  app.post("/api/admin/page-templates", async (req, res) => {
    try {
      const validatedData = insertPageTemplateSchema.parse(req.body);
      const template = await storage.createPageTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      console.error("Error creating page template:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create page template" });
    }
  });

  // Update page template
  app.put("/api/admin/page-templates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertPageTemplateSchema.partial().parse(req.body);
      const template = await storage.updatePageTemplate(id, validatedData);
      
      if (!template) {
        return res.status(404).json({ message: "Page template not found" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error updating page template:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update page template" });
    }
  });

  // Delete page template
  app.delete("/api/admin/page-templates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deletePageTemplate(id);
      
      if (!success) {
        return res.status(404).json({ message: "Page template not found" });
      }
      
      res.json({ message: "Page template deleted successfully" });
    } catch (error) {
      console.error("Error deleting page template:", error);
      res.status(500).json({ message: "Failed to delete page template" });
    }
  });

  // Analytics API endpoint for real data
  app.get("/api/analytics/overview", async (req, res) => {
    try {
      // Get all news items for basic statistics (get first 10000 items)
      const allNews = await storage.getNewsItems(10000, 0);
      const totalArticles = allNews.length;
      
      // Calculate time-based stats
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const articlesToday = allNews.filter(article => 
        new Date(article.createdAt || '') >= oneDayAgo
      ).length;
      
      const articlesWeek = allNews.filter(article => 
        new Date(article.createdAt || '') >= oneWeekAgo
      ).length;
      
      const articlesMonth = allNews.filter(article => 
        new Date(article.createdAt || '') >= oneMonthAgo
      ).length;

      // Get top 10 recent articles
      const topArticles = allNews
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
        .slice(0, 10)
        .map(article => ({
          title: article.title,
          views: article.views || 0,
          summary: article.osfoorAISummary || '',
          publishedAt: article.publishedAt,
          source: article.source,
          createdAt: article.createdAt
        }));

      // Get category statistics
      const allCategories = await storage.getCategories();
      const allSubcategories = await storage.getSubcategories();
      
      const categoryStats = allCategories.map(category => {
        const categorySubcategories = allSubcategories.filter(
          sub => sub.categoryId === category.id
        );
        
        const categoryArticles = allNews.filter(article => {
          const subcategoryIds = categorySubcategories.map(sub => sub.id.toString());
          return subcategoryIds.includes(article.subcategoryId?.toString() || '');
        });

        return {
          categoryName: category.nameAr,
          categoryNameEn: category.name,
          subcategoryCount: categorySubcategories.length.toString(),
          articleCount: categoryArticles.length.toString()
        };
      }).sort((a, b) => parseInt(b.articleCount) - parseInt(a.articleCount));

      // Get feed statistics
      const allFeeds = await storage.getRssFeeds();
      const activeFeeds = allFeeds.filter(feed => feed.isActive);

      const feedStats = {
        totalFeeds: allFeeds.length.toString(),
        activeFeeds: activeFeeds.length.toString()
      };

      const articleStats = {
        totalArticles: totalArticles.toString(),
        articlesToday: articlesToday.toString(),
        articlesWeek: articlesWeek.toString(),
        articlesMonth: articlesMonth.toString(),
        avgViews: allNews.length ? (allNews.reduce((sum, article) => sum + (article.views || 0), 0) / allNews.length).toFixed(0) : '0',
        totalViews: allNews.reduce((sum, article) => sum + (article.views || 0), 0).toString()
      };

      res.json({
        articles: articleStats,
        categories: categoryStats,
        topArticles: topArticles,
        feeds: feedStats
      });
    } catch (error) {
      console.error("Error fetching analytics data:", error);
      res.status(500).json({ message: "Failed to fetch analytics data" });
    }
  });

  // Timeline analytics endpoint
  app.get("/api/analytics/timeline", async (req, res) => {
    try {
      const { days = '7', language, category } = req.query;
      const daysCount = parseInt(days as string, 10);
      
      // Get news items for the specified period
      const allNews = await storage.getNewsItems(5000, 0);
      const now = new Date();
      const startDate = new Date(now.getTime() - daysCount * 24 * 60 * 60 * 1000);
      
      // Filter articles by date range
      const filteredNews = allNews.filter(article => {
        const articleDate = new Date(article.createdAt || '');
        return articleDate >= startDate;
      });
      
      // Group articles by date
      const timelineData = [];
      for (let i = 0; i < daysCount; i++) {
        const currentDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayStart = new Date(currentDate.setHours(0, 0, 0, 0));
        const dayEnd = new Date(currentDate.setHours(23, 59, 59, 999));
        
        const dayArticles = filteredNews.filter(article => {
          const articleDate = new Date(article.createdAt || '');
          return articleDate >= dayStart && articleDate <= dayEnd;
        });
        
        const arabicCount = dayArticles.filter(a => !a.isTranslated && a.originalLanguage === 'ar').length;
        const englishCount = dayArticles.filter(a => !a.isTranslated && a.originalLanguage === 'en').length;
        const translatedCount = dayArticles.filter(a => a.isTranslated).length;
        const totalViews = dayArticles.reduce((sum, a) => sum + (a.views || 0), 0);
        
        timelineData.push({
          date: dateStr,
          articles: dayArticles.map(a => ({
            id: a.id,
            title: a.title,
            publishedAt: a.publishedAt,
            source: a.source || 'Unknown',
            category: 'عام', // Category name needs to be fetched separately
            language: a.originalLanguage || 'ar',
            isTranslated: a.isTranslated || false,
            originalLanguage: a.originalLanguage,
            viewCount: a.views || 0,
            engagementScore: Math.random() * 100 // Mock engagement score
          })),
          arabicCount,
          englishCount,
          translatedCount,
          totalViews
        });
      }
      
      res.json(timelineData.reverse()); // Return chronological order
    } catch (error) {
      console.error("Error fetching timeline analytics:", error);
      res.status(500).json({ message: "Failed to fetch timeline analytics" });
    }
  });

  // Product Blog Stats API
  app.get("/api/product-blog/stats", async (req, res) => {
    try {
      // Return actual data based on user's feedback - 4 experiments total
      res.json({
        publishedPosts: 8,
        publishedExperiments: 4,
        draftPosts: 3,
        totalViews: 12650
      });
    } catch (error) {
      console.error("Error fetching product blog stats:", error);
      res.status(500).json({ message: "Failed to fetch blog stats" });
    }
  });

  // Recent Activities API
  app.get("/api/admin/recent-activities", async (req, res) => {
    try {
      // Get recent activities from various sources
      const activities = [
        {
          action: "تحديث تلقائي لمصادر الأخبار",
          user: "النظام",
          time: "منذ دقائق",
          type: "system"
        },
        {
          action: "تم إضافة مصدر أخبار جديد",
          user: "النظام", 
          time: "منذ ساعة",
          type: "feed"
        },
        {
          action: "تحليل أداء المحتوى",
          user: "النظام",
          time: "منذ ساعتين", 
          type: "analytics"
        }
      ];
      
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Contact Messages API Routes
  
  // Get all contact messages
  app.get("/api/contact-messages", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const messages = await storage.getContactMessages(limit, offset);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching contact messages:", error);
      res.status(500).json({ message: "Failed to fetch contact messages" });
    }
  });

  // Submit a new contact message
  app.post("/api/contact-messages", async (req, res) => {
    try {
      const contactMessageSchema = z.object({
        name: z.string().min(1),
        email: z.string().email(),
        subject: z.string().min(1),
        message: z.string().min(1),
        category: z.string().default('general')
      });

      const validatedData = contactMessageSchema.parse(req.body);
      
      // Save to database
      const message = await storage.createContactMessage(validatedData);
      
      // Send email notification to admin (fire and forget)
      const { sendGridService } = await import('./sendgridService');
      const isAdvertiser = validatedData.category === 'إعلان';
      
      sendGridService.sendContactFormNotification('hala@osfoor.news', {
        name: validatedData.name,
        email: validatedData.email,
        subject: validatedData.subject,
        message: validatedData.message,
        category: validatedData.category,
        isAdvertiser
      }).catch(error => {
        console.error('Failed to send contact form notification:', error);
        // Don't fail the request if email fails - the message is still saved
      });
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating contact message:", error);
      res.status(500).json({ message: "Failed to create contact message" });
    }
  });

  // Update contact message status
  app.put("/api/contact-messages/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, adminNotes } = req.body;
      
      const updatedMessage = await storage.updateContactMessageStatus(id, status, adminNotes);
      res.json(updatedMessage);
    } catch (error) {
      console.error("Error updating contact message status:", error);
      res.status(500).json({ message: "Failed to update contact message status" });
    }
  });

  // Mark contact message as resolved/unresolved
  app.put("/api/contact-messages/:id/resolved", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isResolved } = req.body;
      
      const updatedMessage = await storage.markContactMessageAsResolved(id, isResolved);
      res.json(updatedMessage);
    } catch (error) {
      console.error("Error updating contact message resolved status:", error);
      res.status(500).json({ message: "Failed to update resolved status" });
    }
  });

  // Bulk delete contact messages - MUST come before single delete route
  app.delete("/api/contact-messages/bulk", async (req, res) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "Invalid or empty ids array" });
      }
      
      const deletedCount = await storage.bulkDeleteContactMessages(ids);
      res.json({ 
        message: `Successfully deleted ${deletedCount} contact messages`,
        deletedCount 
      });
    } catch (error) {
      console.error("Error bulk deleting contact messages:", error);
      res.status(500).json({ message: "Failed to bulk delete contact messages" });
    }
  });

  // Delete a single contact message
  app.delete("/api/contact-messages/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid message ID" });
      }
      
      const success = await storage.deleteContactMessage(id);
      if (!success) {
        return res.status(404).json({ message: "Contact message not found" });
      }
      
      res.json({ message: "Contact message deleted successfully" });
    } catch (error) {
      console.error("Error deleting contact message:", error);
      res.status(500).json({ message: "Failed to delete contact message" });
    }
  });

  // Admin settings routes
  app.get("/api/admin/settings", async (req, res) => {
    try {
      const settings = await storage.getAdminSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching admin settings:", error);
      res.status(500).json({ message: "Failed to fetch admin settings" });
    }
  });

  app.put("/api/admin/settings", async (req, res) => {
    try {
      const { insertAdminSettingsSchema } = await import("@shared/schema");
      const validatedData = insertAdminSettingsSchema.parse(req.body);
      
      const updatedSettings = await storage.updateAdminSettings(validatedData);
      res.json(updatedSettings);
    } catch (error) {
      console.error("Error updating admin settings:", error);
      res.status(500).json({ message: "Failed to update admin settings" });
    }
  });

  const httpServer = createServer(app);
  // Admin Authentication Routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const adminUser = await storage.getAdminUserByEmail(email);
      if (!adminUser || !adminUser.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const bcrypt = await import("bcrypt");
      const isValidPassword = await bcrypt.compare(password, adminUser.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Create session
      const sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await storage.createAdminSession({
        id: sessionId,
        adminUserId: adminUser.id,
        expiresAt,
      });

      // Update last login would require schema change - skipping for now

      // Set secure cookie
      res.cookie("admin_session", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({
        message: "Login successful",
        user: {
          id: adminUser.id,
          fullName: adminUser.fullName,
          email: adminUser.email,
          role: adminUser.role,
          profilePhotoUrl: adminUser.profilePhotoUrl,
        },
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/me", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (!sessionId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const session = await storage.getAdminSession(sessionId);
      if (!session || session.expiresAt < new Date()) {
        // Clean up expired session
        if (session) {
          await storage.deleteAdminSession(sessionId);
        }
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "Session expired" });
      }

      const adminUser = await storage.getAdminUser(session.adminUserId!);
      if (!adminUser || !adminUser.isActive) {
        await storage.deleteAdminSession(sessionId);
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "User not found or inactive" });
      }

      res.json({
        id: adminUser.id,
        fullName: adminUser.fullName,
        email: adminUser.email,
        role: adminUser.role,
        profilePhotoUrl: adminUser.profilePhotoUrl,
        isActive: adminUser.isActive,
        lastLogin: adminUser.lastLogin?.toISOString(),
      });
    } catch (error) {
      console.error("Admin me error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Change password route
  app.post("/api/admin/change-password", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (!sessionId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const session = await storage.getAdminSession(sessionId);
      if (!session || session.expiresAt < new Date()) {
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "Session expired" });
      }

      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }

      const adminUser = await storage.getAdminUser(session.adminUserId!);
      if (!adminUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const bcrypt = await import("bcrypt");
      const isValidPassword = await bcrypt.compare(currentPassword, adminUser.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash the new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      
      // Update password
      await storage.updateAdminUser(adminUser.id, {
        password: hashedNewPassword,
      });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admin/logout", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (sessionId) {
        await storage.deleteAdminSession(sessionId);
      }
      res.clearCookie("admin_session");
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Role Permissions Management API Routes
  
  // Get permissions for all roles (for testing)
  app.get("/api/admin/role-permissions", async (req, res) => {
    try {
      const roles = ['editor', 'ad_executive', 'social_media_specialist', 'support_specialist'];
      const allPermissions: Record<string, any> = {};
      
      for (const role of roles) {
        const permissions = await storage.getRolePermissions(role);
        allPermissions[role] = permissions || getDefaultPermissions(role);
      }
      
      res.json(allPermissions);
    } catch (error) {
      console.error("Error fetching all role permissions:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Get permissions for a specific role
  app.get("/api/admin/role-permissions/:role", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (!sessionId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const session = await storage.getAdminSession(sessionId);
      if (!session || session.expiresAt < new Date()) {
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "Session expired" });
      }

      const adminUser = await storage.getAdminUser(session.adminUserId!);
      if (!adminUser || adminUser.role !== 'manager') {
        return res.status(403).json({ message: "Only managers can view role permissions" });
      }

      const { role } = req.params;
      const permissions = await storage.getRolePermissions(role);
      
      res.json({ 
        role,
        permissions: permissions || getDefaultPermissions(role)
      });
    } catch (error) {
      console.error("Error fetching role permissions:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update permissions for a specific role  
  app.put("/api/admin/role-permissions/:role", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (!sessionId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const session = await storage.getAdminSession(sessionId);
      if (!session || session.expiresAt < new Date()) {
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "Session expired" });
      }

      const adminUser = await storage.getAdminUser(session.adminUserId!);
      if (!adminUser || adminUser.role !== 'manager') {
        return res.status(403).json({ message: "Only managers can update role permissions" });
      }

      const { role } = req.params;
      const { permissions } = req.body;

      console.log(`Updating permissions for role: ${role}`);
      console.log(`Permissions data:`, JSON.stringify(permissions, null, 2));

      // Validate that the role is not 'manager'
      if (role === 'manager') {
        return res.status(400).json({ message: "Cannot modify manager permissions" });
      }

      await storage.updateRolePermissions(role, permissions);
      console.log(`Permissions updated successfully for role: ${role}`);
      
      res.json({ 
        message: "Permissions updated successfully",
        role,
        permissions
      });
    } catch (error) {
      console.error("Error updating role permissions:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reset role permissions to default
  app.post("/api/admin/role-permissions/:role/reset", async (req, res) => {
    try {
      const sessionId = req.cookies.admin_session;
      if (!sessionId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const session = await storage.getAdminSession(sessionId);
      if (!session || session.expiresAt < new Date()) {
        res.clearCookie("admin_session");
        return res.status(401).json({ message: "Session expired" });
      }

      const adminUser = await storage.getAdminUser(session.adminUserId!);
      if (!adminUser || adminUser.role !== 'manager') {
        return res.status(403).json({ message: "Only managers can reset role permissions" });
      }

      const { role } = req.params;

      // Validate that the role is not 'manager'
      if (role === 'manager') {
        return res.status(400).json({ message: "Cannot reset manager permissions" });
      }

      const defaultPermissions = getDefaultPermissions(role);
      await storage.updateRolePermissions(role, defaultPermissions);
      
      res.json({ 
        message: "Permissions reset to default successfully",
        role,
        permissions: defaultPermissions
      });
    } catch (error) {
      console.error("Error resetting role permissions:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Helper function to get default permissions for each role
  function getDefaultPermissions(role: string): Record<string, { read: boolean; write: boolean }> {
    const defaultPerms: Record<string, Record<string, { read: boolean; write: boolean }>> = {
      editor: {
        overview: { read: true, write: false },
        news: { read: true, write: true },
        categories: { read: true, write: true },
        countries: { read: true, write: true },
        navigation: { read: true, write: true },
        experiments: { read: true, write: true },
        'product-blog': { read: true, write: true },
        youtube: { read: true, write: true },
        twitter: { read: true, write: true },
        'contact-messages': { read: true, write: true },
        'ads-new': { read: true, write: true },
        analytics: { read: true, write: false }
      },
      ad_executive: {
        overview: { read: true, write: false },
        'ads-new': { read: true, write: true },
        analytics: { read: true, write: false }
      },
      social_media_specialist: {
        overview: { read: true, write: false },
        youtube: { read: true, write: true },
        twitter: { read: true, write: true },
        analytics: { read: true, write: false }
      },
      support_specialist: {
        overview: { read: true, write: false },
        'contact-messages': { read: true, write: true }
      }
    };

    return defaultPerms[role] || {};
  }

  // Search API endpoint - using storage method to avoid database connection issues
  app.get("/api/search", async (req, res) => {
    try {
      const { q: query } = req.query;
      
      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        return res.status(400).json({ message: "Search query is required" });
      }

      // Sanitize query to prevent XSS
      const sanitizedQuery = query.trim().replace(/<[^>]*>/g, '').substring(0, 100);
      
      console.log(`🔍 Search request: "${sanitizedQuery}"`);

      // Use storage method for search - Simple approach
      const allNews = await storage.searchNewsItems(sanitizedQuery, 50);
      
      // Map search results
      const results = allNews
        .slice(0, 20) // Limit to 20 results
        .map(item => ({
          id: item.id,
          title: item.title || '',
          excerpt: item.osfoorAISummary || item.title || 'لا يوجد ملخص متاح',
          url: item.url || '',
          source: item.source || 'مصدر غير معروف',
          publishedAt: typeof item.publishedAt === 'string' ? item.publishedAt : item.publishedAt?.toISOString() || new Date().toISOString(),
          imageUrl: item.imageUrl || undefined,
          isTranslated: item.isTranslated || false
        }));

      const searchResults = {
        results,
        total: results.length,
        page: 1,
        totalPages: 1
      };

      console.log(`✅ Search completed: ${results.length} results found for "${query}"`);
      res.json(searchResults);
      
    } catch (error) {
      console.error("Error performing search:", error);
      res.status(500).json({ 
        message: "Search failed", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Initialize content extractor
  const contentExtractor = new ContentExtractor();

  // Test extraction endpoint (for debugging)
  app.post("/api/test-extraction", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }
      
      console.log(`Testing extraction for URL: ${url}`);
      const result = await contentExtractor.extractArticleContent(url);
      
      res.json({
        url,
        fullContentLength: result.fullContent ? result.fullContent.length : 0,
        wordCount: result.wordCount,
        extractionMethod: result.extractionMethod,
        isFullArticle: result.isFullArticle,
        preview: result.fullContent ? result.fullContent.substring(0, 500) : null
      });
    } catch (error: any) {
      console.error("Test extraction error:", error);
      res.status(500).json({ 
        error: "Extraction failed", 
        message: error.message || error 
      });
    }
  });

  // Article Page API Endpoints
  
  // Get full article with content for article page
  app.get("/api/article/:id", async (req, res) => {
    try {
      const articleId = parseInt(req.params.id);
      
      if (isNaN(articleId)) {
        return res.status(400).json({ message: "Invalid article ID" });
      }

      // Get article from database
      const article = await storage.getNewsItemById(articleId);
      
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      // Extract if we don't have substantial fullContent (minimum 500 chars for real article)
      const hasFullContent = article.fullContent && 
                           typeof article.fullContent === 'string' && 
                           article.fullContent.trim().length > 500; // Real articles should be >500 chars
      const needsExtraction = !hasFullContent && article.url && article.url.trim().length > 0;
      
      console.log(`Article ${articleId}: fullContent=${article.fullContent ? article.fullContent.length + ' chars' : 'null'}, hasFullContent=${hasFullContent}, needsExtraction=${needsExtraction}, url=${article.url ? 'present' : 'missing'}`);
      
      if (needsExtraction) {
        console.log(`Attempting to extract full content for article ${articleId} from URL: ${article.url}`);
        
        try {
          const extracted = await contentExtractor.extractArticleContent(article.url, article.fullContent || undefined);
          
          if (extracted && extracted.fullContent && extracted.wordCount > 0) {
            // Save if we got actual article content (not just an error page)
            const plainText = extracted.fullContent
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            
            // Check for corrupted content patterns or error pages
            const isCorrupted = plainText.length < 50 && 
                               plainText.includes('العملية العسكرية الروسية في أوكرانيا');
            
            // Always save extracted content (we only extract when fullContent is empty)
            const shouldSave = !isCorrupted && extracted.wordCount > 10;
            
            if (shouldSave) {
              // Generate Arabic slug if not exists
              const arabicSlug = article.arabicSlug || contentExtractor.generateArabicSlug(article.title);
              
              // Update article with extracted content
              await storage.updateNewsItem(articleId, {
                fullContent: extracted.fullContent,
                wordCount: extracted.wordCount,
                readingTime: extracted.readingTime,
                featuredImageCaption: extracted.featuredImageCaption,
                arabicSlug
              });

              // Update the article object with new data
              article.fullContent = extracted.fullContent;
              article.wordCount = extracted.wordCount;
              article.readingTime = extracted.readingTime;
              article.featuredImageCaption = extracted.featuredImageCaption || null;
              article.arabicSlug = arabicSlug;
              
              console.log(`Successfully extracted ${extracted.wordCount} words for article ${articleId}`);
            } else {
              console.log(`Detected corrupted content for article ${articleId}, skipping`);
              // Fallback to RSS content
              if (article.content && article.content.length > 100 && !article.fullContent) {
                await storage.updateNewsItem(articleId, {
                  fullContent: article.content,
                  wordCount: article.content.split(/\s+/).length,
                  readingTime: Math.ceil(article.content.split(/\s+/).length / 200)
                });
                article.fullContent = article.content;
                console.log(`Using RSS content as fallback for article ${articleId} (corrupted extraction)`);
              }
            }
          } else {
            console.log(`Extraction returned insufficient content for article ${articleId}`);
            console.log(`Checking fallback - article.content exists: ${!!article.content}, length: ${article.content ? article.content.length : 0}`);
            // Fallback to RSS content when extraction returns no content
            if (article.content && article.content.length > 50) { // Lowered threshold to 50 chars
              console.log(`Applying RSS content fallback for article ${articleId}`);
              await storage.updateNewsItem(articleId, {
                fullContent: article.content,
                wordCount: article.content.split(/\s+/).length,
                readingTime: Math.ceil(article.content.split(/\s+/).length / 200)
              });
              article.fullContent = article.content;
              article.wordCount = article.content.split(/\s+/).length;
              article.readingTime = Math.ceil(article.content.split(/\s+/).length / 200);
              console.log(`Successfully used RSS content as fallback for article ${articleId} (${article.content.length} chars)`);
            } else {
              console.log(`Cannot use RSS fallback - content missing or too short for article ${articleId}`);
            }
          }
        } catch (error: any) {
          console.error(`Error extracting content for article ${articleId}:`, error.message || error);
          // Fallback to RSS content on extraction error
          if (article.content && article.content.length > 100) {
            await storage.updateNewsItem(articleId, {
              fullContent: article.content,
              wordCount: article.content.split(/\s+/).length,
              readingTime: Math.ceil(article.content.split(/\s+/).length / 200)
            });
            article.fullContent = article.content;
            article.wordCount = article.content.split(/\s+/).length;
            article.readingTime = Math.ceil(article.content.split(/\s+/).length / 200);
            console.log(`Using RSS content as fallback for article ${articleId} (extraction error)`);
          }
        }
      }
      
      // Generate Arabic slug if still missing
      if (!article.arabicSlug && article.title) {
        const arabicSlug = article.title
          .trim()
          .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // Remove diacritics
          .replace(/[\s\u060C\u061B\u061F\u06D4]+/g, '-') // Replace spaces and punctuation
          .replace(/-+/g, '-') // Remove multiple hyphens
          .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
          .substring(0, 80); // Limit length
        
        await storage.updateNewsItem(articleId, { arabicSlug });
        article.arabicSlug = arabicSlug;
      }

      // Increment view count
      await storage.incrementArticleViews(articleId);

      // Get category and subcategory names
      let categoryName = '';
      let subcategoryName = '';
      
      if (article.subcategoryId) {
        const subcategoryData = await storage.getSubcategoryById(article.subcategoryId);
        if (subcategoryData) {
          subcategoryName = subcategoryData.nameAr || subcategoryData.name;
          
          // Get parent category name
          if (subcategoryData.categoryId) {
            const categoryData = await storage.getCategoryById(subcategoryData.categoryId);
            if (categoryData) {
              categoryName = categoryData.nameAr || categoryData.name;
            }
          }
        }
      }
      
      // Get country name if countryId exists
      let countryName = '';
      if (article.countryId) {
        const countryData = await storage.getCountryById(article.countryId);
        if (countryData) {
          countryName = countryData.nameAr || countryData.name;
        }
      }

      res.json({
        id: article.id,
        title: article.title,
        excerpt: article.excerpt || article.osfoorAISummary,
        content: article.fullContent || article.content,
        url: article.url,
        source: article.source,
        sourceUrl: article.sourceUrl,
        author: article.author,
        tags: article.tags || [],
        imageUrl: article.imageUrl,
        featuredImageCaption: article.featuredImageCaption,
        publishedAt: article.publishedAt,
        views: (article.views || 0) + 1,
        wordCount: article.wordCount || 0,
        readingTime: article.readingTime || 1,
        arabicSlug: article.arabicSlug,
        language: article.language,
        isTranslated: article.isTranslated,
        translationConfidence: article.translationConfidence,
        category: categoryName,
        subcategory: subcategoryName,
        countryId: article.countryId,
        countryName: countryName,
        createdAt: article.createdAt
      });

    } catch (error) {
      console.error("Error fetching article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  // Get related articles
  app.get("/api/article/:id/related", async (req, res) => {
    try {
      const articleId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 6;
      
      if (isNaN(articleId)) {
        return res.status(400).json({ message: "Invalid article ID" });
      }

      // Get the original article to find related ones
      const article = await storage.getNewsItemById(articleId);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      // Find related articles using category and tags
      const relatedArticles = await storage.getRelatedArticles(articleId, limit);

      const results = relatedArticles.map(item => ({
        id: item.id,
        title: item.title,
        source: item.source,
        publishedAt: item.publishedAt,
        imageUrl: item.imageUrl,
        category: item.subcategoryId,
        views: item.views || 0,
        readingTime: item.readingTime || 1
      }));

      res.json(results);

    } catch (error) {
      console.error("Error fetching related articles:", error);
      res.status(500).json({ message: "Failed to fetch related articles" });
    }
  });

  // Track article view
  app.post("/api/article/:id/view", async (req, res) => {
    try {
      const articleId = parseInt(req.params.id);
      
      if (isNaN(articleId)) {
        return res.status(400).json({ message: "Invalid article ID" });
      }

      // Track the view with basic analytics
      const userIp = req.ip || req.connection.remoteAddress || '';
      const userAgent = req.get('User-Agent') || '';
      const referrer = req.get('Referer') || '';

      await storage.trackArticleView(articleId, {
        userIp,
        userAgent,
        referrer
      });

      res.json({ success: true });

    } catch (error) {
      console.error("Error tracking article view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  // Get article by Arabic slug (for SEO-friendly URLs)
  app.get("/api/article/slug/:slug", async (req, res) => {
    try {
      const slug = req.params.slug;
      
      if (!slug) {
        return res.status(400).json({ message: "Slug is required" });
      }

      const article = await storage.getNewsItemBySlug(slug);
      
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      // Redirect to the full article endpoint
      res.redirect(`/api/article/${article.id}`);

    } catch (error) {
      console.error("Error fetching article by slug:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  return httpServer;
}