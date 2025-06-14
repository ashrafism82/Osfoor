import { 
  AlertCircle, 
  Trophy, 
  Laptop, 
  Film, 
  Briefcase, 
  Youtube, 
  Twitter,
  Star
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

// Homepage specific categories as per specification
const homepageCategories = [
  {
    id: 'news',
    nameAr: 'أخبار',
    nameEn: 'News',
    icon: AlertCircle,
    categoryId: 1,
    description: 'آخر الأخبار من العالم العربي',
    subcategories: ['الشام', 'الخليج', 'شمال أفريقيا', 'مصر', 'شرق أفريقيا', 'أمريكا', 'أوروبا', 'العالم']
  },
  {
    id: 'sports',
    nameAr: 'رياضة',
    nameEn: 'Sports', 
    icon: Trophy,
    categoryId: 2,
    description: 'أحدث الأخبار الرياضية والبطولات',
    subcategories: ['كرة القدم', 'كرة السلة', 'التنس', 'الأولمبياد', 'فنون القتال', 'الكرة الطائرة', 'السباقات', 'السباحة']
  },
  {
    id: 'technology',
    nameAr: 'تكنولوجيا',
    nameEn: 'Technology',
    icon: Laptop,
    categoryId: 3,
    description: 'التطورات التقنية والرقمية',
    subcategories: ['الذكاء الاصطناعي', 'الهواتف الذكية', 'البرمجيات', 'الشركات الناشئة', 'الأمن السيبراني', 'الألعاب', 'الحوسبة السحابية', 'الأجهزة']
  },
  {
    id: 'business',
    nameAr: 'أعمال',
    nameEn: 'Business',
    icon: Briefcase,
    categoryId: 4,
    description: 'الأخبار الاقتصادية والتجارية',
    subcategories: ['الأسواق', 'الشركات', 'الاقتصاد', 'العقارات', 'الطاقة', 'التمويل', 'ريادة الأعمال', 'التداول']
  },
  {
    id: 'entertainment',
    nameAr: 'ترفيه',
    nameEn: 'Entertainment',
    icon: Film,
    categoryId: 6,
    description: 'أخبار الترفيه والفن',
    subcategories: ['أفلام', 'مسلسلات', 'موسيقى', 'مشاهير', 'مسرح', 'فنون', 'مهرجانات', 'فيديو حسب الطلب']
  },
  {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    icon: Youtube,
    categoryId: null,
    description: 'أحدث المقاطع المرئية',
    subcategories: ['قنوات متابعة', 'فيديوهات موصى بها', 'محتوى ترندي', 'تعليمي', 'ترفيهي', 'رياضي', 'تقني', 'ثقافي']
  },
  {
    id: 'twitter',
    nameAr: 'تويتر',
    nameEn: 'Twitter',
    icon: Twitter,
    categoryId: null,
    description: 'الترندات والتغريدات الرائجة',
    subcategories: ['هاشتاغات رائجة', 'حسابات موصى بها', 'تغريدات ترندي', 'أخبار عاجلة', 'نقاشات', 'آراء', 'تحليلات', 'تفاعل']
  },
  {
    id: 'sponsored',
    nameAr: 'مدفوع',
    nameEn: 'Sponsored By',
    icon: Star,
    categoryId: null,
    description: 'المحتوى المدفوع والرعايات',
    subcategories: ['إعلانات', 'محتوى مدفوع', 'رعايات', 'شراكات', 'عروض خاصة', 'منتجات', 'خدمات', 'فعاليات']
  }
];

export function CategoryColumns() {
  // Fetch all news for real content
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  // Get news for specific category
  const getNewsForCategory = (categoryId: number | null) => {
    if (!categoryId || !Array.isArray(allNews)) return [];
    return allNews.filter((article: any) => article?.categoryId === categoryId).slice(0, 3);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {homepageCategories.map((category) => {
        const IconComponent = category.icon;
        const categoryNews = getNewsForCategory(category.categoryId);
        const hasContent = categoryNews.length > 0 || category.id === 'youtube' || category.id === 'twitter' || category.id === 'sponsored';
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.nameAr}</h2>
              </div>
              {category.id === 'sponsored' && (
                <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-medium">
                  مدفوع
                </span>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {/* Real news articles for news categories */}
              {categoryNews.length > 0 ? (
                categoryNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors"
                    onClick={() => trackEvent('article_click', category.nameEn, article.title)}
                  >
                    <h3 className="font-medium text-gray-900 dark:text-white leading-tight mb-1 line-clamp-2">{article.title}</h3>
                    <div className="flex justify-between items-center">
                      <p className="text-gray-600 dark:text-gray-400 text-xs">{article.source}</p>
                      {article.publishedAt && (
                        <p className="text-gray-500 dark:text-gray-500 text-xs">
                          {new Date(article.publishedAt).toLocaleDateString('ar-SA')}
                        </p>
                      )}
                    </div>
                  </a>
                ))
              ) : (
                /* Special content for YouTube, Twitter, and Sponsored */
                <div className="space-y-2">
                  {category.subcategories.slice(0, 3).map((subcategory, index) => (
                    <div key={index} className="text-sm hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded cursor-pointer transition-colors">
                      <h3 className="font-medium text-gray-900 dark:text-white leading-tight mb-1">{subcategory}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-xs">
                        {category.id === 'youtube' && 'محتوى فيديو متاح'}
                        {category.id === 'twitter' && 'تحديثات مباشرة'}
                        {category.id === 'sponsored' && 'محتوى ترويجي'}
                        {category.id !== 'youtube' && category.id !== 'twitter' && category.id !== 'sponsored' && 'قريباً'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Learn More Button */}
            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
              <Link 
                to={
                  category.id === 'youtube' ? '/youtube' :
                  category.id === 'twitter' ? '/twitter' :
                  category.id === 'sponsored' ? '/sponsored' :
                  category.categoryId ? `/category/${category.categoryId}` : '#'
                }
                className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                onClick={() => trackEvent('learn_more_click', category.nameEn)}
              >
                تعلم المزيد ←
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}