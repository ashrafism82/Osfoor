import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { 
  ChevronRight, 
  Home, 
  Share2, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Mail,
  Link as LinkIcon,
  Printer,
  ArrowUp,
  Eye,
  Clock,
  Globe,
  BookmarkPlus,
  MessageSquare,
  Heart,
  Send,
  Copy,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Sun,
  Moon,
  Type,
  Loader2,
  AlertCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface ArticleData {
  id: number;
  title: string;
  fullContent?: string;
  content: string;
  excerpt: string;
  source: string;
  sourceUrl: string;
  author?: string;
  publishedAt: string;
  imageUrl?: string;
  category: string;
  subcategory: string;
  tags: string[];
  views: number;
  readingTime?: number;
  url: string;
  isTranslated: boolean;
  arabicSlug?: string;
}

interface RelatedArticle {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  imageUrl?: string;
}

export function ArticlePage() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [fontSize, setFontSize] = useState(16);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const articleId = params.id ? parseInt(params.id) : null;

  // Fetch article data
  const { data: article, isLoading: articleLoading, error: articleError } = useQuery<ArticleData>({
    queryKey: [`/api/article/${articleId}`],
    enabled: !!articleId,
  });

  // Fetch related articles
  const { data: relatedArticles = [] } = useQuery<RelatedArticle[]>({
    queryKey: [`/api/article/${articleId}/related`],
    enabled: !!articleId,
  });

  // Track article view on component mount
  useEffect(() => {
    if (articleId && article) {
      fetch(`/api/article/${articleId}/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAgent: navigator.userAgent,
          referrer: document.referrer || '',
        }),
      }).catch(console.error);
    }
  }, [articleId, article]);

  // Scroll to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Share functionality
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = article ? article.title : '';

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    
    const shareUrls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      email: `mailto:?subject=${encodedText}&body=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedText} ${encodedUrl}`,
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const printArticle = () => {
    window.print();
  };

  if (articleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
            <span className="text-lg">جاري تحميل المقال...</span>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (articleError || !article) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
          <Card className="p-8 text-center max-w-md">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">خطأ في تحميل المقال</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              عذراً، لم نتمكن من العثور على المقال المطلوب.
            </p>
            <Button onClick={() => setLocation('/')} variant="outline">
              العودة للصفحة الرئيسية
            </Button>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy - HH:mm', { locale: ar });
    } catch {
      return 'تاريخ غير محدد';
    }
  };

  const getFaviconUrl = (sourceUrl: string) => {
    try {
      const domain = new URL(sourceUrl).hostname.replace('www.', '');
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
    } catch {
      return '/favicon.ico';
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDarkMode ? 'dark' : ''}`}>
      <Header />
      
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400" dir="rtl">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="p-1 h-auto text-gray-600 dark:text-gray-400 hover:text-orange-500"
            >
              <Home className="h-4 w-4" />
            </Button>
            <ChevronRight className="h-4 w-4" />
            <span className="hover:text-orange-500 cursor-pointer">
              {article.category}
            </span>
            <ChevronRight className="h-4 w-4" />
            <span className="hover:text-orange-500 cursor-pointer">
              {article.subcategory}
            </span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-orange-500">المقال</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="p-8 bg-white dark:bg-gray-800">
              {/* Article Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                      {article.category}
                    </Badge>
                    <Badge variant="outline">
                      {article.subcategory}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFontSize(prev => Math.max(12, prev - 2))}
                      className="p-2"
                    >
                      <Type className="h-4 w-4" />
                      <span className="sr-only">تصغير الخط</span>
                    </Button>
                    <span className="text-sm text-gray-500">{fontSize}px</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFontSize(prev => Math.min(24, prev + 2))}
                      className="p-2"
                    >
                      <Type className="h-4 w-4" />
                      <span className="sr-only">تكبير الخط</span>
                    </Button>
                  </div>
                </div>
                
                <h1 
                  className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-4"
                  style={{ fontSize: `${fontSize + 8}px` }}
                >
                  {article.title}
                </h1>
                
                {article.excerpt && (
                  <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                    {article.excerpt}
                  </p>
                )}
              </div>

              {/* Article Meta */}
              <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <img 
                      src={getFaviconUrl(article.sourceUrl)} 
                      alt={article.source}
                      className="w-4 h-4"
                      onError={(e) => {
                        e.currentTarget.src = '/favicon.ico';
                      }}
                    />
                    <span className="font-medium">{article.source}</span>
                  </div>
                  {article.author && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>بقلم:</span>
                      <span className="font-medium">{article.author}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(article.publishedAt)}</span>
                  </div>
                  {article.readingTime && (
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      <span>{article.readingTime} دقائق قراءة</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{article.views.toLocaleString()} مشاهدة</span>
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              {article.imageUrl && (
                <div className="mb-8">
                  <img 
                    src={article.imageUrl} 
                    alt={article.title}
                    className="w-full h-64 lg:h-96 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Article Content */}
              <div 
                className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-a:text-orange-600 dark:prose-a:text-orange-400"
                style={{ fontSize: `${fontSize}px` }}
                dir="rtl"
                dangerouslySetInnerHTML={{ 
                  __html: article.fullContent || article.content 
                }}
              />

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold mb-3">الكلمات المفتاحية</h3>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag, index) => (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className="hover:bg-orange-50 hover:border-orange-200 dark:hover:bg-orange-900 dark:hover:border-orange-700"
                      >
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Source Attribution */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    <span className="font-semibold text-orange-800 dark:text-orange-200">المصدر الأصلي</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img 
                        src={getFaviconUrl(article.sourceUrl)} 
                        alt={article.source}
                        className="w-5 h-5"
                        onError={(e) => {
                          e.currentTarget.src = '/favicon.ico';
                        }}
                      />
                      <span className="text-orange-700 dark:text-orange-300 font-medium">{article.source}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(article.url, '_blank')}
                      className="text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/30"
                    >
                      <ExternalLink className="h-4 w-4 ml-2" />
                      زيارة المصدر
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Reading Controls */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">أدوات القراءة</h3>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className="w-full justify-start"
                >
                  <BookmarkPlus className={`h-4 w-4 ml-2 ${isBookmarked ? 'fill-current' : ''}`} />
                  {isBookmarked ? 'تمت الإضافة للمفضلة' : 'إضافة للمفضلة'}
                </Button>
                
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="w-full justify-start"
                  >
                    <Share2 className="h-4 w-4 ml-2" />
                    مشاركة المقال
                  </Button>
                  
                  {showShareMenu && (
                    <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-2 z-10">
                      <div className="grid grid-cols-2 gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare('facebook')}
                          className="justify-start text-blue-600"
                        >
                          <Facebook className="h-4 w-4 ml-2" />
                          فيسبوك
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare('twitter')}
                          className="justify-start text-sky-500"
                        >
                          <Twitter className="h-4 w-4 ml-2" />
                          تويتر
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare('whatsapp')}
                          className="justify-start text-green-600"
                        >
                          <MessageSquare className="h-4 w-4 ml-2" />
                          واتساب
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copyToClipboard}
                          className="justify-start text-gray-600"
                        >
                          <Copy className="h-4 w-4 ml-2" />
                          نسخ الرابط
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={printArticle}
                  className="w-full justify-start"
                >
                  <Printer className="h-4 w-4 ml-2" />
                  طباعة المقال
                </Button>
              </div>
            </Card>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <Card className="p-4">
                <h3 className="font-semibold mb-4">مقالات ذات صلة</h3>
                <div className="space-y-4">
                  {relatedArticles.slice(0, 5).map((relatedArticle) => (
                    <div 
                      key={relatedArticle.id}
                      className="group cursor-pointer"
                      onClick={() => setLocation(`/مقال/${relatedArticle.id}`)}
                    >
                      <div className="flex gap-3">
                        {relatedArticle.imageUrl && (
                          <img 
                            src={relatedArticle.imageUrl} 
                            alt={relatedArticle.title}
                            className="w-16 h-12 object-cover rounded flex-shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                            {relatedArticle.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <span>{relatedArticle.source}</span>
                            <span>•</span>
                            <span>{formatDate(relatedArticle.publishedAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Scroll to top button */}
      {showScrollTop && (
        <Button
          onClick={scrollToTop}
          className="fixed bottom-6 left-6 w-12 h-12 rounded-full bg-orange-600 hover:bg-orange-700 text-white shadow-lg z-50"
          size="sm"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>
      )}

      <Footer />
    </div>
  );
}