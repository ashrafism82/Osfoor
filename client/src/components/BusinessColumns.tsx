import { 
  TrendingUp, 
  Building2, 
  DollarSign, 
  Home, 
  Zap, 
  CreditCard, 
  Users, 
  BarChart3 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const businessCategories = [
  {
    id: 'markets',
    name: 'الأسواق المالية',
    nameAr: 'الأسواق المالية',
    icon: TrendingUp,
    description: 'أسعار الأسهم والبورصات ومؤشرات الأسواق المالية',

  },
  {
    id: 'companies',
    name: 'الشركات',
    nameAr: 'الشركات', 
    icon: Building2,
    description: 'أخبار الشركات الكبرى وتطوراتها في المنطقة',

  },
  {
    id: 'economy',
    name: 'الاقتصاد',
    nameAr: 'الاقتصاد',
    icon: DollarSign,
    description: 'التطورات الاقتصادية والنمو وسياسات المالية العامة',

  },
  {
    id: 'real-estate',
    name: 'العقارات',
    nameAr: 'العقارات',
    icon: Home,
    description: 'سوق العقارات والمشاريع السكنية والاستثمارية',

  },
  {
    id: 'energy',
    name: 'الطاقة',
    nameAr: 'الطاقة',
    icon: Zap,
    description: 'قطاع النفط والغاز والطاقة المتجددة',

  },
  {
    id: 'finance',
    name: 'التمويل',
    nameAr: 'التمويل',
    icon: CreditCard,
    description: 'الخدمات المصرفية والتمويل والتقنيات المالية',

  },
  {
    id: 'entrepreneurship',
    name: 'ريادة الأعمال',
    nameAr: 'ريادة الأعمال',
    icon: Users,
    description: 'الشركات الناشئة وحاضنات الأعمال والابتكار',

  },
  {
    id: 'trading',
    name: 'التداول',
    nameAr: 'التداول',
    icon: BarChart3,
    description: 'تداول الأسهم والسلع والعملات الرقمية',

  }
];

export function BusinessColumns() {
  // Fetch all news for real content
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {businessCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get latest news articles from RSS feeds for business category (categoryId: 4)
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 4)
          .slice(0, 3) : [];
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {latestNews.length > 0 ? (
                latestNews.map((article: any) => (
                  <a 
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </a>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  <p className="text-sm">لا توجد أخبار متاحة حالياً</p>
                </div>
              )}
            </div>
            
          </div>
        );
      })}
    </div>
  );
}