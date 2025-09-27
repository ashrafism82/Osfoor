import { 
  Apple, 
  Dumbbell, 
  Brain, 
  Baby, 
  Pill, 
  Activity, 
  Utensils, 
  Heart 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const healthCategories = [
  {
    id: 'nutrition',
    name: 'التغذية',
    nameAr: 'التغذية',
    icon: Apple,
    description: 'نصائح غذائية وأنظمة صحية',

  },
  {
    id: 'fitness',
    name: 'اللياقة البدنية',
    nameAr: 'اللياقة البدنية', 
    icon: Dumbbell,
    description: 'تمارين رياضية ونصائح لياقة',

  },
  {
    id: 'psychology',
    name: 'علم النفس',
    nameAr: 'علم النفس',
    icon: Brain,
    description: 'صحة نفسية ونصائح معنوية',

  },
  {
    id: 'mothers',
    name: 'صحة الأمهات',
    nameAr: 'صحة الأمهات',
    icon: Baby,
    description: 'رعاية الأمومة والطفولة',

  },
  {
    id: 'medicines',
    name: 'الأدوية',
    nameAr: 'الأدوية',
    icon: Pill,
    description: 'معلومات دوائية ونصائح استخدام',

  },
  {
    id: 'diseases',
    name: 'الأمراض',
    nameAr: 'الأمراض',
    icon: Activity,
    description: 'معلومات طبية حول الأمراض',

  },
  {
    id: 'nutrition2',
    name: 'علم التغذية',
    nameAr: 'علم التغذية',
    icon: Utensils,
    description: 'دراسات وأبحاث تغذوية',

  },
  {
    id: 'firstaid',
    name: 'الإسعافات الأولية',
    nameAr: 'الإسعافات الأولية',
    icon: Heart,
    description: 'دليل الطوارئ والإسعافات',

  }
];

export function HealthColumns() {
  const [, setLocation] = useLocation();
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {healthCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 8)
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