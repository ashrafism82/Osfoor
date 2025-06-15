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

const healthCategories = [
  {
    id: 'nutrition',
    name: 'التغذية',
    nameAr: 'التغذية',
    icon: Apple,
    description: 'نصائح غذائية وأنظمة صحية',
    articles: [
      { title: 'فوائد النظام الغذائي المتوسطي للصحة القلبية', source: 'المجلة الطبية العربية' },
      { title: 'أطعمة تقوي جهاز المناعة في فصل الشتاء', source: 'وزارة الصحة' },
      { title: 'دليل التغذية الصحية للأطفال والمراهقين', source: 'مستشفى الملك فيصل' }
    ]
  },
  {
    id: 'fitness',
    name: 'اللياقة البدنية',
    nameAr: 'اللياقة البدنية', 
    icon: Dumbbell,
    description: 'تمارين رياضية ونصائح لياقة',
    articles: [
      { title: 'برنامج تمارين منزلية لمدة 30 يوماً', source: 'أكاديمية اللياقة' },
      { title: 'فوائد المشي اليومي لصحة القلب والعقل', source: 'جمعية القلب السعودية' },
      { title: 'تمارين اليوغا للمبتدئين - دليل شامل', source: 'مركز العافية' }
    ]
  },
  {
    id: 'psychology',
    name: 'علم النفس',
    nameAr: 'علم النفس',
    icon: Brain,
    description: 'صحة نفسية ونصائح معنوية',
    articles: [
      { title: 'كيفية التعامل مع القلق والتوتر في العمل', source: 'المركز النفسي' },
      { title: 'أهمية النوم الصحي للصحة النفسية', source: 'مستشفى دلة' },
      { title: 'تقنيات التأمل لتحسين الصحة النفسية', source: 'عيادة الطب النفسي' }
    ]
  },
  {
    id: 'mothers',
    name: 'صحة الأمهات',
    nameAr: 'صحة الأمهات',
    icon: Baby,
    description: 'رعاية الأمومة والطفولة',
    articles: [
      { title: 'التغذية السليمة أثناء فترة الحمل', source: 'مستشفى الولادة' },
      { title: 'نصائح للعناية بالطفل في الأشهر الأولى', source: 'طب الأطفال' },
      { title: 'أهمية الرضاعة الطبيعية لصحة الأم والطفل', source: 'منظمة الصحة العالمية' }
    ]
  },
  {
    id: 'medicines',
    name: 'الأدوية',
    nameAr: 'الأدوية',
    icon: Pill,
    description: 'معلومات دوائية ونصائح استخدام',
    articles: [
      { title: 'دليل الاستخدام الآمن للمضادات الحيوية', source: 'هيئة الغذاء والدواء' },
      { title: 'أدوية جديدة لعلاج السكري النوع الثاني', source: 'المؤسسة العامة للغذاء والدواء' },
      { title: 'تفاعلات دوائية يجب تجنبها', source: 'الصيدلة السريرية' }
    ]
  },
  {
    id: 'diseases',
    name: 'الأمراض',
    nameAr: 'الأمراض',
    icon: Activity,
    description: 'معلومات طبية حول الأمراض',
    articles: [
      { title: 'أعراض مرض السكري المبكرة وطرق الوقاية', source: 'جمعية السكري' },
      { title: 'دليل شامل حول أمراض القلب وعوامل الخطر', source: 'مركز القلب' },
      { title: 'الوقاية من السرطان: نصائح طبية مهمة', source: 'مركز الأورام' }
    ]
  },
  {
    id: 'nutrition2',
    name: 'علم التغذية',
    nameAr: 'علم التغذية',
    icon: Utensils,
    description: 'دراسات وأبحاث تغذوية',
    articles: [
      { title: 'دراسة حديثة عن تأثير الفيتامينات على المناعة', source: 'معهد التغذية' },
      { title: 'البروتينات النباتية وفوائدها الصحية', source: 'أكاديمية التغذية' },
      { title: 'تأثير السكريات المضافة على صحة الأطفال', source: 'مجلة التغذية العلمية' }
    ]
  },
  {
    id: 'firstaid',
    name: 'الإسعافات الأولية',
    nameAr: 'الإسعافات الأولية',
    icon: Heart,
    description: 'دليل الطوارئ والإسعافات',
    articles: [
      { title: 'خطوات الإنعاش القلبي الرئوي للمبتدئين', source: 'الهلال الأحمر' },
      { title: 'كيفية التعامل مع الحروق البسيطة', source: 'دليل الطوارئ' },
      { title: 'الإسعافات الأولية للاختناق عند الأطفال', source: 'طب الطوارئ' }
    ]
  }
];

export function HealthColumns() {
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