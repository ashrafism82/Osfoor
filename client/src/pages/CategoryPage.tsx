import { useQuery } from "@tanstack/react-query";
import { ArrowRight, AlertCircle, Trophy, Laptop, Film, Briefcase, BookOpen, FlaskConical, HeartPulse, Palette } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LiveArabiaTooltip } from "@/components/LiveArabiaTooltip";
import { trackEvent } from "@/lib/analytics";
import { useLocation } from "wouter";

interface CategoryPageProps {
  categoryId: string;
}

interface Category {
  id: number;
  name: string;
  nameAr?: string;
  description?: string;
  icon?: string;
}

export default function CategoryPage({ categoryId }: CategoryPageProps) {
  const [, setLocation] = useLocation();
  
  // Fetch specific category data
  const { data: category } = useQuery<Category>({
    queryKey: [`/api/categories/${categoryId}`],
  });

  // NewsBeat Protocol: Fetch category rollup news (latest 5 from all subcategories)
  const { data: news = [], isLoading } = useQuery({
    queryKey: [`/api/news/category/${categoryId}/rollup`],
    queryFn: () => fetch(`/api/news/category/${categoryId}/rollup?limit=20`).then(res => res.json()),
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EC4E20] mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!category || !news.length) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">لا توجد أخبار متاحة</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">جاري تحديث المحتوى...</p>
          </div>
        </div>
      </div>
    );
  }

  const Icon = categoryIconMap[category?.name || ''] || AlertCircle;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Category Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center">
            <Icon className="h-8 w-8 text-[#EC4E20] ml-4" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{category?.nameAr || category?.name}</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">آخر الأخبار والتحديثات</p>
            </div>
          </div>
        </div>

        {/* News Grid */}
        <div className="grid gap-6">
          {news.map((article: any, index: number) => (
            <article key={article.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white hover:text-[#EC4E20] dark:hover:text-[#FF9505] transition-colors cursor-pointer">
                  {article.isTranslated ? (
                    <LiveArabiaTooltip article={article}>
                      {article.title}
                    </LiveArabiaTooltip>
                  ) : (
                    article.title
                  )}
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap mr-4">
                  {new Date(article.publishedAt).toLocaleDateString('ar-AE')}
                </span>
              </div>
              
              {article.excerpt && (
                <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                  {article.excerpt}
                </p>
              )}
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#EC4E20] font-medium">{article.source}</span>
                <button 
                  onClick={() => {
                    trackEvent('article_click', 'category_page', category?.nameAr || category?.name || '');
                    setLocation(`/مقال/${article.id}`);
                  }}
                  className="text-[#EC4E20] hover:text-[#FF9505] flex items-center text-sm font-medium transition-colors"
                >
                  قراءة المزيد
                  <ArrowRight className="h-4 w-4 mr-1" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}