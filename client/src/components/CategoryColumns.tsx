import { 
  AlertCircle, 
  Trophy, 
  Laptop, 
  Film, 
  Briefcase, 
  BookOpen, 
  FlaskConical, 
  HeartPulse, 
  Palette 
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export function CategoryColumns() {
  // Fetch categories and news from API
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
  });

  const { data: news = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  // Map API categories to display categories with icons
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

  // Group news by category
  const getNewsForCategory = (categoryId: number) => {
    return news.filter((article: any) => article.categoryId === categoryId).slice(0, 3);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {categories.map((category: any) => {
        const IconComponent = categoryIconMap[category.name] || AlertCircle;
        const categoryNews = getNewsForCategory(category.id);
        
        return (
          <div key={category.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{category.nameAr}</h2>
              </div>
            </div>
            
            <div className="space-y-3">
              {categoryNews.length > 0 ? (
                categoryNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                    onClick={() => trackEvent('article_click', category.name, article.title)}
                  >
                    <h3 className="font-medium text-gray-900 dark:text-white leading-tight mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs">{article.source}</p>
                    {article.publishedAt && (
                      <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                        {new Date(article.publishedAt).toLocaleDateString('ar-SA')}
                      </p>
                    )}
                  </a>
                ))
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">
                  لا توجد أخبار متاحة حالياً
                </p>
              )}
            </div>
            
            {categoryNews.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                <Link 
                  to={`/category/${category.id}`}
                  className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                  onClick={() => trackEvent('category_view_all', category.name)}
                >
                  عرض المزيد ←
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}