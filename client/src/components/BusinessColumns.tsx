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

const businessCategories = [
  {
    id: 'markets',
    name: 'الأسواق المالية',
    nameAr: 'الأسواق المالية',
    icon: TrendingUp,
    description: 'أسعار الأسهم والبورصات ومؤشرات الأسواق المالية',
    articles: [
      { title: 'البورصة السعودية ترتفع بنسبة 3% مدفوعة بأسهم البتروكيماويات', source: 'العربية للأعمال' },
      { title: 'أسواق الخليج تسجل مكاسب قوية وسط تحسن أسعار النفط', source: 'بلومبرغ العربية' },
      { title: 'مؤشر EGX30 يحقق أفضل أداء أسبوعي منذ بداية العام', source: 'أموال الغد' }
    ]
  },
  {
    id: 'companies',
    name: 'الشركات',
    nameAr: 'الشركات', 
    icon: Building2,
    description: 'أخبار الشركات الكبرى وتطوراتها في المنطقة',
    articles: [
      { title: 'أرامكو السعودية تعلن عن أرباح قياسية في الربع الثالث', source: 'رويترز' },
      { title: 'شركة الإمارات للاتصالات تستحوذ على حصة في شركة تقنية', source: 'الاتحاد الاقتصادي' },
      { title: 'البنك الأهلي المصري يطلق خدمات مصرفية رقمية جديدة', source: 'المال' }
    ]
  },
  {
    id: 'economy',
    name: 'الاقتصاد',
    nameAr: 'الاقتصاد',
    icon: DollarSign,
    description: 'التطورات الاقتصادية والنمو وسياسات المالية العامة',
    articles: [
      { title: 'صندوق النقد الدولي يرفع توقعاته لنمو الاقتصاد السعودي', source: 'الشرق الأوسط' },
      { title: 'الاقتصاد الإماراتي ينمو بنسبة 6.2% في النصف الأول من العام', source: 'وام' },
      { title: 'مصر توقع اتفاقية تجارية جديدة مع دول الاتحاد الأوروبي', source: 'الأهرام الاقتصادي' }
    ]
  },
  {
    id: 'real-estate',
    name: 'العقارات',
    nameAr: 'العقارات',
    icon: Home,
    description: 'سوق العقارات والمشاريع السكنية والاستثمارية',
    articles: [
      { title: 'أسعار العقارات في دبي ترتفع 15% خلال العام الماضي', source: 'عقارات الإمارات' },
      { title: 'إطلاق مشروع نيوم السكني بأحدث التقنيات المستدامة', source: 'نيوم نيوز' },
      { title: 'الصندوق العقاري السعودي يوفر خيارات تمويل جديدة', source: 'عقار فوري' }
    ]
  },
  {
    id: 'energy',
    name: 'الطاقة',
    nameAr: 'الطاقة',
    icon: Zap,
    description: 'قطاع النفط والغاز والطاقة المتجددة',
    articles: [
      { title: 'أسعار النفط تتجاوز 85 دولار للبرميل وسط توقعات قوية', source: 'أويل برايس عربي' },
      { title: 'السعودية تدشن أكبر مشروع للطاقة الشمسية في المنطقة', source: 'طاقة نيوز' },
      { title: 'قطر للطاقة توقع اتفاقية لتصدير الغاز الطبيعي المسال', source: 'الطاقة اليوم' }
    ]
  },
  {
    id: 'finance',
    name: 'التمويل',
    nameAr: 'التمويل',
    icon: CreditCard,
    description: 'الخدمات المصرفية والتمويل والتقنيات المالية',
    articles: [
      { title: 'البنك المركزي السعودي يطلق نظام المدفوعات الفورية', source: 'ساما' },
      { title: 'شركات التقنيات المالية في الإمارات تحصد استثمارات ضخمة', source: 'فين تك عربي' },
      { title: 'البنك الأهلي التجاري يطلق خدمة التمويل الرقمي للشركات', source: 'البنوك السعودية' }
    ]
  },
  {
    id: 'entrepreneurship',
    name: 'ريادة الأعمال',
    nameAr: 'ريادة الأعمال',
    icon: Users,
    description: 'الشركات الناشئة وحاضنات الأعمال والابتكار',
    articles: [
      { title: 'صندوق رؤية السعودي يستثمر في 15 شركة ناشئة جديدة', source: 'ريادة أعمال' },
      { title: 'حاضنة دبي للمستقبل تخرج دفعة جديدة من الشركات التقنية', source: 'ستارت أب الإمارات' },
      { title: 'برنامج بادر لحاضنات التقنية يدعم 200 شركة ناشئة', source: 'بادر' }
    ]
  },
  {
    id: 'trading',
    name: 'التداول',
    nameAr: 'التداول',
    icon: BarChart3,
    description: 'تداول الأسهم والسلع والعملات الرقمية',
    articles: [
      { title: 'حجم التداول في السوق السعودي يتجاوز 100 مليار ريال', source: 'تداول' },
      { title: 'البيتكوين تسجل مستويات قياسية جديدة فوق 95 ألف دولار', source: 'كريبتو عربي' },
      { title: 'أسعار الذهب ترتفع مع تراجع الدولار الأمريكي', source: 'كومودتيز' }
    ]
  }
];

export function BusinessColumns() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {businessCategories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-4">
              <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            
            <div className="space-y-3">
              {category.articles.map((article, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-xs text-gray-500">{article.source}</p>
                </div>
              ))}
            </div>
            
            <button className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium">
              عرض المزيد ←
            </button>
          </div>
        );
      })}
    </div>
  );
}