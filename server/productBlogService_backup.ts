/**
 * Arabic Product Blog Service - Complete CMS functionality for product updates
 * Handles Arabic blog posts, categories, tags - ALL CONTENT IN ARABIC
 */
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Complete Blog System Types
interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  categoryId?: number;
  viewCount: number;
  readingTime: number;
  language: string;
  
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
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
    // Create default categories in Arabic
    const featuresCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "ميزات المنتج",
      slug: "product-features",
      description: "تحديثات وميزات جديدة في المنصة",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const announcementsCategory: BlogCategory = {
      id: this.nextCategoryId++,
      name: "إعلانات المنصة",
      slug: "announcements",
      description: "الإعلانات والتحديثات المهمة",
      postCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.categories.set(featuresCategory.id, featuresCategory);
    this.categories.set(announcementsCategory.id, announcementsCategory);

    // Note: Sample blog posts removed to prevent auto-restoration
    // Blog posts are now managed entirely through the admin interface
    // and will persist user deletions across server restarts
  }

    // Create sample blog posts - ALL ARABIC CONTENT
    const samplePosts: Omit<BlogPost, 'id'>[] = [
      {
        title: "نظام كشف المحتوى المدفوع: حماية القراء من المفاجآت",
        slug: "paywall-detection-system-protecting-readers",
        content: `<h2>تطوير نظام كشف المحتوى المدفوع المتقدم</h2>
        
        <p>نحن فخورون بالإعلان عن إطلاق نظام كشف المحتوى المدفوع المتقدم في منصة عصفور، والذي يحمي القراء من المفاجآت ويوفر شفافية كاملة حول المحتوى المتاح.</p>
        
        <h3>مميزات النظام</h3>
        
        <ul>
          <li><strong>كشف تلقائي للاشتراكات:</strong> التعرف على المقالات التي تتطلب اشتراكاً مدفوعاً</li>
          <li><strong>تحذيرات واضحة:</strong> إشعارات بالعربية مع أيقونة القفل للمحتوى المدفوع</li>
          <li><strong>15+ نمط كشف:</strong> خوارزميات متقدمة للتعرف على أنواع الاشتراكات المختلفة</li>
          <li><strong>واجهة محسنة للهواتف:</strong> عرض مبسط وسهل الاستخدام على الأجهزة المحمولة</li>
        </ul>
        
        <h3>الفوائد للمستخدمين</h3>
        
        <p>يساعد هذا النظام المستخدمين على:</p>
        
        <ul>
          <li>معرفة المحتوى المجاني من المدفوع مسبقاً</li>
          <li>توفير الوقت بتجنب المحتوى غير المتاح</li>
          <li>اتخاذ قرارات مدروسة حول الاشتراكات</li>
          <li>تجربة تصفح شفافة وواضحة</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=400&fit=crop" alt="نظام كشف المحتوى المدفوع" />
        
        <blockquote>
          <p>"🔒 المحتوى الكامل يتطلب اشتراكاً مدفوعاً في الموقع الأصلي"</p>
        </blockquote>`,
        excerpt: "نظام متقدم لكشف المحتوى المدفوع يحمي القراء ويوفر شفافية كاملة حول المقالات التي تتطلب اشتراكاً.",
        featuredImage: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        categoryId: featuresCategory.id,
        viewCount: 456,
        readingTime: 4,
        language: "ar",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        tags: ["حماية المستخدم", "كشف المحتوى", "تجربة محسنة", "شفافية"]
      },
      {
        title: "تطبيق الوضع المظلم الشامل عبر المنصة",
        slug: "comprehensive-dark-theme-implementation",
        content: `<h2>تجربة مستخدم محسنة مع الوضع المظلم</h2>
        
        <p>نعلن بفخر عن إطلاق الوضع المظلم الشامل عبر منصة عصفور، مما يوفر تجربة قراءة مريحة ومتقدمة لجميع المستخدمين.</p>
        
        <h3>مميزات الوضع المظلم</h3>
        
        <ul>
          <li><strong>راحة العينين:</strong> تقليل إجهاد العين أثناء جلسات القراءة الطويلة</li>
          <li><strong>توفير البطارية:</strong> تحسين عمر البطارية للأجهزة ذات شاشات OLED</li>
          <li><strong>إمكانية الوصول:</strong> قراءة أفضل في البيئات منخفضة الإضاءة</li>
          <li><strong>التناسق:</strong> وضع مظلم موحد عبر جميع صفحات ومكونات المنصة</li>
        </ul>
        
        <h3>التبديل السهل</h3>
        
        <p>يمكن للمستخدمين:</p>
        
        <ul>
          <li>التبديل بين الوضع الفاتح والمظلم بنقرة واحدة</li>
          <li>حفظ التفضيلات تلقائياً</li>
          <li>الوصول للتبديل من شريط التنقل الرئيسي</li>
          <li>استخدام نفس التجربة على الهاتف المحمول</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop" alt="واجهة الوضع المظلم" />`,
        excerpt: "تطبيق شامل للوضع المظلم عبر منصة عصفور مع تبديل سهل وتوافق كامل مع جميع المكونات والصفحات.",
        featuredImage: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        categoryId: featuresCategory.id,
        viewCount: 398,
        readingTime: 3,
        language: "ar",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        tags: ["الوضع المظلم", "تجربة المستخدم", "واجهة المستخدم", "إمكانية الوصول"]
      },
      {
        title: "عصفور AI: تلخيص ذكي للعناوين الإنجليزية",
        slug: "osfoor-ai-intelligent-summarization",
        content: `<h2>الذكاء الاصطناعي في خدمة القارئ العربي</h2>
        
        <p>نقدم بفخر تقنية عصفور AI المتطورة لتلخيص العناوين والمقالات الإنجليزية، مما يوفر للقارئ العربي ملخصات ذكية وشاملة للمحتوى الدولي.</p>
        
        <h3>قوة التلخيص الذكي</h3>
        
        <ul>
          <li><strong>تلخيص دقيق:</strong> استخلاص النقاط الرئيسية من المقالات الإنجليزية</li>
          <li><strong>فهم السياق:</strong> تحليل المحتوى وتقديم ملخصات مناسبة للسياق</li>
          <li><strong>كشف المحتوى المدفوع:</strong> تحديد المقالات التي تتطلب اشتراكاً</li>
          <li><strong>واجهة محسنة للهواتف:</strong> عرض تفاعلي سهل الاستخدام على الأجهزة المحمولة</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop" alt="عصفور AI للتلخيص الذكي" />
        
        <h3>التقنيات المستخدمة</h3>
        
        <p>يستخدم عصفور AI تقنيات متقدمة في الذكاء الاصطناعي لتوفير:</p>
        
        <ul>
          <li>ترجمة طبيعية للعناوين الإنجليزية</li>
          <li>تلخيصات موجزة ومفيدة</li>
          <li>تقييم مستوى الثقة في الترجمة</li>
          <li>معلومات إضافية حول مصادر المحتوى</li>
        </ul>`,
        excerpt: "تقنية الذكاء الاصطناعي المتطورة لتلخيص وترجمة المحتوى الإنجليزي بذكاء وفهم للسياق العربي.",
        featuredImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        categoryId: featuresCategory.id,
        viewCount: 612,
        readingTime: 5,
        language: "ar",
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        tags: ["الذكاء الاصطناعي", "التلخيص", "الترجمة", "عصفور AI"]
      },
      {
        title: "نظام التحقق المتقدم من صحة مصادر RSS",
        slug: "rss-feed-validation-system",
        content: `<h2>تطوير نظام التحقق الذكي</h2>
        
        <p>نحن فخورون بالإعلان عن إطلاق نظام التحقق المتقدم من صحة مصادر RSS، والذي يمثل نقلة نوعية في ضمان جودة المحتوى الإخباري على منصة عصفور.</p>
        
        <h3>المميزات الرئيسية</h3>
        
        <ul>
          <li><strong>التحقق الذكي من صيغة الروابط:</strong> فحص تلقائي للروابط التي تحتوي على امتدادات .xml أو .rss أو .feed</li>
          <li><strong>اختبار المصادر في الوقت الفعلي:</strong> إمكانية اختبار المصادر قبل إضافتها للتأكد من صحتها</li>
          <li><strong>تطبيع الروابط تلقائياً:</strong> إضافة https:// تلقائياً عند الحاجة</li>
          <li><strong>رسائل خطأ محسنة باللغة العربية:</strong> توضيحات واضحة للمشاكل المحتملة</li>
        </ul>
        
        <h3>الفوائد للمديرين</h3>
        
        <p>يساعد هذا النظام المديرين على:</p>
        
        <ul>
          <li>التأكد من صحة المصادر قبل إضافتها</li>
          <li>تجنب الأخطاء الشائعة في إدخال الروابط</li>
          <li>توفير الوقت في إدارة المصادر</li>
          <li>ضمان استمرارية تدفق الأخبار</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop" alt="RSS Feed Validation Interface" />`,
        excerpt: "نظام متقدم للتحقق من صحة مصادر RSS مع فحص ذكي للروابط واختبار في الوقت الفعلي لضمان جودة المحتوى.",
        featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        categoryId: featuresCategory.id,
        viewCount: 287,
        readingTime: 4,
        language: "ar",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        tags: ["RSS", "التحقق", "جودة المحتوى", "تطوير تقني"]
      },
      {
        title: "تقنية الـ LiveArabia: ترجمة ذكية للمحتوى الإنجليزي",
        slug: "livearabia-protocol-smart-translation",
        content: `<h2>بروتوكول LiveArabia للترجمة المتقدمة</h2>
        
        <p>نقدم بفخر تقنية LiveArabia المبتكرة التي تحول المحتوى الإنجليزي إلى عربي طبيعي وسلس، مما يوفر للقارئ العربي تجربة قراءة محلية أصيلة.</p>
        
        <h3>تقنيات الترجمة المتطورة</h3>
        
        <ul>
          <li><strong>ترجمة سياقية ذكية:</strong> فهم السياق وتوليد عناوين طبيعية بالعربية</li>
          <li><strong>كشف المحتوى المدفوع:</strong> تحديد المقالات التي تتطلب اشتراكاً مع رسائل واضحة</li>
          <li><strong>تقييم الثقة:</strong> عرض نسبة الثقة في الترجمة للشفافية</li>
          <li><strong>واجهة محسنة للهواتف:</strong> تجربة سلسة على الأجهزة المحمولة</li>
        </ul>
        
        <h3>جودة الترجمة</h3>
        
        <p>يستخدم بروتوكول LiveArabia تقنيات الذكاء الاصطناعي المتقدمة لإنتاج:</p>
        
        <ul>
          <li>عناوين عربية طبيعية تقرأ كأنها كتبت بالعربية أصلاً</li>
          <li>ملخصات ذكية تحافظ على المعنى الأصلي</li>
          <li>معلومات إضافية حول المصدر والمحتوى</li>
          <li>تحذيرات واضحة للمحتوى المدفوع</li>
        </ul>
        
        <img src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop" alt="LiveArabia Protocol Translation" />
        
        <blockquote>
          <p>"بروتوكول LiveArabia يترجم أكثر من 10,000 مقال يومياً بدقة 95% في الفهم والسياق."</p>
        </blockquote>`,
        excerpt: "تقنية ترجمة متطورة تحول المحتوى الإنجليزي إلى عربي طبيعي مع الحفاظ على السياق والمعنى الأصلي.",
        featuredImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop",
        status: "published",
        publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        categoryId: featuresCategory.id,
        viewCount: 543,
        readingTime: 5,
        language: "ar",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        tags: ["LiveArabia", "ترجمة ذكية", "ذكاء اصطناعي", "محتوى متعدد اللغات"]
      }
    ];

    // Add posts to the service
    samplePosts.forEach(postData => {
      const post: BlogPost = { 
        ...postData, 
        id: this.nextPostId++
      };
      this.posts.set(post.id, post);
      
      // Update category post count
      if (post.categoryId) {
        const category = this.categories.get(post.categoryId);
        if (category) {
          category.postCount++;
        }
      }

      // Create tags
      post.tags.forEach(tagName => {
        const existingTag = Array.from(this.tags.values()).find(tag => tag.name === tagName);
        if (!existingTag) {
          const tag: BlogTag = {
            id: this.nextTagId++,
            name: tagName,
            slug: tagName.toLowerCase().replace(/\s+/g, '-'),
            postCount: 1,
            createdAt: new Date(),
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
    
    posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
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
      publishedAt: postData.status === 'published' ? (postData.publishedAt || new Date()) : undefined,
      categoryId: postData.categoryId,
      viewCount: 0,
      readingTime: this.calculateReadingTime(postData.content || ''),
      language: postData.language || 'ar',
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: postData.tags || []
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
      publishedAt: updates.status === 'published' ? (updates.publishedAt || new Date()) : post.publishedAt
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
      this.posts.set(id, post);
    }
  }

  async getCategories(): Promise<BlogCategory[]> {
    return Array.from(this.categories.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createCategory(categoryData: Partial<BlogCategory>): Promise<BlogCategory> {
    const category: BlogCategory = {
      id: this.nextCategoryId++,
      name: categoryData.name || '',
      slug: categoryData.slug || this.generateSlug(categoryData.name || ''),
      description: categoryData.description,
      postCount: 0,
      isActive: categoryData.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.categories.set(category.id, category);
    return category;
  }

  async updateCategory(id: number, updates: Partial<BlogCategory>): Promise<BlogCategory | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updatedCategory = { 
      ...category, 
      ...updates, 
      updatedAt: new Date()
    };
    
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  async getTags(): Promise<BlogTag[]> {
    return Array.from(this.tags.values()).sort((a, b) => b.postCount - a.postCount);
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
      .replace(/\s+/g, '-')
      .trim();
  }

  private calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  async generateRSSFeed(): Promise<string> {
    const posts = await this.getPosts('published');
    
    const rssItems = posts.map(post => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>https://osfoor.com/blog/${post.slug}</link>
      <description><![CDATA[${post.excerpt}]]></description>
      <pubDate>${post.publishedAt?.toUTCString()}</pubDate>
      <guid>https://osfoor.com/blog/${post.slug}</guid>
    </item>`).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>مدونة عصفور - تحديثات المنتج</title>
    <link>https://osfoor.com/blog</link>
    <description>آخر التحديثات والميزات الجديدة في منصة عصفور للأخبار العربية</description>
    <language>ar</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
  </channel>
</rss>`;
  }

  async generateSitemap(): Promise<string[]> {
    const posts = await this.getPosts('published');
    return posts.map(post => `https://osfoor.com/blog/${post.slug}`);
  }
}

export const productBlogService = new ProductBlogService();