import { 
  Brain, 
  Smartphone, 
  Code, 
  Rocket, 
  Shield, 
  Gamepad2, 
  Cloud, 
  Cpu 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const technologyCategories = [
  {
    id: '959',
    name: 'الذكاء الاصطناعي',
    nameAr: 'الذكاء الاصطناعي',
    icon: Brain,
    description: 'آخر التطورات في مجال الذكاء الاصطناعي والتعلم الآلي',
  },
  {
    id: '960',
    name: 'الهواتف المحمولة',
    nameAr: 'الهواتف المحمولة', 
    icon: Smartphone,
    description: 'أحدث إصدارات الهواتف الذكية والمراجعات التقنية',
  },
  {
    id: '961',
    name: 'الإنترنت',
    nameAr: 'الإنترنت',
    icon: Cloud,
    description: 'تطوير الإنترنت والشبكات والأدوات الحديثة',
  },
  {
    id: '962',
    name: 'الألعاب',
    nameAr: 'الألعاب',
    icon: Gamepad2,
    description: 'أخبار الألعاب والتطوير والاستثمارات التقنية',
  },
  {
    id: 'cybersecurity',
    name: 'الأمن السيبراني',
    nameAr: 'الأمن السيبراني',
    icon: Shield,
    description: 'أمان المعلومات والحماية من التهديدات الإلكترونية',

  },
  {
    id: 'games',
    name: 'الألعاب',
    nameAr: 'الألعاب',
    icon: Gamepad2,
    description: 'صناعة الألعاب والرياضات الإلكترونية',

  },
  {
    id: 'cloud',
    name: 'الحوسبة السحابية',
    nameAr: 'الحوسبة السحابية',
    icon: Cloud,
    description: 'خدمات السحابة والبنية التحتية الرقمية',

  },
  {
    id: 'hardware',
    name: 'الأجهزة',
    nameAr: 'الأجهزة',
    icon: Cpu,
    description: 'معالجات ومكونات الحاسوب والأجهزة الإلكترونية',

  }
];

export function TechnologyColumns() {
  const [, setLocation] = useLocation();
  // Use RSS-validated subcategory endpoints
  const { data: aiNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/959'],
    queryFn: () => fetch('/api/news/subcategory/959?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: mobileNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/960'],
    queryFn: () => fetch('/api/news/subcategory/960?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: internetNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/961'],
    queryFn: () => fetch('/api/news/subcategory/961?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  const { data: gamingNews = [] } = useQuery({
    queryKey: ['/api/news/subcategory/962'],
    queryFn: () => fetch('/api/news/subcategory/962?limit=3').then(res => res.json()),
    staleTime: 30000,
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {technologyCategories.map((category) => {
        const IconComponent = category.icon;
        
        // Get RSS-validated news for each subcategory
        const latestNews = (() => {
          switch (category.id) {
            case '959':
              return aiNews;
            case '960':
              return mobileNews;
            case '961':
              return internetNews;
            case '962':
              return gamingNews;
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