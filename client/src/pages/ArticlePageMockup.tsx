import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  Type
} from "lucide-react";
import { useState } from "react";

// Mock article data based on current Osfoor database structure
const mockArticle = {
  id: 12345,
  title: "السعودية تطلق مشروع نيوم الجديد: مدينة المستقبل بتكنولوgia الذكاء الاصطناعي",
  content: `<div class="article-content">
    <p>أعلنت المملكة العربية السعودية اليوم عن إطلاق المرحلة التالية من مشروع نيوم، والتي تتضمن مدينة ذكية متطورة تعتمد على أحدث تقنيات الذكاء الاصطناعي والطاقة المتجددة.</p>
    
    <h3>ملامح المشروع الجديد</h3>
    <p>يهدف المشروع إلى إنشاء بيئة حضرية مستدامة تحتضن أكثر من مليون نسمة، وتوفر فرص عمل في مجالات التكنولوجيا المتقدمة والطاقة النظيفة والسياحة البيئية.</p>
    
    <p>وقال ولي العهد السعودي الأمير محمد بن سلمان في تصريحات صحفية: "هذا المشروع يمثل رؤيتنا لمستقبل المدن الذكية، حيث تتكامل التكنولوجيا مع البيئة لخلق تجربة معيشية فريدة."</p>
    
    <h3>الاستثمار والتمويل</h3>
    <p>يتوقع أن يجذب المشروع استثمارات تزيد عن 200 مليار دولار على مدى العقد القادم، مما يجعله واحداً من أكبر المشاريع التنموية في المنطقة.</p>
    
    <p>كما ستعتمد المدينة الجديدة على الطاقة المتجددة بنسبة 100%، مع استخدام الطاقة الشمسية وطاقة الرياح لتشغيل جميع المرافق.</p>
  </div>`,
  excerpt: "المملكة العربية السعودية تعلن عن المرحلة التالية من مشروع نيوم بمدينة ذكية تعتمد على الذكاء الاصطناعي",
  source: "الأردن اليوم",
  sourceUrl: "https://alordoon.com",
  author: "محمد العربي",
  publishedAt: "2025-09-24T10:30:00Z",
  imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=400&fit=crop",
  category: "أعمال",
  subcategory: "اقتصاد",
  tags: ["السعودية", "نيوم", "الذكاء الاصطناعي", "الطاقة المتجددة"],
  views: 1247,
  readingTime: 3,
  url: "https://alordoon.com/saudi-neom-project-ai-city-2025",
  isTranslated: false,
  arabicSlug: "السعودية-تطلق-مشروع-نيوم-الجديد"
};

// Related articles mock data
const relatedArticles = [
  {
    id: 12346,
    title: "الإمارات تستثمر 50 مليار درهم في الذكاء الاصطناعي",
    source: "البيان",
    publishedAt: "2025-09-23T15:20:00Z",
    imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=200&h=120&fit=crop",
    category: "تكنولوجيا"
  },
  {
    id: 12347,
    title: "قطر تدشن أول مدينة ذكية بالخليج العربي",
    source: "الراية",
    publishedAt: "2025-09-23T12:10:00Z",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&h=120&fit=crop",
    category: "أعمال"
  },
  {
    id: 12348,
    title: "مصر تطلق استراتيجية الطاقة المتجددة 2030",
    source: "الأهرام",
    publishedAt: "2025-09-22T18:45:00Z",
    imageUrl: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=200&h=120&fit=crop",
    category: "بيئة"
  },
  {
    id: 12349,
    title: "الكويت توقع اتفاقية تطوير التكنولوجيا المالية",
    source: "الأنباء",
    publishedAt: "2025-09-22T14:30:00Z",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&h=120&fit=crop",
    category: "مالية"
  }
];

