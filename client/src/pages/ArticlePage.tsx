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
  Linkedin, 
  Mail,
  Link as LinkIcon,
  Printer,
  ArrowUp,
  Eye,
  Clock,
  Globe,
  BookmarkPlus,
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
import { SiWhatsapp, SiTelegram, SiX, SiFacebook } from "react-icons/si";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useTheme } from "@/contexts/ThemeContext";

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
  featuredImageCaption?: string;
  category: string;
  subcategory: string;
  countryId?: number;
  countryName?: string;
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
  const { theme, setTheme, actualTheme } = useTheme();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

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

  // Scroll to top button visibility and progress bar
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
      
      // Update progress bar
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = (window.scrollY / scrollHeight) * 100;
      setScrollProgress(Math.min(100, Math.max(0, scrolled)));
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
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-50">
        <div 
          className="h-full bg-[#EC4E20] transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
      
      <Header />
      
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400" dir="rtl">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="p-1 h-auto text-gray-600 dark:text-gray-400 hover:text-[#EC4E20]"
            >
              <Home className="h-4 w-4" />
            </Button>
            {article.countryName ? (
              <>
                <ChevronRight className="h-4 w-4" />
                <span className="hover:text-[#EC4E20] cursor-pointer">
                  {article.countryName}
                </span>
              </>
            ) : null}
            <ChevronRight className="h-4 w-4" />
            <span className="hover:text-[#EC4E20] cursor-pointer">
              {article.category}
            </span>
            <ChevronRight className="h-4 w-4" />
            <span className="hover:text-[#EC4E20] cursor-pointer">
              {article.subcategory}
            </span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-[#EC4E20]">المقال</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
              {/* Article Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-[#EC4E20] text-white uppercase font-bold px-3 py-1">
                      {article.category}
                    </Badge>
                    <Badge variant="outline">
                      {article.subcategory}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-500">{article.views.toLocaleString()}</span>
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
                <div className="mb-8 relative">
                  <img 
                    src={article.imageUrl} 
                    alt={article.title}
                    className="w-full h-64 lg:h-96 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  {article.featuredImageCaption && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 rounded-b-lg">
                      <p className="text-white text-sm">{article.featuredImageCaption}</p>
                    </div>
                  )}
                </div>
              )}
              
              {/* Reading Controls - Inline */}
              <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-4">
                  {/* Font Size Controls */}
                  <div className="flex items-center gap-2 border-r border-gray-300 dark:border-gray-600 pr-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">حجم الخط:</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFontSize(prev => Math.max(12, prev - 2))}
                      className="h-8 w-8 p-0"
                    >
                      <Type className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-gray-500 min-w-[40px] text-center">{fontSize}px</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFontSize(prev => Math.min(24, prev + 2))}
                      className="h-8 w-8 p-0"
                    >
                      <Type className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  {/* Dark Mode Toggle */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTheme(actualTheme === 'dark' ? 'light' : 'dark')}
                    className="h-8 w-8 p-0"
                  >
                    {actualTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>
                </div>
                
                {/* Share Buttons - Inline */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    className="h-8 w-8 p-0 hover:bg-gray-50"
                    title="نسخ الرابط"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare('whatsapp')}
                    className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600 hover:border-green-600"
                    title="مشاركة على واتساب"
                  >
                    <SiWhatsapp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare('telegram')}
                    className="h-8 w-8 p-0 hover:bg-sky-50 hover:text-sky-600 hover:border-sky-600"
                    title="مشاركة على تيليجرام"
                  >
                    <SiTelegram className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare('twitter')}
                    className="h-8 w-8 p-0 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-900"
                    title="مشاركة على X"
                  >
                    <SiX className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare('facebook')}
                    className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600"
                    title="مشاركة على فيسبوك"
                  >
                    <SiFacebook className="h-4 w-4" />
                  </Button>
                </div>
              </div>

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
                <div className="bg-[#EC4E20]/10 dark:bg-[#EC4E20]/20 p-4 rounded-lg border border-[#EC4E20]/20">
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
                      onClick={() => window.open(article.url, '_blank')}
                      className="bg-[#EC4E20] text-white hover:bg-[#D4451C] rounded-lg px-4 py-2"
                    >
                      زيارة المصدر
                      <ExternalLink className="h-4 w-4 mr-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Related Articles Section */}
          <div className="lg:col-span-1">
            {relatedArticles.length > 0 && (
              <div>
                <h3 className="text-lg font-bold mb-4">مقالات ذات صلة</h3>
                <div className="space-y-4">
                  {relatedArticles.slice(0, 4).map((relatedArticle) => (
                    <Card 
                      key={relatedArticle.id}
                      className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setLocation(`/مقال/${relatedArticle.id}`)}
                    >
                      <div className="flex gap-3">
                        {relatedArticle.imageUrl && (
                          <img 
                            src={relatedArticle.imageUrl} 
                            alt={relatedArticle.title}
                            className="w-20 h-16 object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="text-sm font-medium line-clamp-2 hover:text-[#EC4E20] transition-colors">
                            {relatedArticle.title}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {relatedArticle.source}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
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