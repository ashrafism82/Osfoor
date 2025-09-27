import { 
  Building2, 
  Landmark, 
  Users, 
  Briefcase, 
  Plane, 
  GraduationCap, 
  Activity, 
  MapPin 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from 'wouter';

const countriesCategories = [
  {
    id: 'government',
    name: 'الحكومة والسياسة',
    nameAr: 'الحكومة والسياسة',
    icon: Building2,
    description: 'أخبار حكومية وقرارات سياسية',
    articles: [
      { title: 'مجلس الوزراء السعودي يقر استراتيجية جديدة للتنمية', source: 'واس' },
      { title: 'الرئيس المصري يفتتح مشاريع تنموية جديدة في الصعيد', source: 'الأهرام' },
      { title: 'الإمارات تطلق مبادرة حكومية لتعزيز الاستدامة', source: 'وام' }
    ]
  },
  {
    id: 'economy',
    name: 'الاقتصاد المحلي',
    nameAr: 'الاقتصاد المحلي', 
    icon: Briefcase,
    description: 'تطورات اقتصادية ومشاريع محلية',
    articles: [
      { title: 'ارتفاع الناتج المحلي الإجمالي في دول الخليج بنسبة 4.2%', source: 'بلومبرغ الشرق' },
      { title: 'المغرب يجذب استثمارات أجنبية بقيمة 3 مليارات دولار', source: 'الاقتصادية' },
      { title: 'مصر تسجل نمواً في صادرات الغاز الطبيعي', source: 'روبورتاج' }
    ]
  },
  {
    id: 'society',
    name: 'المجتمع والثقافة',
    nameAr: 'المجتمع والثقافة',
    icon: Users,
    description: 'قضايا اجتماعية وثقافية محلية',
    articles: [
      { title: 'مهرجان الثقافة العربية في تونس يحتفي بالتراث المحلي', source: 'تونس الآن' },
      { title: 'حملة توعوية في الأردن لتعزيز دور المرأة في المجتمع', source: 'بترا' },
      { title: 'مبادرة شبابية لبنانية لحماية البيئة في بيروت', source: 'النهار' }
    ]
  },
  {
    id: 'tourism',
    name: 'السياحة والسفر',
    nameAr: 'السياحة والسفر',
    icon: Plane,
    description: 'وجهات سياحية ومعالم تاريخية',
    articles: [
      { title: 'السعودية تستقبل 100 مليون زائر سنوياً بحلول 2030', source: 'الهيئة السعودية للسياحة' },
      { title: 'افتتاح المتحف الكبير في مصر يجذب سياحاً من العالم', source: 'وزارة السياحة المصرية' },
      { title: 'دبي تحتل المرتبة الأولى كوجهة سياحية في المنطقة', source: 'دبي للسياحة' }
    ]
  },
  {
    id: 'education',
    name: 'التعليم والبحث',
    nameAr: 'التعليم والبحث',
    icon: GraduationCap,
    description: 'نظم تعليمية ومؤسسات بحثية',
    articles: [
      { title: 'جامعة الملك عبدالعزيز تحتل مرتبة متقدمة عالمياً', source: 'التعليم العالي السعودي' },
      { title: 'قطر تفتتح مراكز بحثية جديدة في جامعة حمد بن خليفة', source: 'قطر اليوم' },
      { title: 'الجامعة الأمريكية في بيروت تطلق برامج دراسية مبتكرة', source: 'الجامعة الأمريكية' }
    ]
  },
  {
    id: 'health',
    name: 'الصحة العامة',
    nameAr: 'الصحة العامة',
    icon: Activity,
    description: 'خدمات صحية ومبادرات طبية',
    articles: [
      { title: 'الإمارات تطلق برنامجاً وطنياً للفحص المبكر للسرطان', source: 'وزارة الصحة الإماراتية' },
      { title: 'مستشفى الملك فيصل التخصصي ينجح في عملية نادرة', source: 'الصحة السعودية' },
      { title: 'المغرب يحقق تقدماً في مؤشرات الصحة العامة', source: 'وزارة الصحة المغربية' }
    ]
  },
  {
    id: 'heritage',
    name: 'التراث والآثار',
    nameAr: 'التراث والآثار',
    icon: Landmark,
    description: 'مواقع أثرية وتراث ثقافي',
    articles: [
      { title: 'اكتشاف آثار جديدة في منطقة العلا بالسعودية', source: 'هيئة التراث السعودي' },
      { title: 'ترميم قلعة عجلون الأثرية في الأردن', source: 'دائرة الآثار الأردنية' },
      { title: 'سوريا تستعيد قطعاً أثرية مهربة من متاحف دولية', source: 'المديرية العامة للآثار' }
    ]
  },
  {
    id: 'cities',
    name: 'المدن والمحافظات',
    nameAr: 'المدن والمحافظات',
    icon: MapPin,
    description: 'أخبار المدن والمناطق المحلية',
    articles: [
      { title: 'الرياض تطلق مشروعاً ضخماً لتطوير النقل العام', source: 'أمانة الرياض' },
      { title: 'الإسكندرية تفتتح كورنيشاً جديداً على البحر المتوسط', source: 'محافظة الإسكندرية' },
      { title: 'عمان تحتفل بتسجيل مركزها التاريخي في اليونسكو', source: 'أمانة عمان' }
    ]
  }
];

export function CountriesColumns() {
  const [, setLocation] = useLocation();
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {countriesCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.countryId && article.countryId >= 1)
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