export default function ArticlePageMockup() {
  const [fontSize, setFontSize] = useState('medium');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Mock reading progress calculation
  const handleScroll = () => {
    const scrolled = window.scrollY;
    const maxHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrolled / maxHeight) * 100;
    setScrollProgress(Math.min(progress, 100));
  };

  // Mock social share functions
  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const shareOnTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(mockArticle.title)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const shareOnWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(mockArticle.title + ' ' + window.location.href)}`, '_blank');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('تم نسخ الرابط بنجاح!');
  };

  const printArticle = () => {
    window.print();
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isDarkMode ? 'dark' : ''}`} dir="rtl">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-50">
        <div 
          className="h-full bg-[#EC4E20] transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Header />
      
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Home className="h-4 w-4" />
            <ChevronRight className="h-4 w-4" />
            <span className="hover:text-[#EC4E20] cursor-pointer">{mockArticle.category}</span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-gray-900 font-medium truncate">{mockArticle.title}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Article Content */}
          <div className="lg:col-span-3">
            <article className="bg-white rounded-lg shadow-sm overflow-hidden">
              
              {/* Article Header */}
              <div className="p-6 pb-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="bg-[#EC4E20] text-white">
                    {mockArticle.category}
                  </Badge>
                  <Badge variant="outline">{mockArticle.subcategory}</Badge>
                </div>
                
                <h1 className={`text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-4 ${
                  fontSize === 'small' ? 'text-xl md:text-2xl' : 
                  fontSize === 'large' ? 'text-3xl md:text-4xl' : ''
                }`}>
                  {mockArticle.title}
                </h1>
                
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  {mockArticle.excerpt}
                </p>
                
                {/* Article Meta Information */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>{mockArticle.views.toLocaleString('ar-SA')} مشاهدة</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{mockArticle.readingTime} دقائق قراءة</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span>{new Date(mockArticle.publishedAt).toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>

                {/* Source Attribution Box */}
                <Card className="bg-orange-50 border-orange-200 p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-lg">
                        <Globe className="h-5 w-5 text-[#EC4E20]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">المصدر الأصلي</h3>
                        <p className="text-sm text-gray-600">{mockArticle.source}</p>
                        {mockArticle.author && (
                          <p className="text-xs text-gray-500">بقلم: {mockArticle.author}</p>
                        )}
                      </div>
                    </div>
                    <a 
                      href={mockArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#d63e16] transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>المصدر</span>
                    </a>
                  </div>
                </Card>
              </div>

              {/* Featured Image */}
              <div className="relative">
                <img 
                  src={mockArticle.imageUrl} 
                  alt={mockArticle.title}
                  className="w-full h-64 md:h-80 object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm">صورة تعبيرية - مشروع نيوم السعودي</p>
                </div>
              </div>

              {/* Reading Controls */}
              <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">خيارات القراءة:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={fontSize === 'small' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFontSize('small')}
                    >
                      <Type className="h-3 w-3" />
                    </Button>
                    <Button
                      variant={fontSize === 'medium' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFontSize('medium')}
                    >
                      <Type className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={fontSize === 'large' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFontSize('large')}
                    >
                      <Type className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={isDarkMode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                  >
                    {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant={isBookmarked ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsBookmarked(!isBookmarked)}
                  >
                    <BookmarkPlus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Article Content */}
              <div className="p-6">
                <div 
                  className={`prose prose-lg max-w-none text-gray-900 leading-relaxed ${
                    fontSize === 'small' ? 'text-sm' : fontSize === 'large' ? 'text-xl' : 'text-base'
                  }`}
                  dangerouslySetInnerHTML={{ __html: mockArticle.content }}
                />
              </div>

              {/* Article Tags */}
              <div className="p-6 pt-0">
                <Separator className="mb-4" />
                <div className="flex flex-wrap gap-2">
                  {mockArticle.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-gray-200">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Social Sharing */}
              <div className="p-6 bg-gray-50">
                <h3 className="font-semibold mb-4">شارك المقال</h3>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={shareOnFacebook} className="bg-blue-600 hover:bg-blue-700">
                    <Facebook className="h-4 w-4 ml-2" />
                    فيسبوك
                  </Button>
                  <Button onClick={shareOnTwitter} className="bg-black hover:bg-gray-800">
                    <Twitter className="h-4 w-4 ml-2" />
                    تويتر
                  </Button>
                  <Button onClick={shareOnWhatsApp} className="bg-green-600 hover:bg-green-700">
                    <MessageSquare className="h-4 w-4 ml-2" />
                    واتساب
                  </Button>
                  <Button onClick={copyLink} variant="outline">
                    <LinkIcon className="h-4 w-4 ml-2" />
                    نسخ الرابط
                  </Button>
                  <Button onClick={printArticle} variant="outline">
                    <Printer className="h-4 w-4 ml-2" />
                    طباعة
                  </Button>
                </div>
              </div>
            </article>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Related Articles */}
            <Card className="p-6 mb-6">
              <h3 className="font-bold text-lg mb-4">مقالات ذات صلة</h3>
              <div className="space-y-4">
                {relatedArticles.map((article) => (
                  <div key={article.id} className="flex gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm line-clamp-2 mb-1">
                        {article.title}
                      </h4>
                      <p className="text-xs text-gray-500">{article.source}</p>
                      <Badge variant="outline" className="text-xs mt-1">
                        {article.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Newsletter Subscription */}
            <Card className="p-6 mb-6 bg-gradient-to-br from-[#EC4E20] to-[#d63e16] text-white">
              <h3 className="font-bold text-lg mb-2">اشترك في النشرة الإخبارية</h3>
              <p className="text-sm mb-4 opacity-90">احصل على أحدث الأخبار مباشرة في بريدك الإلكتروني</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="بريدك الإلكتروني"
                  className="flex-1 px-3 py-2 rounded text-gray-900 text-sm"
                />
                <Button variant="secondary" size="sm">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* Popular Articles */}
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">الأكثر قراءة</h3>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((rank) => (
                  <div key={rank} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                    <div className="bg-[#EC4E20] text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                      {rank}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm line-clamp-2">
                        عنوان المقال رقم {rank} الأكثر قراءة هذا الأسبوع
                      </h4>
                      <p className="text-xs text-gray-500">منذ {rank + 2} ساعات</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <Button 
        className="fixed bottom-8 left-8 rounded-full w-12 h-12 shadow-lg"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp className="h-5 w-5" />
      </Button>

      <Footer />
    </div>
  );
}