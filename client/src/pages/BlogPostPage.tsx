import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { EmailSubscription } from "../components/ui/EmailSubscription";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Eye, Tag, ArrowLeft, Share2, Twitter, Facebook, Linkedin, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage?: string;
  publishedAt: string;
  viewCount: number;
  readingTime: number;
  seoScore: number;
  readabilityScore: number;
  categoryId?: number;
  category?: {
    name: string;
    slug: string;
  };
  tags: string[];
  language: string;
  status: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  searchImpressions: number;
  clicks: number;
  ctr: number;
  avgPosition: number;
  createdAt: string;
  updatedAt: string;
}

interface RelatedPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string;
  publishedAt: string;
}

interface BlogPostPageProps {
  slug?: string;
}

export default function BlogPostPage({ slug: propSlug }: BlogPostPageProps = {}) {
  const params = useParams<{ slug: string }>();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const slug = propSlug || params.slug;

  const { data: post, isLoading } = useQuery<BlogPost>({
    queryKey: [`/api/product-blog/posts/${slug}`],
    enabled: !!slug,
  });

  const { data: relatedPosts } = useQuery<RelatedPost[]>({
    queryKey: ["/api/product-blog/posts", { limit: 3 }],
    enabled: !!post,
  });

  // Update document head for SEO
  useEffect(() => {
    if (post) {
      // Update page title
      document.title = post.metaTitle || `${post.title} - Osfoor Blog`;
      
      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', post.metaDescription || post.excerpt);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = post.metaDescription || post.excerpt;
        document.head.appendChild(meta);
      }

      // Update meta keywords
      if (post.metaKeywords) {
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) {
          metaKeywords.setAttribute('content', post.metaKeywords);
        } else {
          const meta = document.createElement('meta');
          meta.name = 'keywords';
          meta.content = post.metaKeywords;
          document.head.appendChild(meta);
        }
      }

      // Update Open Graph tags
      const ogTags = [
        { property: 'og:title', content: post.ogTitle || post.title },
        { property: 'og:description', content: post.ogDescription || post.excerpt },
        { property: 'og:image', content: post.ogImage || post.featuredImage || '' },
        { property: 'og:url', content: `${window.location.origin}/blog/${post.slug}` },
        { property: 'og:type', content: 'article' },
        { property: 'article:published_time', content: post.publishedAt },
        { property: 'article:author', content: 'Osfoor Team' },
        { property: 'article:section', content: post.category?.name || 'Product Updates' },
      ];

      ogTags.forEach(({ property, content }) => {
        if (content) {
          const existing = document.querySelector(`meta[property="${property}"]`);
          if (existing) {
            existing.setAttribute('content', content);
          } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', property);
            meta.content = content;
            document.head.appendChild(meta);
          }
        }
      });

      // Update Twitter Card tags
      const twitterTags = [
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: post.ogTitle || post.title },
        { name: 'twitter:description', content: post.ogDescription || post.excerpt },
        { name: 'twitter:image', content: post.ogImage || post.featuredImage || '' },
      ];

      twitterTags.forEach(({ name, content }) => {
        if (content) {
          const existing = document.querySelector(`meta[name="${name}"]`);
          if (existing) {
            existing.setAttribute('content', content);
          } else {
            const meta = document.createElement('meta');
            meta.name = name;
            meta.content = content;
            document.head.appendChild(meta);
          }
        }
      });

      // Add JSON-LD structured data
      const existingScript = document.querySelector('script[type="application/ld+json"]');
      if (existingScript) {
        existingScript.remove();
      }

      const structuredData = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "image": post.featuredImage || post.ogImage,
        "author": {
          "@type": "Organization",
          "name": "Osfoor Team"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Osfoor",
          "logo": {
            "@type": "ImageObject",
            "url": `${window.location.origin}/logo.png`
          }
        },
        "datePublished": post.publishedAt,
        "dateModified": post.publishedAt,
        "url": `${window.location.origin}/blog/${post.slug}`,
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${window.location.origin}/blog/${post.slug}`
        },
        "articleSection": post.category?.name || "Product Updates",
        "keywords": post.tags.join(", "),
        "wordCount": post.content.replace(/<[^>]*>/g, '').split(' ').length
      };

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [post]);

  const handleNewsletterSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;

    setIsSubscribing(true);

    try {
      const response = await fetch('/api/kit/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newsletterEmail.trim(),
          language: 'ar',
          source: 'blog-post',
          interests: ['product-updates', 'tech-news']
        }),
      });

      const result = await response.json();

      if (result.success) {
        setNewsletterEmail('');
        alert('تم الاشتراك بنجاح! سنرسل لك آخر التحديثات.');
      } else {
        alert(result.message || 'حدث خطأ في الاشتراك. يرجى المحاولة مرة أخرى.');
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      alert('حدث خطأ في الاشتراك. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.replace(/<[^>]*>/g, '').split(' ').length;
    return Math.ceil(words / wordsPerMinute);
  };

  const sharePost = (platform: string) => {
    if (!post) return;
    
    const url = encodeURIComponent(`${window.location.origin}/blog/${post.slug}`);
    const title = encodeURIComponent(post.title);
    const text = encodeURIComponent(post.excerpt);

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };

    if (platform === 'copy') {
      navigator.clipboard.writeText(`${window.location.origin}/blog/${post.slug}`);
      // Could add a toast notification here
    } else if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Post Not Found</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            The blog post you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/blog">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const readingTime = post.readingTime;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      {/* Navigation */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/blog">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Article Header */}
          <article itemScope itemType="https://schema.org/BlogPosting">
            <header className="mb-8">
              {/* Meta Information */}
              <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                {post.category && (
                  <Badge variant="secondary">
                    {post.category.name}
                  </Badge>
                )}
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  <time itemProp="datePublished" dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString('ar-AE', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </time>
                </span>
                <span className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {readingTime} دقيقة قراءة
                </span>
                <span className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {post.viewCount} مشاهدة
                </span>
              </div>

              {/* Title */}
              <h1 
                itemProp="headline" 
                className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
              >
                {post.title}
              </h1>

              {/* Excerpt */}
              <p 
                itemProp="description"
                className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-6"
              >
                {post.excerpt}
              </p>

              {/* Author and Share */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">O</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">فريق التطوير</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">المؤلف</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sharePost('twitter')}
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sharePost('facebook')}
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sharePost('linkedin')}
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sharePost('copy')}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </header>

            {/* Featured Image */}
            {post.featuredImage && (
              <div className="mb-8">
                <img
                  itemProp="image"
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-auto rounded-lg shadow-lg object-cover"
                  style={{ maxHeight: '500px' }}
                />
              </div>
            )}

            {/* Article Content */}
            <div 
              itemProp="articleBody"
              className="prose prose-lg dark:prose-invert max-w-none mb-8"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Tags */}
            {post.tags.length > 0 && (
              <footer className="border-t pt-6 mb-8">
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">
                    العلامات:
                  </span>
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </footer>
            )}
          </article>

          {/* Related Posts */}
          {relatedPosts && relatedPosts.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                مقالات ذات صلة
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.filter(rp => rp.slug !== post.slug).slice(0, 3).map((relatedPost) => (
                  <Card key={relatedPost.id} className="hover:shadow-lg transition-shadow">
                    {relatedPost.featuredImage && (
                      <div className="aspect-video overflow-hidden rounded-t-lg">
                        <img
                          src={relatedPost.featuredImage}
                          alt={relatedPost.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                        <Link
                          href={`/blog/${relatedPost.slug}`}
                          className="hover:text-[#EC4E20] dark:hover:text-[#EC4E20] transition-colors"
                        >
                          {relatedPost.title}
                        </Link>
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-3">
                        {relatedPost.excerpt}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(relatedPost.publishedAt).toLocaleDateString('ar-AE')}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Newsletter Signup */}
          <section className="mt-12 bg-orange-50 dark:bg-orange-900/20 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              ابق على اطلاع بأخبار المنتج
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
              اشترك في نشرتنا الإخبارية للحصول على آخر تحديثات المنتج وإعلانات المميزات الجديدة 
              ونظرات تطويرية مباشرة في صندوق بريدك الإلكتروني.
            </p>
            <form onSubmit={handleNewsletterSubscription} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="أدخل عنوان بريدك الإلكتروني"
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent text-right"
                dir="rtl"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <Button 
                type="submit" 
                className="bg-[#EC4E20] hover:bg-[#D63D1A] text-white px-8"
                disabled={isSubscribing}
              >
                {isSubscribing ? 'جاري الاشتراك...' : 'اشتراك'}
              </Button>
            </form>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}