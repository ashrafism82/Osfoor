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

    // Initialize with sample posts only if no posts exist (prevents auto-restoration)
    if (this.posts.size === 0) {
      const samplePosts = [
        {
          title: "نظام كشف المحتوى المدفوع: حماية القراء من المفاجآت",
          slug: "paywall-detection-system-protecting-readers",
          content: `<h2>تطوير نظام كشف المحتوى المدفوع المتقدم</h2>
          
          <p>نحن فخورون بالإعلان عن إطلاق نظام كشف المحتوى المدفوع المتقدم في منصة عصفور، والذي يحمي القراء من المفاجآت ويوفر شفافية كاملة حول المحتوى المتاح.</p>
          
          <h3>مميزات النظام الجديدة</h3>
          
          <ul>
            <li><strong>كشف تلقائي متطور:</strong> خوارزميات ذكية تتعرف على 20+ نوع من أنواع الاشتراكات والحواجز المدفوعة</li>
            <li><strong>تحذيرات بصرية واضحة:</strong> أيقونات وألوان مميزة مع رسائل باللغة العربية</li>
            <li><strong>تحليل محتوى ذكي:</strong> فهم السياق وتحديد نوع المحتوى المحجوب</li>
            <li><strong>إحصائيات شفافة:</strong> عرض نسبة المحتوى المجاني مقابل المدفوع لكل مصدر</li>
          </ul>
          
          <h3>الفوائد الجديدة للمستخدمين</h3>
          
          <p>النظام المحدث يوفر:</p>
          
          <ul>
            <li>معاينة محتوى ذكية قبل الضغط على الرابط</li>
            <li>تقييم جودة المصادر المجانية المتاحة</li>
            <li>اقتراحات مصادر بديلة للمحتوى المدفوع</li>
            <li>حفظ الوقت والجهد في البحث عن المحتوى المجاني</li>
          </ul>
          
          <h3>التقنيات المستخدمة</h3>
          
          <p>يعتمد النظام على تقنيات الذكاء الاصطناعي المتقدمة:</p>
          
          <ul>
            <li>معالجة اللغة الطبيعية لفهم المحتوى</li>
            <li>تعلم الآلة لتحسين دقة الكشف</li>
            <li>تحليل هيكل الصفحات وعناصر الواجهة</li>
            <li>قاعدة بيانات محدثة لأنماط الحجب المختلفة</li>
          </ul>
          
          <blockquote>
            <p>"🔒 المحتوى الكامل قد يتطلب اشتراكاً مدفوعاً في الموقع الأصلي - نظام عصفور للكشف المتقدم"</p>
          </blockquote>`,
          excerpt: "نظام متطور بتقنيات الذكاء الاصطناعي لكشف المحتوى المدفوع وحماية تجربة المستخدم مع شفافية كاملة.",
          featuredImage: "/uploaded-images/blog-1751867583591-159587087.png",
          status: "published" as const,
          publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          categoryId: featuresCategory.id,
          viewCount: 612,
          readingTime: 4,
          language: "ar",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          tags: ["حماية المستخدم", "كشف المحتوى", "ذكاء اصطناعي", "شفافية"]
        },
        {
          title: "تطبيق الوضع المظلم الشامل: تجربة بصرية متقدمة",
          slug: "comprehensive-dark-theme-advanced-experience",
          content: `<h2>ثورة في تجربة المستخدم البصرية</h2>
          
          <p>نفخر بتقديم نظام الوضع المظلم الأكثر تطوراً في منصات الأخبار العربية، مع تصميم متقدم يراعي احتياجات المستخدم العربي المعاصر.</p>
          
          <h3>المميزات التقنية المتقدمة</h3>
          
          <ul>
            <li><strong>تباين محسن:</strong> نسب تباين محسوبة علمياً لأفضل قابلية قراءة</li>
            <li><strong>حماية العينين:</strong> تقليل الضوء الأزرق بنسبة 40% أثناء القراءة المطولة</li>
            <li><strong>توفير الطاقة:</strong> تحسين استهلاك البطارية بنسبة 30% للأجهزة OLED</li>
            <li><strong>تكيف ذكي:</strong> تغيير تلقائي حسب الوقت والبيئة المحيطة</li>
          </ul>
          
          <h3>التصميم المتجاوب</h3>
          
          <p>النظام الجديد يشمل:</p>
          
          <ul>
            <li>انتقالات سلسة بين الأوضاع دون قطع في التجربة</li>
            <li>حفظ تفضيلات مخصصة لكل مستخدم</li>
            <li>تطبيق موحد عبر جميع المتصفحات والأجهزة</li>
            <li>دعم كامل للقراءة بالخط العربي التقليدي والحديث</li>
          </ul>
          
          <h3>الدراسات العلمية</h3>
          
          <p>تستند التطويرات إلى أحدث الأبحاث في:</p>
          
          <ul>
            <li>علم النفس البصري وتأثير الألوان على التركيز</li>
            <li>دراسات طب العيون حول إجهاد الشاشات</li>
            <li>بحوث سلوك المستخدم في البيئات الرقمية</li>
            <li>معايير الوصولية الدولية WCAG 2.2</li>
          </ul>`,
          excerpt: "تطوير متقدم للوضع المظلم بمعايير علمية وتقنيات حديثة لتجربة قراءة مثالية وحماية صحة العينين.",
          featuredImage: "/uploaded-images/blog-1751867547200-322085673.png",
          status: "published" as const,
          publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          categoryId: featuresCategory.id,
          viewCount: 543,
          readingTime: 3,
          language: "ar",
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          tags: ["الوضع المظلم", "تجربة المستخدم", "تصميم متجاوب", "إمكانية الوصول"]
        },
        {
          title: "عصفور AI: الجيل التالي من التلخيص الذكي",
          slug: "osfoor-ai-next-generation-smart-summarization",
          content: `<h2>تقنيات الذكاء الاصطناعي في خدمة الإعلام العربي</h2>
          
          <p>نكشف النقاب عن الإصدار المطور من عصفور AI، النظام الأكثر تطوراً لتلخيص وترجمة المحتوى الإعلامي الدولي للقارئ العربي.</p>
          
          <h3>قدرات الذكاء الاصطناعي المتقدمة</h3>
          
          <ul>
            <li><strong>فهم سياقي عميق:</strong> تحليل السياق الثقافي والسياسي للمحتوى</li>
            <li><strong>ترجمة متخصصة:</strong> ترجمة المصطلحات التقنية والسياسية بدقة</li>
            <li><strong>تلخيص ذكي:</strong> استخلاص النقاط الأهم مع الحفاظ على المعنى</li>
            <li><strong>كشف التحيز:</strong> تحديد وتوضيح التحيزات الإعلامية في النصوص</li>
          </ul>
          
          <h3>التقنيات المستخدمة</h3>
          
          <p>يعتمد عصفور AI على:</p>
          
          <ul>
            <li>نماذج لغوية كبيرة مدربة على النصوص العربية</li>
            <li>خوارزميات التعلم العميق للفهم السياقي</li>
            <li>قواعد بيانات مصطلحات متخصصة</li>
            <li>أنظمة التحقق من الدقة والجودة</li>
          </ul>
          
          <h3>الإحصائيات والأداء</h3>
          
          <p>النتائج المحققة:</p>
          
          <ul>
            <li>دقة ترجمة تصل إلى 95% للنصوص الإخبارية</li>
            <li>تلخيص يحافظ على 90% من المعلومات الأساسية</li>
            <li>معالجة أكثر من 50,000 مقال يومياً</li>
            <li>دعم 15 لغة مع التخصص في الإنجليزية والفرنسية</li>
          </ul>
          
          <blockquote>
            <p>"عصفور AI لا يترجم فقط، بل يفهم ويتكيف مع الثقافة العربية لتقديم محتوى طبيعي وأصيل."</p>
          </blockquote>`,
          excerpt: "الجيل الجديد من تقنيات الذكاء الاصطناعي للتلخيص والترجمة مع فهم سياقي عميق ودقة عالية.",
          featuredImage: "/uploaded-images/blog-1751867528190-975082639.png",
          status: "published" as const,
          publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          categoryId: featuresCategory.id,
          viewCount: 789,
          readingTime: 5,
          language: "ar",
          createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          tags: ["عصفور AI", "ذكاء اصطناعي", "تلخيص ذكي", "ترجمة متقدمة"]
        },
        {
          title: "نظام التحقق المتقدم من صحة مصادر RSS",
          slug: "advanced-rss-validation-system",
          content: `<h2>ضمان جودة وموثوقية المصادر الإخبارية</h2>
          
          <p>نقدم نظام التحقق المتطور من صحة مصادر RSS، الذي يضمن جودة وموثوقية جميع المصادر الإخبارية المضافة إلى المنصة.</p>
          
          <h3>آليات التحقق الشاملة</h3>
          
          <ul>
            <li><strong>فحص تلقائي للروابط:</strong> التحقق من صحة عناوين URL قبل إضافتها للنظام</li>
            <li><strong>كشف تنسيق RSS:</strong> التعرف على أنواع تنسيقات RSS المختلفة وتوافقها</li>
            <li><strong>اختبار الاتصال:</strong> فحص قابلية الوصول للمصادر وسرعة الاستجابة</li>
            <li><strong>تنظيف البيانات:</strong> إزالة المحتوى المالوف والروابط المعطلة</li>
          </ul>
          
          <h3>معايير الجودة المتقدمة</h3>
          
          <p>النظام يطبق معايير صارمة تشمل:</p>
          
          <ul>
            <li>فحص التشفير وبروتوكولات الأمان (HTTPS)</li>
            <li>التحقق من بنية XML وصحة البيانات الوصفية</li>
            <li>كشف المحتوى المكرر والمضلل</li>
            <li>تقييم تكرار النشر ومعدل التحديث</li>
          </ul>
          
          <h3>التحقق في الوقت الفعلي</h3>
          
          <p>المديرون يستفيدون من:</p>
          
          <ul>
            <li>واجهة تفاعلية لاختبار المصادر قبل الإضافة</li>
            <li>تقارير مفصلة عن حالة كل مصدر RSS</li>
            <li>إشعارات تلقائية عند تعطل أي مصدر</li>
            <li>إحصائيات شاملة عن أداء المصادر</li>
          </ul>
          
          <h3>ضمان الاستمرارية</h3>
          
          <p>النظام يوفر:</p>
          
          <ul>
            <li>مراقبة مستمرة على مدار الساعة للمصادر النشطة</li>
            <li>آلية تلقائية لإعادة المحاولة عند فشل الاتصال</li>
            <li>نظام نسخ احتياطي للمصادر الحيوية</li>
            <li>تصنيف المصادر حسب مستوى الأولوية</li>
          </ul>
          
          <blockquote>
            <p>"نظام التحقق من RSS يضمن أن كل مصدر إخباري على منصة عصفور موثوق ومتاح دائماً."</p>
          </blockquote>`,
          excerpt: "نظام متطور للتحقق من صحة مصادر RSS يضمن جودة وموثوقية جميع المصادر الإخبارية مع مراقبة مستمرة.",
          featuredImage: "/uploaded-images/blog-1751867239405-750292336.png",
          status: "published" as const,
          publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          categoryId: featuresCategory.id,
          viewCount: 367,
          readingTime: 4,
          language: "ar",
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          tags: ["RSS", "التحقق من الصحة", "جودة المصادر", "موثوقية"]
        }
      ];

      // Add initial posts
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
              slug: this.generateSlug(tagName),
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
  }

  async getPosts(status?: string, limit?: number): Promise<BlogPost[]> {
    let posts = Array.from(this.posts.values());
    
    if (status) {
      posts = posts.filter(post => post.status === status);
    }
    
    posts.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
    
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
    return Array.from(this.categories.values()).filter(cat => cat.isActive);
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
    const category = this.categories.get(id);
    if (!category) return false;

    // Check if category has posts
    const categoryPosts = Array.from(this.posts.values()).filter(post => post.categoryId === id);
    if (categoryPosts.length > 0) {
      throw new Error('Cannot delete category with existing posts');
    }

    return this.categories.delete(id);
  }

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

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\u0600-\u06FF\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute) || 1;
  }

  async generateRSSFeed(): Promise<string> {
    const posts = await this.getPosts('published', 20);
    
    let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>مدونة منتج عصفور</title>
    <description>آخر التحديثات والميزات الجديدة في منصة عصفور</description>
    <link>https://osfoor.replit.app/blog</link>
    <language>ar</language>`;

    posts.forEach(post => {
      rss += `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt}]]></description>
      <link>https://osfoor.replit.app/blog/${post.slug}</link>
      <guid>https://osfoor.replit.app/blog/${post.slug}</guid>
      <pubDate>${post.publishedAt?.toUTCString()}</pubDate>
    </item>`;
    });

    rss += `
  </channel>
</rss>`;

    return rss;
  }

  async generateSitemap(): Promise<string[]> {
    const posts = await this.getPosts('published');
    return posts.map(post => `/blog/${post.slug}`);
  }
}

export const productBlogService = new ProductBlogService();