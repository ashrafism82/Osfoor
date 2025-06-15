import { 
  Film, 
  Tv, 
  Music, 
  Star, 
  Drama, 
  Palette, 
  PartyPopper, 
  PlayCircle 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const entertainmentCategories = [
  {
    id: 'cinema',
    name: 'السينما',
    nameAr: 'السينما',
    icon: Film,
    description: 'أحدث الأفلام العربية والعالمية والمراجعات السينمائية',
    articles: [
      { title: 'فيلم عربي يحصد جوائز مهرجان كان السينمائي الدولي', source: 'سينما عربية' },
      { title: 'أحمد حلمي يستعد لفيلم كوميدي جديد في رمضان المقبل', source: 'فن وثقافة' },
      { title: 'صالات السينما السعودية تشهد إقبالاً قياسياً هذا العام', source: 'ترفيه الشرق الأوسط' }
    ]
  },
  {
    id: 'tv-shows',
    name: 'المسلسلات',
    nameAr: 'المسلسلات', 
    icon: Tv,
    description: 'المسلسلات العربية والعالمية والدراما التلفزيونية',
    articles: [
      { title: 'مسلسل رمضاني جديد يحقق أعلى نسب مشاهدة في التاريخ', source: 'دراما عربية' },
      { title: 'نتفلكس تستثمر في إنتاج مسلسلات عربية أصلية', source: 'ستريمنج عربي' },
      { title: 'ياسر جلال يكشف عن تفاصيل مسلسله الجديد', source: 'نجوم الدراما' }
    ]
  },
  {
    id: 'music',
    name: 'الموسيقى',
    nameAr: 'الموسيقى',
    icon: Music,
    description: 'الأغاني والألبومات الجديدة والحفلات الموسيقية',
    articles: [
      { title: 'محمد حماقي يطلق أغنية جديدة بالتعاون مع مطربة عالمية', source: 'موسيقى عربية' },
      { title: 'حفل عمرو دياب في دبي يحطم الأرقام القياسية', source: 'حفلات موسيقية' },
      { title: 'مهرجان الموسيقى العربية يعود بقوة هذا الصيف', source: 'مهرجانات فنية' }
    ]
  },
  {
    id: 'celebrities',
    name: 'المشاهير',
    nameAr: 'المشاهير',
    icon: Star,
    description: 'أخبار النجوم والمشاهير في الوطن العربي',
    articles: [
      { title: 'نانسي عجرم تحتفل بعيد ميلادها الخمسين وسط أصدقائها', source: 'نجوم لبنان' },
      { title: 'تامر حسني يكشف عن مشاريعه الفنية الجديدة', source: 'مشاهير مصر' },
      { title: 'هيفاء وهبي تطلق مبادرة خيرية لدعم الأطفال المحتاجين', source: 'أخبار النجوم' }
    ]
  },
  {
    id: 'theater',
    name: 'المسرح',
    nameAr: 'المسرح',
    icon: Drama,
    description: 'العروض المسرحية والمواهب المسرحية العربية',
    articles: [
      { title: 'مسرحية جديدة تجمع نجوم الكوميديا العربية', source: 'مسرح عربي' },
      { title: 'مهرجان المسرح الدولي يعرض أفضل الأعمال العربية', source: 'مهرجان مسرحي' },
      { title: 'دار الأوبرا تستضيف عرضاً مسرحياً تراثياً مميزاً', source: 'فنون شعبية' }
    ]
  },
  {
    id: 'art',
    name: 'الفنون',
    nameAr: 'الفنون',
    icon: Palette,
    description: 'الفنون التشكيلية والمعارض والإبداعات الفنية',
    articles: [
      { title: 'معرض دولي للفن العربي المعاصر في متحف اللوفر', source: 'فنون تشكيلية' },
      { title: 'فنان سعودي يحصد جائزة عالمية للرسم', source: 'إبداع عربي' },
      { title: 'بينالي الشارقة يعرض أعمال فنانين من 50 دولة', source: 'معارض فنية' }
    ]
  },
  {
    id: 'festivals',
    name: 'المهرجانات',
    nameAr: 'المهرجانات',
    icon: PartyPopper,
    description: 'المهرجانات الثقافية والفنية في العالم العربي',
    articles: [
      { title: 'مهرجان دبي السينمائي يستقطب نجوماً عالميين', source: 'مهرجانات سينمائية' },
      { title: 'مهرجان جرش للثقافة والفنون يحتفل بالذكرى الأربعين', source: 'مهرجانات ثقافية' },
      { title: 'مهرجان الجونة السينمائي يعلن قائمة الأفلام المشاركة', source: 'سينما عربية' }
    ]
  },
  {
    id: 'vod',
    name: 'المشاهدة عند الطلب',
    nameAr: 'المشاهدة عند الطلب',
    icon: PlayCircle,
    description: 'منصات البث المباشر والمحتوى الرقمي',
    articles: [
      { title: 'شاهد VIP تطلق محتوى حصرياً باللغة العربية', source: 'منصات رقمية' },
      { title: 'أمازون برايم تستثمر في المحتوى العربي الأصلي', source: 'بث رقمي' },
      { title: 'منصة عربية جديدة تنافس نتفلكس في المنطقة', source: 'ستريمنج محلي' }
    ]
  }
];

export function EntertainmentColumns() {
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {entertainmentCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 6)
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