import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Link } from "wouter";
import { 
  Globe, 
  MapPin, 
  Building2, 
  Users, 
  TrendingUp,
  Newspaper,
  AlertCircle,
  ExternalLink
} from "lucide-react";

interface NewsItem {
  id: number;
  title: string;
  source: string;
  url: string;
  excerpt?: string;
  imageUrl?: string;
  categoryId: number;
}

const generalCategories = [
  {
    id: 'levant',
    name: 'الشام',
    nameEn: 'Levant',
    description: 'أخبار بلاد الشام وشرق المتوسط',
    icon: MapPin,
    color: 'bg-blue-500',
    articles: []
  },
  {
    id: 'gcc',
    name: 'الخليج',
    nameEn: 'GCC',
    description: 'أخبار دول مجلس التعاون الخليجي',
    icon: Building2,
    color: 'bg-green-500',
    articles: []
  },
  {
    id: 'north-africa',
    name: 'شمال أفريقيا',
    nameEn: 'North Africa',
    description: 'أخبار المغرب العربي ومصر',
    icon: Globe,
    color: 'bg-orange-500',
    articles: []
  },
  {
    id: 'egypt',
    name: 'مصر',
    nameEn: 'Egypt',
    description: 'الأخبار المصرية المحلية والإقليمية',
    icon: AlertCircle,
    color: 'bg-red-500',
    articles: []
  },
  {
    id: 'east-africa',
    name: 'شرق أفريقيا',
    nameEn: 'East Africa',
    description: 'أخبار القرن الأفريقي والسودان',
    icon: Users,
    color: 'bg-purple-500',
    articles: []
  },
  {
    id: 'us',
    name: 'الولايات المتحدة',
    nameEn: 'US',
    description: 'الأخبار الأمريكية والشؤون الخارجية',
    icon: TrendingUp,
    color: 'bg-indigo-500',
    articles: []
  },
  {
    id: 'europe',
    name: 'أوروبا',
    nameEn: 'Europe',
    description: 'الأخبار الأوروبية والعلاقات العربية',
    icon: Globe,
    color: 'bg-cyan-500',
    articles: []
  },
  {
    id: 'world',
    name: 'العالم',
    nameEn: 'World',
    description: 'الأخبار العالمية والشؤون الدولية',
    icon: Newspaper,
    color: 'bg-pink-500',
    articles: []
  }
];

export default function GeneralPage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const { data: news, isLoading } = useQuery<NewsItem[]>({
    queryKey: ['/api/news'],
    queryFn: async () => {
      const response = await fetch('/api/news?limit=100');
      if (!response.ok) throw new Error('Failed to fetch news');
      return response.json();
    }
  });

  const handleSignInClick = () => {
    setShowSignIn(true);
  };

  const handleSignInSuccess = () => {
    setIsAuthenticated(true);
    setShowSignIn(false);
  };

  const handleCategorySelect = (category: string) => {
    // Handle category navigation
    console.log('Category selected:', category);
  };

  const handleCountrySelect = (country: string) => {
    // Handle country navigation
    console.log('Country selected:', country);
  };

  const handleProfileClick = () => {
    // Handle profile navigation
    console.log('Profile clicked');
  };

  // Distribute news items across categories based on source and content
  const categorizeNews = (newsItems: NewsItem[]) => {
    return generalCategories.map(category => {
      let categoryNews = [];
      
      // Simple categorization based on content and source
      if (newsItems) {
        categoryNews = newsItems.filter(item => {
          const title = item.title.toLowerCase();
          const source = item.source.toLowerCase();
          
          switch (category.id) {
            case 'levant':
              return title.includes('سوريا') || title.includes('لبنان') || title.includes('الأردن') || title.includes('فلسطين');
            case 'gcc':
              return title.includes('السعودية') || title.includes('الإمارات') || title.includes('قطر') || title.includes('الكويت') || title.includes('البحرين') || title.includes('عمان');
            case 'north-africa':
              return title.includes('المغرب') || title.includes('الجزائر') || title.includes('تونس') || title.includes('ليبيا');
            case 'egypt':
              return title.includes('مصر') || title.includes('القاهرة') || source.includes('مصر');
            case 'east-africa':
              return title.includes('السودان') || title.includes('الصومال') || title.includes('جيبوتي');
            case 'us':
              return title.includes('أمريكا') || title.includes('واشنطن') || title.includes('ترامب') || title.includes('بايدن');
            case 'europe':
              return title.includes('أوروبا') || title.includes('بريطانيا') || title.includes('فرنسا') || title.includes('ألمانيا');
            default:
              return true; // World gets remaining articles
          }
        }).slice(0, 5); // Limit to 5 articles per category
      }
      
      return {
        ...category,
        articles: categoryNews
      };
    });
  };

  const categorizedNews = categorizeNews(news || []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header
          onSignInClick={handleSignInClick}
          onCategorySelect={handleCategorySelect}
          onCountrySelect={handleCountrySelect}
          onProfileClick={handleProfileClick}
          isAuthenticated={isAuthenticated}
        />
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header
        onSignInClick={handleSignInClick}
        onCategorySelect={handleCategorySelect}
        onCountrySelect={handleCountrySelect}
        onProfileClick={handleProfileClick}
        isAuthenticated={isAuthenticated}
      />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار العامة</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            تابع آخر الأخبار من جميع أنحاء العالم العربي والعالم
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categorizedNews.map((category) => {
            const IconComponent = category.icon;
            
            return (
              <div key={category.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Category Header */}
                <div className={`${category.color} p-4 text-white`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                      <p className="text-sm opacity-90">{category.description}</p>
                    </div>
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>

                {/* Articles List */}
                <div className="p-4">
                  {category.articles.length > 0 ? (
                    <div className="space-y-3">
                      {category.articles.slice(0, 4).map((article, index) => (
                        <a
                          key={article.id}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group"
                        >
                          <div className="hover:bg-gray-50 p-2 rounded transition-colors">
                            <h4 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600">
                              {article.title}
                            </h4>
                            <div className="flex items-center justify-between mt-2">
                              <p className="text-xs text-gray-600">{article.source}</p>
                              <ExternalLink className="w-3 h-3 text-gray-400 group-hover:text-blue-600" />
                            </div>
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">لا توجد أخبار متاحة حالياً</p>
                    </div>
                  )}

                  {/* View More Link */}
                  {category.articles.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <Link 
                        to={`/category/${category.id}`}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1"
                      >
                        عرض المزيد
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Latest News Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">آخر الأخبار</h2>
          <div className="bg-white rounded-lg shadow-md p-6">
            {news && news.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news.slice(0, 9).map((article) => (
                  <a
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="hover:bg-gray-50 p-4 rounded-lg transition-colors">
                      <h3 className="font-medium text-gray-900 line-clamp-3 group-hover:text-blue-600 mb-2">
                        {article.title}
                      </h3>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600">{article.source}</p>
                        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Newspaper className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد أخبار متاحة</h3>
                <p className="text-gray-500">تحقق مرة أخرى لاحقاً للحصول على آخر الأخبار</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer
        onTermsClick={() => {}}
        onPrivacyClick={() => {}}
        onContactClick={() => {}}
      />

      {showSignIn && (
        <SignInModal
          onClose={() => setShowSignIn(false)}
          onSuccess={handleSignInSuccess}
        />
      )}
    </div>
  );
}