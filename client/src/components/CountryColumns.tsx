import { Building2, Users, Activity, Trophy, Cpu, Heart, GraduationCap, MapPin } from "lucide-react";

interface CountryCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  articles: Array<{
    title: string;
    source: string;
  }>;
}

const getCountryCategories = (countryId: string): CountryCategory[] => {
  const baseCategories = [
    {
      id: 'news',
      name: 'News',
      nameAr: 'الأخبار',
      icon: Building2,
      description: 'آخر الأخبار والمستجدات',
      articles: [
        { title: 'تطورات سياسية مهمة في المنطقة', source: 'وكالة الأنباء' },
        { title: 'قرارات حكومية جديدة تهم المواطنين', source: 'الجريدة الرسمية' },
        { title: 'أحداث محلية مؤثرة في المجتمع', source: 'إذاعة محلية' }
      ]
    },
    {
      id: 'economy',
      name: 'Economy',
      nameAr: 'الاقتصاد',
      icon: Building2,
      description: 'الأخبار الاقتصادية والتجارية',
      articles: [
        { title: 'نمو اقتصادي ملحوظ في القطاعات الرئيسية', source: 'وزارة الاقتصاد' },
        { title: 'استثمارات جديدة تعزز الاقتصاد الوطني', source: 'غرفة التجارة' },
        { title: 'مؤشرات إيجابية في الأسواق المالية', source: 'البنك المركزي' }
      ]
    },
    {
      id: 'society',
      name: 'Society',
      nameAr: 'المجتمع',
      icon: Users,
      description: 'الأخبار الاجتماعية والثقافية',
      articles: [
        { title: 'مبادرات مجتمعية تعزز التماسك الاجتماعي', source: 'وزارة الشؤون الاجتماعية' },
        { title: 'فعاليات ثقافية تحتفي بالتراث الوطني', source: 'وزارة الثقافة' },
        { title: 'برامج تطوعية تخدم فئات المجتمع', source: 'منظمات المجتمع المدني' }
      ]
    },
    {
      id: 'sports',
      name: 'Sports',
      nameAr: 'الرياضة',
      icon: Trophy,
      description: 'الأخبار الرياضية والبطولات',
      articles: [
        { title: 'إنجازات رياضية مميزة في البطولات الدولية', source: 'الاتحاد الرياضي' },
        { title: 'استعدادات للمشاركة في دورة الألعاب العربية', source: 'اللجنة الأولمبية' },
        { title: 'افتتاح مرافق رياضية حديثة للشباب', source: 'وزارة الشباب والرياضة' }
      ]
    },
    {
      id: 'technology',
      name: 'Technology',
      nameAr: 'التكنولوجيا',
      icon: Cpu,
      description: 'التطورات التقنية والرقمية',
      articles: [
        { title: 'مشاريع تقنية طموحة لتطوير البنية الرقمية', source: 'وزارة التقنية' },
        { title: 'شراكات استراتيجية مع عمالقة التكنولوجيا', source: 'هيئة التقنية الرقمية' },
        { title: 'ابتكارات محلية في مجال الذكاء الاصطناعي', source: 'مراكز الأبحاث' }
      ]
    },
    {
      id: 'health',
      name: 'Health',
      nameAr: 'الصحة',
      icon: Heart,
      description: 'أخبار الصحة والرعاية الطبية',
      articles: [
        { title: 'تطوير الخدمات الصحية وتحسين الرعاية', source: 'وزارة الصحة' },
        { title: 'إطلاق برامج الوقاية والتوعية الصحية', source: 'المستشفيات الحكومية' },
        { title: 'استقدام أحدث التقنيات الطبية', source: 'المراكز الطبية المتخصصة' }
      ]
    },
    {
      id: 'education',
      name: 'Education',
      nameAr: 'التعليم',
      icon: GraduationCap,
      description: 'أخبار التعليم والجامعات',
      articles: [
        { title: 'خطط تطوير شاملة للمناهج التعليمية', source: 'وزارة التعليم' },
        { title: 'افتتاح جامعات ومعاهد علمية متقدمة', source: 'وزارة التعليم العالي' },
        { title: 'برامج التبادل الأكاديمي مع الجامعات العالمية', source: 'الجامعات الوطنية' }
      ]
    },
    {
      id: 'tourism',
      name: 'Tourism',
      nameAr: 'السياحة',
      icon: MapPin,
      description: 'السياحة والآثار والمواقع التراثية',
      articles: [
        { title: 'مشاريع سياحية جديدة تجذب الزوار العرب والأجانب', source: 'هيئة السياحة' },
        { title: 'المحافظة على المواقع التراثية والأثرية', source: 'وزارة التراث' },
        { title: 'فعاليات سياحية موسمية تبرز الهوية الثقافية', source: 'مجلس السياحة' }
      ]
    }
  ];

  return baseCategories;
};

interface CountryColumnsProps {
  countryId: string;
}

export function CountryColumns({ countryId }: CountryColumnsProps) {
  const categories = getCountryCategories(countryId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h3 className="font-bold text-lg text-gray-900">{category.nameAr}</h3>
            </div>
            
            <p className="text-gray-600 text-sm mb-4 leading-relaxed">
              {category.description}
            </p>
            
            <div className="space-y-3">
              {category.articles.map((article, index) => (
                <div key={index} className="border-r-2 border-[#EC4E20] pr-3">
                  <h4 className="text-sm font-medium text-gray-800 mb-1 leading-snug">
                    {article.title}
                  </h4>
                  <p className="text-xs text-gray-500">{article.source}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}