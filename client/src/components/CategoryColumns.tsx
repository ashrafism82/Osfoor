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

// Icon mapping for categories
const iconMap: Record<string, any> = {
  'politics': AlertCircle,
  'news': AlertCircle,
  'breaking': AlertCircle,
  'sports': Trophy,
  'technology': Laptop,
  'entertainment': Film,
  'business': Briefcase,
  'religion': Star,
  'science': Laptop,
  'health': AlertCircle,
  'culture': Film,
  'youtube': Youtube,
  'twitter': Twitter,
  'sponsored': Star
};

// Homepage specific categories as per specification - will be replaced by API data
const fallbackCategories = [
  {
    id: 'politics',
    nameAr: 'سياسة',
    nameEn: 'Politics',
    icon: AlertCircle,
    categoryId: 1,
    description: 'الأخبار السياسية والحكومية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'sports',
    nameAr: 'رياضة',
    nameEn: 'Sports', 
    icon: Trophy,
    categoryId: 2,
    description: 'أحدث الأخبار الرياضية والبطولات',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'technology',
    nameAr: 'تكنولوجيا',
    nameEn: 'Technology',
    icon: Laptop,
    categoryId: 3,
    description: 'التطورات التقنية والرقمية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'business',
    nameAr: 'أعمال',
    nameEn: 'Business',
    icon: Briefcase,
    categoryId: 4,
    description: 'الأخبار الاقتصادية والتجارية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'entertainment',
    nameAr: 'ترفيه',
    nameEn: 'Entertainment',
    icon: Film,
    categoryId: 6,
    description: 'أخبار الترفيه والفن',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
  },
  {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    icon: Youtube,
    categoryId: null,
    description: 'أحدث المقاطع المرئية',
    subcategories: ['Politics', 'Sports', 'Technology', 'Entertainment', 'Business', 'Religion', 'Science', 'Health', 'Culture', 'Youtube', 'Twitter', 'Sponsored By']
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

interface PageSettings {
  id: number;
  pageId: string;
  name: string;
  path: string;
  categories: any[];
  createdAt: string;
  updatedAt: string;
}

export function CategoryColumns() {
  // Fetch homepage page settings from admin
  const { data: pageSettings, isLoading: pageSettingsLoading, error } = useQuery<PageSettings>({
    queryKey: ['/api/page-settings/main'],
  });

  // Fetch all news for real content
  const { data: allNews = [], isLoading: newsLoading } = useQuery({
    queryKey: ['/api/news'],
  });

  // Show loading state while data is being fetched
  if (pageSettingsLoading || newsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  // Show error state if data fetch failed
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">
          <p>حدث خطأ في تحميل البيانات</p>
          <p className="text-sm mt-2">يرجى المحاولة مرة أخرى</p>
        </div>
      </div>
    );
  }

  // Use only authentic data from API with proper type safety
  const displayCategories = (pageSettings?.categories || []) as any[];

  // If no categories are available, show empty state
  if (displayCategories.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">
          <p>لا توجد أقسام متاحة حالياً</p>
          <p className="text-sm mt-2">يرجى المحاولة مرة أخرى لاحقاً</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {displayCategories
        .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
        .filter((cat: any) => cat.isActive !== false)
        .map((category: any) => {
        const IconComponent = iconMap[category.id] || AlertCircle;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
              </div>
              {category.id === 'sponsored' && (
                <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-medium">
                  مدفوع
                </span>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{`تصفح أحدث أخبار ${category.name}`}</p>
            
            <div className="space-y-3">
              <div className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                <h3 className="font-medium text-gray-900 leading-tight mb-1">
                  {category.id === 'youtube' && 'قناة عصفور الإعلامية'}
                  {category.id === 'twitter' && 'حساب عصفور الرسمي'}
                  {category.id === 'sponsored' && 'محتوى ترويجي مميز'}
                  {category.id !== 'youtube' && category.id !== 'twitter' && category.id !== 'sponsored' && `أحدث ${category.name}`}
                </h3>
                <p className="text-gray-600 text-xs">
                  محتوى متاح من المصادر المعتمدة
                </p>
              </div>
              <div className="text-sm hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors">
                <h3 className="font-medium text-gray-900 leading-tight mb-1">
                  تصفح المزيد
                </h3>
                <p className="text-gray-600 text-xs">
                  انقر للاطلاع على جميع الأخبار
                </p>
              </div>
            </div>
            
            {/* Learn More Button */}
            <div className="mt-4 pt-3 border-t border-gray-100">
              <Link 
                to={
                  category.id === 'news' ? '/news' :
                  category.id === 'sports' ? '/sports' :
                  category.id === 'technology' ? '/technology' :
                  category.id === 'business' ? '/business' :
                  category.id === 'entertainment' ? '/entertainment' :
                  category.id === 'youtube' ? '/youtube' :
                  category.id === 'twitter' ? '/twitter' :
                  category.id === 'sponsored' ? '/sponsored' :
                  '#'
                }
                className="text-sm text-[#EC4E20] hover:text-[#d63e16] font-medium transition-colors"
                onClick={() => trackEvent('learn_more_click', category.nameEn || category.name)}
              >
                عرض المزيد ←
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}