import { 
  Trophy, 
  Target, 
  Award,
  Medal,
  Zap,
  Users,
  Car,
  Waves
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const sportsCategories = [
  {
    id: '955',
    name: 'كرة القدم',
    icon: Trophy,
  },
  {
    id: '956',
    name: 'كرة السلة',
    icon: Target,
  },
  {
    id: '957',
    name: 'الألعاب الأولمبية',
    icon: Medal,
  },
  {
    id: '958',
    name: 'الفورمولا 1',
    icon: Car,
  },
  {
    id: 'martial-arts',
    name: 'الفنون القتالية',
    icon: Zap,

  },
  {
    id: 'volleyball',
    name: 'الكرة الطائرة',
    icon: Users,

  },
  {
    id: 'car-racing',
    name: 'سباق السيارات',
    icon: Car,

  },
  {
    id: 'swimming',
    name: 'السباحة',
    icon: Waves,

  }
];

export function SportsColumns() {
  const [, setLocation] = useLocation();
  // Use RSS-validated subcategory endpoints
  const { data: footballNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/955'],
    queryFn: () => fetch('/api/news/subcategory/955?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: basketballNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/956'],
    queryFn: () => fetch('/api/news/subcategory/956?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: olympicsNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/957'],
    queryFn: () => fetch('/api/news/subcategory/957?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: formulaNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/958'],
    queryFn: () => fetch('/api/news/subcategory/958?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {sportsCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get RSS-validated news for each subcategory
        const latestNews = (() => {
          switch (category.id) {
            case '955':
              return footballNews;
            case '956':
              return basketballNews;
            case '957':
              return olympicsNews;
            case '958':
              return formulaNews;
            default:
              return [];
          }
        })();
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {/* Category Header */}
            <div className="bg-white p-4">
              <div className="flex items-center gap-3">
                <IconComponent className="h-6 w-6 text-[#EC4E20]" />
                <h3 className="font-bold text-lg text-gray-900">{category.name}</h3>
              </div>
            </div>
            
            {/* Articles */}
            <div className="p-4">
              <div className="space-y-4">
                {latestNews.length > 0 ? (
                  latestNews.map((article: any) => (
                    <button
                      key={article.id}
                      onClick={() => setLocation(`/مقال/${article.id}`)}
                      className="block w-full text-right border-b border-gray-100 last:border-b-0 pb-3 last:pb-0"
                    >
                      <h4 className="text-sm font-semibold text-gray-900 leading-5 mb-2 hover:text-[#EC4E20] cursor-pointer transition-colors line-clamp-2">
                        {article.title}
                      </h4>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{article.source}</span>
                        <span className="text-xs text-gray-400">منذ ساعات</span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    <p className="text-sm">لا توجد أخبار متاحة حالياً</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}