import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Globe, MapPin, Newspaper, TrendingUp } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { Link } from "wouter";

interface SubCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const generalSubCategories: SubCategory[] = [
  { id: 'levant', name: 'Levant', nameAr: 'بلاد الشام', icon: Globe, description: 'أخبار من سوريا ولبنان والأردن وفلسطين' },
  { id: 'gcc', name: 'GCC', nameAr: 'دول الخليج', icon: MapPin, description: 'أخبار دول مجلس التعاون الخليجي' },
  { id: 'north-africa', name: 'North Africa', nameAr: 'شمال أفريقيا', icon: Globe, description: 'أخبار من المغرب وتونس والجزائر وليبيا' },
  { id: 'egypt', name: 'Egypt', nameAr: 'مصر', icon: MapPin, description: 'الأخبار المصرية والأحداث الجارية' },
  { id: 'east-africa', name: 'East Africa', nameAr: 'شرق أفريقيا', icon: Globe, description: 'أخبار من السودان والصومال وجيبوتي' },
  { id: 'us', name: 'US', nameAr: 'الولايات المتحدة', icon: Globe, description: 'الأخبار الأمريكية والسياسة الخارجية' },
  { id: 'europe', name: 'Europe', nameAr: 'أوروبا', icon: Globe, description: 'أخبار أوروبا والاتحاد الأوروبي' },
  { id: 'world', name: 'World', nameAr: 'العالم', icon: TrendingUp, description: 'الأخبار العالمية والأحداث الدولية' }
];

export default function GeneralPage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Fetch general news articles
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['/api/news/category/1'], // General category ID = 1
  });

  const handleSignInSuccess = () => {
    setIsAuthenticated(true);
    setShowSignIn(false);
  };

  // Group news by region/topic for display
  const getNewsForSubCategory = (subCategoryId: string) => {
    // For now, show all general news. In a real implementation, 
    // this would filter by specific regions/topics
    return news.slice(0, 3);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header
          onSignInClick={() => setShowSignIn(true)}
          onCategorySelect={() => {}}
          onCountrySelect={() => {}}
          onProfileClick={() => {}}
          isAuthenticated={isAuthenticated}
        />
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EC4E20] mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header
        onSignInClick={() => setShowSignIn(true)}
        onCategorySelect={() => {}}
        onCountrySelect={() => {}}
        onProfileClick={() => {}}
        isAuthenticated={isAuthenticated}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 mb-8">
          <div className="flex items-center mb-4">
            <Newspaper className="h-8 w-8 text-[#EC4E20] ml-4" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الأخبار العامة</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                تابع آخر الأحداث والتطورات من جميع أنحاء العالم العربي والعالم
              </p>
            </div>
          </div>
        </div>

        {/* Sub-categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {generalSubCategories.map((subCategory) => {
            const IconComponent = subCategory.icon;
            const subCategoryNews = getNewsForSubCategory(subCategory.id);
            
            return (
              <div key={subCategory.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{subCategory.nameAr}</h3>
                </div>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{subCategory.description}</p>
                
                <div className="space-y-3 mb-4">
                  {subCategoryNews.length > 0 ? (
                    subCategoryNews.map((article: any) => (
                      <a 
                        key={article.id}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                        onClick={() => trackEvent('article_click', `general_${subCategory.id}`, article.title)}
                      >
                        <h4 className="font-medium text-gray-900 dark:text-white leading-tight mb-1 line-clamp-2">
                          {article.title}
                        </h4>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">{article.source}</p>
                      </a>
                    ))
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">
                      لا توجد أخبار متاحة حالياً
                    </p>
                  )}
                </div>
                
                <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
                  <button
                    onClick={() => trackEvent('subcategory_explore', `general_${subCategory.id}`)}
                    className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors flex items-center"
                  >
                    <span className="ml-2">استكشف المزيد</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Latest News Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">آخر الأخبار العامة</h2>
          
          <div className="grid gap-6">
            {news.length > 0 ? (
              news.map((article: any) => (
                <article key={article.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 pb-6 last:pb-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <a 
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block hover:text-[#EC4E20] transition-colors"
                        onClick={() => trackEvent('article_click', 'general_main', article.title)}
                      >
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 leading-tight">
                          {article.title}
                        </h3>
                      </a>
                      
                      {article.excerpt && (
                        <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                          {article.excerpt}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-4 space-x-reverse">
                          <span>{article.source}</span>
                          {article.author && <span>• {article.author}</span>}
                        </div>
                        {article.publishedAt && (
                          <span>{new Date(article.publishedAt).toLocaleDateString('ar-SA')}</span>
                        )}
                      </div>
                    </div>
                    
                    {article.imageUrl && (
                      <img 
                        src={article.imageUrl} 
                        alt={article.title}
                        className="w-32 h-24 object-cover rounded-lg mr-6 flex-shrink-0"
                      />
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="text-center py-12">
                <Newspaper className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">لا توجد أخبار</h3>
                <p className="text-gray-600 dark:text-gray-400">لا توجد أخبار عامة متاحة حالياً</p>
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