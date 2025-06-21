import { useQuery } from "@tanstack/react-query";
import { ArrowRight, AlertCircle, Trophy, Laptop, Film, Briefcase, BookOpen, FlaskConical, HeartPulse, Palette } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { LiveArabiaTooltip } from "@/components/LiveArabiaTooltip";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface CategoryPageProps {
  categoryId: string;
}

export default function CategoryPage({ categoryId }: CategoryPageProps) {
  const [showSignIn, setShowSignIn] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Fetch specific category data - fallback to predefined categories
  const categoryMap: Record<string, any> = {
    'politics': { nameAr: 'سياسة', description: 'أحدث الأخبار السياسية', name: 'Politics' },
    'sports': { nameAr: 'رياضة', description: 'أخبار الرياضة والبطولات', name: 'Sports' },
    'technology': { nameAr: 'تكنولوجيا', description: 'أخبار التقنية والابتكار', name: 'Technology' },
    'business': { nameAr: 'أعمال', description: 'أخبار الاقتصاد والأعمال', name: 'Business' },
    'entertainment': { nameAr: 'ترفيه', description: 'أخبار الفن والترفيه', name: 'Entertainment' },
    'health': { nameAr: 'صحة', description: 'أخبار الصحة والطب', name: 'Health' },
    'science': { nameAr: 'علوم', description: 'أخبار العلوم والبحث', name: 'Science' },
    'culture': { nameAr: 'ثقافة', description: 'أخبار الثقافة والفنون', name: 'Culture' },
    'religion': { nameAr: 'دين', description: 'المحتوى الديني', name: 'Religion' }
  };

  const category = categoryMap[categoryId] || { nameAr: categoryId, description: `أخبار ${categoryId}`, name: categoryId };

  // NewsBeat Protocol: Fetch category-specific rollup news from all subcategories
  const { data: categoryNews = [], isLoading } = useQuery({
    queryKey: [`/api/news/category/${categoryId}`],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/news/category/${categoryId}?limit=20`);
        if (!response.ok) {
          // Fallback to general news if category endpoint doesn't exist
          const fallbackResponse = await fetch(`/api/news?limit=20`);
          return fallbackResponse.json();
        }
        return response.json();
      } catch (error) {
        console.warn(`Category ${categoryId} endpoint not available, using general news`);
        const fallbackResponse = await fetch(`/api/news?limit=20`);
        return fallbackResponse.json();
      }
    },
    staleTime: 30000, // 30 seconds
    refetchOnMount: true,
  });

  // Category icon mapping
  const categoryIconMap: Record<string, any> = {
    'General': AlertCircle,
    'Sports': Trophy,
    'Technology': Laptop,
    'Entertainment': Film,
    'Business': Briefcase,
    'Religion': BookOpen,
    'Science': FlaskConical,
    'Health': HeartPulse,
    'Culture': Palette
  };

  const handleSignInSuccess = () => {
    setIsAuthenticated(true);
    setShowSignIn(false);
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

  if (!category) {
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
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">القسم غير موجود</h2>
            <p className="text-gray-600 dark:text-gray-400">لم يتم العثور على هذا القسم</p>
          </div>
        </div>
      </div>
    );
  }

  const IconComponent = categoryIconMap[category.name] || AlertCircle;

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
        {/* Category Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 mb-8">
          <div className="flex items-center mb-4">
            <IconComponent className="h-8 w-8 text-[#EC4E20] ml-4" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{category.nameAr}</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">{category.description || `أحدث الأخبار في قسم ${category.nameAr}`}</p>
            </div>
          </div>
        </div>

        {/* News Articles */}
        <div className="grid gap-6">
          {categoryNews.length > 0 ? (
            categoryNews.map((article: any) => {
              // LiveArabia Protocol: Only show translation indicator for articles that were actually translated
              // Check for specific LiveArabia translation markers
              const isTranslated = article.isTranslated === true && 
                                   article.originalLanguage === 'en' &&
                                   article.translatedTitle &&
                                   article.originalTitle &&
                                   article.translatedTitle !== article.originalTitle;
              
              return (
                <article key={article.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <a 
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block hover:text-[#EC4E20] transition-colors"
                          onClick={() => trackEvent('article_click', category.name, article.title)}
                        >
                          <div className="mb-3 flex items-center gap-3">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white leading-tight flex-1">
                              {article.title}
                            </h2>
                            {isTranslated && (
                              <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap" 
                                    title="مترجم بواسطة OsfoorAI">مترجم</span>
                            )}
                          </div>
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
                    
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                      <a 
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                        onClick={() => trackEvent('article_read_more', category.name, article.title)}
                      >
                        <span className="ml-2">قراءة المزيد</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                      
                      {article.views && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {article.views} مشاهدة
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="text-center py-12">
              <AlertCircle className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">لا توجد أخبار</h3>
              <p className="text-gray-600 dark:text-gray-400">لا توجد أخبار متاحة في هذا القسم حالياً</p>
            </div>
          )}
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