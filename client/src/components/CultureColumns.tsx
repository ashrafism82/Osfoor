import { 
  Palette, 
  BookOpen, 
  Lightbulb, 
  Camera, 
  Building, 
  Clock, 
  Languages,
  Calendar
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const cultureCategories = [
  {
    id: 'arts',
    name: 'الفنون الجميلة',
    nameAr: 'الفنون الجميلة',
    icon: Palette,
    description: 'فنون بصرية وتشكيلية عربية',
    articles: [
      { title: 'معرض الفن المعاصر في دبي يستقطب فنانين من العالم العربي', source: 'مجلة الفن' },
      { title: 'الخط العربي: فن عريق يجدد نفسه في العصر الحديث', source: 'دار الكتب المصرية' },
      { title: 'مهرجان الفنون التشكيلية السعودي يحتفي بالإبداع المحلي', source: 'وزارة الثقافة السعودية' }
    ]
  },
  {
    id: 'literature',
    name: 'الأدب',
    nameAr: 'الأدب', 
    icon: BookOpen,
    description: 'أدب وشعر وقصص عربية',
    articles: [
      { title: 'نجيب محفوظ: رائد الرواية العربية الحديثة', source: 'دار الشروق' },
      { title: 'مهرجان الشعر العربي يكرم شعراء الجيل الجديد', source: 'اتحاد الكتاب العرب' },
      { title: 'الأدب النسائي العربي يحقق نجاحات عالمية', source: 'المؤسسة العربية للدراسات' }
    ]
  },
  {
    id: 'intellectual',
    name: 'الفكر',
    nameAr: 'الفكر',
    icon: Lightbulb,
    description: 'فكر ومذاهب وفلسفة عربية',
    articles: [
      { title: 'تأثير ابن خلدون على الفكر الاجتماعي المعاصر', source: 'المركز العربي للأبحاث' },
      { title: 'ندوة "التنوير في الفكر العربي الحديث"', source: 'مؤسسة الفكر العربي' },
      { title: 'الفلسفة الإسلامية وإسهاماتها في الحضارة الإنسانية', source: 'جامعة الأزهر' }
    ]
  },
  {
    id: 'photography',
    name: 'التصوير',
    nameAr: 'التصوير',
    icon: Camera,
    description: 'فن التصوير الفوتوغرافي',
    articles: [
      { title: 'مصورون عرب يوثقون الحياة في الصحراء', source: 'ناشونال جيوغرافيك عربية' },
      { title: 'معرض "عيون عربية" للتصوير الوثائقي', source: 'المتحف العربي للفنون' },
      { title: 'مسابقة التصوير العربي تحتفي بجمال الطبيعة', source: 'مجلة التصوير' }
    ]
  },
  {
    id: 'museum',
    name: 'المتاحف',
    nameAr: 'المتاحف',
    icon: Building,
    description: 'متاحف وتراث ثقافي',
    articles: [
      { title: 'متحف اللوفر أبوظبي يضيف قطعاً أثرية نادرة', source: 'دائرة الثقافة أبوظبي' },
      { title: 'المتحف المصري الكبير يستعد للافتتاح الرسمي', source: 'وزارة الآثار المصرية' },
      { title: 'متحف الطيبات في جدة يحتفظ بتراث الحجاز', source: 'هيئة التراث السعودي' }
    ]
  },
  {
    id: 'history',
    name: 'التاريخ',
    nameAr: 'التاريخ',
    icon: Clock,
    description: 'تاريخ وحضارة عربية',
    articles: [
      { title: 'اكتشافات أثرية جديدة في بلاد الرافدين', source: 'المجلة الأثرية العراقية' },
      { title: 'دراسة تكشف تفاصيل جديدة عن الحضارة الأندلسية', source: 'معهد التاريخ الأندلسي' },
      { title: 'مشروع توثيق التراث الشعبي في بلاد الشام', source: 'دار الآثار الأردنية' }
    ]
  },
  {
    id: 'language',
    name: 'اللغة العربية',
    nameAr: 'اللغة العربية',
    icon: Languages,
    description: 'علوم اللغة والنحو العربي',
    articles: [
      { title: 'مؤتمر دولي لحماية اللغة العربية في العصر الرقمي', source: 'مجمع اللغة العربية' },
      { title: 'تطبيقات تقنية جديدة لتعليم النحو العربي', source: 'مركز الملك عبدالله' },
      { title: 'دراسة حول تطور المفردات العربية عبر التاريخ', source: 'معهد المخطوطات العربية' }
    ]
  },
  {
    id: 'events',
    name: 'الفعاليات الثقافية',
    nameAr: 'الفعاليات الثقافية',
    icon: Calendar,
    description: 'مهرجانات وفعاليات ثقافية عربية',
    articles: [
      { title: 'مهرجان الجنادرية الثقافي يحتفي بالتراث السعودي', source: 'وزارة الثقافة السعودية' },
      { title: 'مهرجان دبي للثقافة والفنون يستقطب فنانين عالميين', source: 'هيئة الثقافة دبي' },
      { title: 'أسبوع القاهرة للثقافة العربية يناقش قضايا معاصرة', source: 'وزارة الثقافة المصرية' }
    ]
  }
];

export function CultureColumns() {
  const [, setLocation] = useLocation();
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cultureCategories.map((category) => {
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
                latestNews.map((article: any, index: number) => 
                  article.id ? (
                    <button 
                      key={article.id}
                      onClick={() => setLocation(`/مقال/${article.id}`)}
                      className="block w-full text-right border-b border-gray-100 pb-3 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded transition-colors"
                    >
                      <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                      <p className="text-xs text-gray-500">{article.source}</p>
                    </button>
                  ) : (
                    <div key={index} className="block border-b border-gray-100 pb-3 last:border-0 last:pb-0 p-2">
                      <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{article.title}</h3>
                      <p className="text-xs text-gray-500">{article.source}</p>
                    </div>
                  )
                )
              ) : (
                category.articles.map((article, index) => (
                  <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                    <p className="text-xs text-gray-500">{article.source}</p>
                  </div>
                ))
              )}
            </div>
            
          </div>
        );
      })}
    </div>
  );
}