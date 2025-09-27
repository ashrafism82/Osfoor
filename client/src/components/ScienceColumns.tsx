import { 
  TestTube, 
  Microscope, 
  Brain, 
  Telescope, 
  Dna, 
  Atom, 
  Zap, 
  DollarSign 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const scienceCategories = [
  {
    id: 'research',
    name: 'البحث العلمي',
    nameAr: 'البحث العلمي',
    icon: TestTube,
    description: 'أحدث الأبحاث والدراسات العلمية',
    articles: [
      { title: 'دراسة جديدة تكشف عن علاج واعد لمرض الزهايمر', source: 'مجلة الطبيعة العلمية' },
      { title: 'باحثون عرب يطورون تقنية جديدة لتحلية المياه', source: 'الجامعة الأمريكية' },
      { title: 'البحث العلمي في السعودية يحقق قفزة نوعية', source: 'مدينة الملك عبدالعزيز' }
    ]
  },
  {
    id: 'physics',
    name: 'الفيزياء',
    nameAr: 'الفيزياء', 
    icon: Atom,
    description: 'اكتشافات وتطورات في علم الفيزياء',
    articles: [
      { title: 'اكتشاف جسيمات جديدة في مصادم الهادرونات الكبير', source: 'سيرن' },
      { title: 'فيزيائيون يحققون اختراقا في الاندماج النووي', source: 'معهد ماساتشوستس' },
      { title: 'نظرية الكم الجديدة تفسر ظواهر فيزيائية غامضة', source: 'جامعة أكسفورد' }
    ]
  },
  {
    id: 'neuroscience',
    name: 'علم الأعصاب',
    nameAr: 'علم الأعصاب',
    icon: Brain,
    description: 'أبحاث الدماغ والجهاز العصبي',
    articles: [
      { title: 'دراسة تكشف كيف يعالج الدماغ المعلومات أثناء النوم', source: 'جامعة هارفارد' },
      { title: 'تقنية جديدة لعلاج الشلل باستخدام زراعة الدماغ', source: 'معهد الأعصاب' },
      { title: 'اكتشاف منطقة جديدة في الدماغ مسؤولة عن الذاكرة', source: 'مجلة علوم الأعصاب' }
    ]
  },
  {
    id: 'astronomy',
    name: 'علم الفلك',
    nameAr: 'علم الفلك',
    icon: Telescope,
    description: 'استكشاف الفضاء والكون',
    articles: [
      { title: 'تلسكوب جيمس ويب يلتقط صورا مذهلة لمجرات بعيدة', source: 'ناسا' },
      { title: 'اكتشاف كوكب جديد قابل للحياة خارج النظام الشمسي', source: 'وكالة الفضاء الأوروبية' },
      { title: 'علماء فلك عرب يشاركون في مشروع البحث عن الحياة', source: 'المرصد الفلكي العربي' }
    ]
  },
  {
    id: 'biology',
    name: 'علم الأحياء',
    nameAr: 'علم الأحياء',
    icon: Dna,
    description: 'علوم الحياة والكائنات الحية',
    articles: [
      { title: 'اكتشاف نوع جديد من البكتيريا يمكنه أكل البلاستيك', source: 'معهد البحوث البيولوجية' },
      { title: 'تطوير تقنية التعديل الجيني لعلاج الأمراض الوراثية', source: 'مجلة الأحياء الطبية' },
      { title: 'دراسة تكشف عن آلية جديدة للتطور في النباتات', source: 'الجمعية الملكية' }
    ]
  },
  {
    id: 'chemistry',
    name: 'الكيمياء',
    nameAr: 'الكيمياء',
    icon: Microscope,
    description: 'أبحاث وتطورات في علم الكيمياء',
    articles: [
      { title: 'تطوير مادة جديدة فائقة التوصيل في درجة حرارة الغرفة', source: 'معهد الكيمياء' },
      { title: 'كيميائيون ينجحون في تحويل ثاني أكسيد الكربون إلى وقود', source: 'جامعة كامبريدج' },
      { title: 'اكتشاف عنصر كيميائي جديد في المختبر', source: 'الجدول الدوري الحديث' }
    ]
  },
  {
    id: 'quantum',
    name: 'الفيزياء الكمية',
    nameAr: 'الفيزياء الكمية',
    icon: Zap,
    description: 'عالم الكم والتقنيات الكمية',
    articles: [
      { title: 'تطوير أول حاسوب كمي عربي في الإمارات', source: 'جامعة خليفة' },
      { title: 'اختراق في تقنية النقل الكمي للمعلومات', source: 'معهد الكم' },
      { title: 'تجربة جديدة تثبت صحة نظرية التشابك الكمي', source: 'مختبر الفيزياء المتقدمة' }
    ]
  },
  {
    id: 'funding',
    name: 'التمويل العلمي',
    nameAr: 'التمويل العلمي',
    icon: DollarSign,
    description: 'استثمارات ومنح البحث العلمي',
    articles: [
      { title: 'السعودية تخصص 20 مليار ريال للبحث والتطوير', source: 'وزارة التعليم السعودية' },
      { title: 'صندوق محمد بن راشد للابتكار يدعم 100 مشروع علمي', source: 'حكومة دبي' },
      { title: 'قطر تطلق برنامج منح بحثية بقيمة 500 مليون ريال', source: 'الصندوق القطري للبحث' }
    ]
  }
];

export function ScienceColumns() {
  const [, setLocation] = useLocation();
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {scienceCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 7)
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