import { 
  BookOpen, 
  Scroll, 
  Scale, 
  Mic, 
  Calendar, 
  Heart, 
  GraduationCap, 
  MessageSquare 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const religionCategories = [
  {
    id: 'quran',
    name: 'القرآن الكريم',
    nameAr: 'القرآن الكريم',
    icon: BookOpen,
    description: 'تلاوات وتفسير وعلوم القرآن الكريم',

  },
  {
    id: 'hadith',
    name: 'الحديث الشريف',
    nameAr: 'الحديث الشريف', 
    icon: Scroll,
    description: 'أحاديث نبوية شريفة وشروحاتها',

  },
  {
    id: 'fiqh',
    name: 'الفقه الإسلامي',
    nameAr: 'الفقه الإسلامي',
    icon: Scale,
    description: 'أحكام شرعية ومسائل فقهية معاصرة',

  },
  {
    id: 'lectures',
    name: 'المحاضرات',
    nameAr: 'المحاضرات',
    icon: Mic,
    description: 'محاضرات دينية ودروس من العلماء',

  },
  {
    id: 'events',
    name: 'الفعاليات الدينية',
    nameAr: 'الفعاليات الدينية',
    icon: Calendar,
    description: 'مناسبات وفعاليات إسلامية',

  },
  {
    id: 'ethics',
    name: 'الأخلاق والقيم',
    nameAr: 'الأخلاق والقيم',
    icon: Heart,
    description: 'تعاليم إسلامية حول الأخلاق والقيم',

  },
  {
    id: 'education',
    name: 'التعليم الديني',
    nameAr: 'التعليم الديني',
    icon: GraduationCap,
    description: 'برامج تعليمية ومناهج دينية',

  },
  {
    id: 'dawah',
    name: 'الدعوة الإسلامية',
    nameAr: 'الدعوة الإسلامية',
    icon: MessageSquare,
    description: 'أنشطة دعوية وتوعية إسلامية',

  }
];

export function ReligionColumns() {
  const [, setLocation] = useLocation();
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {religionCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 5)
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