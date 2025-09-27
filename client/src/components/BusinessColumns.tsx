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
import { useLocation } from 'wouter';

const businessCategories = [
  {
    id: '963',
    name: 'الأسواق',
    nameAr: 'الأسواق',
    icon: TrendingUp,
    description: 'أسعار الأسهم والبورصات ومؤشرات الأسواق المالية',
  },
  {
    id: '964',
    name: 'الاقتصاد',
    nameAr: 'الاقتصاد',
    icon: DollarSign,
    description: 'التطورات الاقتصادية والنمو وسياسات المالية العامة',
  },
  {
    id: '965',
    name: 'الشركات الناشئة',
    nameAr: 'الشركات الناشئة', 
    icon: Building2,
    description: 'أخبار الشركات الناشئة وتطوراتها في المنطقة',
  },
  {
    id: '966',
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
  const [, setLocation] = useLocation();
  // Use RSS-validated subcategory endpoints
  const { data: marketsNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/963'],
    queryFn: () => fetch('/api/news/subcategory/963?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: economyNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/964'],
    queryFn: () => fetch('/api/news/subcategory/964?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: startupsNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/965'],
    queryFn: () => fetch('/api/news/subcategory/965?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: energyNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/966'],
    queryFn: () => fetch('/api/news/subcategory/966?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {businessCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get RSS-validated news for each subcategory
        const latestNews = (() => {
          switch (category.id) {
            case '963':
              return marketsNews;
            case '964':
              return economyNews;
            case '965':
              return startupsNews;
            case '966':
              return energyNews;
            default:
              return [];
          }
        })();
        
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
                  <button 
                    key={article.id}
                    onClick={() => setLocation(`/مقال/${article.id}`)}
                    className="block w-full text-right border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </button>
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