import { 
  Trophy, 
  Target, 
  Award,
  Medal,
  Zap,
  Users,
  Car,
  Waves
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const sportsCategories = [
  {
    id: 'football',
    name: 'كرة القدم',
    icon: Trophy,
    articles: [
      { title: 'ريال مدريد يفوز بدوري أبطال أوروبا للمرة الخامسة عشرة', source: 'مارká' },
      { title: 'المنتخب البرازيلي يتأهل لنهائي كوبا أمريكا', source: 'ESPN' },
      { title: 'ميسي يحقق رقماً قياسياً جديداً في الدوري الأمريكي', source: 'MLS' }
    ]
  },
  {
    id: 'basketball',
    name: 'كرة السلة',
    icon: Target,
    articles: [
      { title: 'ليبرون جيمس يقود ليكرز للفوز بالمباراة النهائية', source: 'NBA' },
      { title: 'المنتخب الأمريكي يحقق الذهبية الأولمبية', source: 'أولمبيك' },
      { title: 'ستيفن كاري يحطم رقم الثلاثيات في مباراة واحدة', source: 'ESPN' }
    ]
  },
  {
    id: 'tennis',
    name: 'التنس',
    icon: Award,
    articles: [
      { title: 'نوفاك ديوكوفيتش يفوز ببطولة ويمبلدون', source: 'ATP' },
      { title: 'سيرينا ويليامز تعلن اعتزالها رسمياً', source: 'WTA' },
      { title: 'رافائيل نادال يحقق لقب روما المفتوحة', source: 'Roland Garros' }
    ]
  },
  {
    id: 'olympics',
    name: 'الألعاب الأولمبية',
    icon: Medal,
    articles: [
      { title: 'مصر تحقق 3 ميداليات ذهبية في دورة باريس', source: 'أولمبيك' },
      { title: 'أسرع رجل في العالم يحطم الرقم القياسي', source: 'IAAF' },
      { title: 'السباحة الأمريكية تهيمن على منافسات الحوض', source: 'World Aquatics' }
    ]
  },
  {
    id: 'martial-arts',
    name: 'الفنون القتالية',
    icon: Zap,
    articles: [
      { title: 'بطل العالم في الكاراتيه يحتفظ بلقبه', source: 'WKF' },
      { title: 'منافسات شرسة في بطولة العالم للتايكوندو', source: 'World Taekwondo' },
      { title: 'نجم الجودو المصري يحقق الميدالية الذهبية', source: 'IJF' }
    ]
  },
  {
    id: 'volleyball',
    name: 'الكرة الطائرة',
    icon: Users,
    articles: [
      { title: 'البرازيل تفوز بكأس العالم للكرة الطائرة', source: 'FIVB' },
      { title: 'المنتخب الإيطالي يتأهل للنهائي الأوروبي', source: 'CEV' },
      { title: 'بطولة الأندية العربية تنطلق الأسبوع المقبل', source: 'الاتحاد العربي' }
    ]
  },
  {
    id: 'car-racing',
    name: 'سباق السيارات',
    icon: Car,
    articles: [
      { title: 'لويس هاميلتون يفوز بسباق موناكو الكلاسيكي', source: 'Formula 1' },
      { title: 'فريق فيراري يحقق انتصاراً مزدوجاً في إيطاليا', source: 'Ferrari' },
      { title: 'سائق جديد ينضم لفريق ريد بُل الموسم المقبل', source: 'Red Bull Racing' }
    ]
  },
  {
    id: 'swimming',
    name: 'السباحة',
    icon: Waves,
    articles: [
      { title: 'رقم قياسي جديد في سباق 100 متر حرة', source: 'World Aquatics' },
      { title: 'المنتخب الأسترالي يهيمن على بطولة العالم', source: 'Swimming Australia' },
      { title: 'السباح المصري يتأهل للنهائي الأولمبي', source: 'الاتحاد المصري' }
    ]
  }
];

export function SportsColumns() {
  const { data: allNews = [] } = useQuery({
    queryKey: ['/api/news'],
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {sportsCategories.map((category) => {
        const IconComponent = category.icon;
        
        const latestNews = Array.isArray(allNews) ? allNews
          .filter((article: any) => article.categoryId === 2)
          .slice(0, 3) : [];
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {/* Category Header */}
            <div className="bg-white p-4">
              <div className="flex items-center gap-3">
                <IconComponent className="h-6 w-6 text-[#EC4E20]" />
                <h3 className="font-bold text-lg text-gray-900">{category.name}</h3>
              </div>
            </div>
            
            {/* Articles */}
            <div className="p-4">
              <div className="space-y-4">
                {latestNews.length > 0 ? (
                  latestNews.map((article: any) => (
                    <a 
                      key={article.id}
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block border-b border-gray-100 last:border-b-0 pb-3 last:pb-0"
                    >
                      <h4 className="text-sm font-semibold text-gray-900 leading-5 mb-2 hover:text-[#EC4E20] cursor-pointer transition-colors line-clamp-2">
                        {article.title}
                      </h4>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{article.source}</span>
                        <span className="text-xs text-gray-400">منذ ساعات</span>
                      </div>
                    </a>
                  ))
                ) : (
                  category.articles.map((article, index) => (
                    <article key={index} className="border-b border-gray-100 last:border-b-0 pb-3 last:pb-0">
                      <h4 className="text-sm font-semibold text-gray-900 leading-5 mb-2 hover:text-[#EC4E20] cursor-pointer transition-colors">
                        {article.title}
                      </h4>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{article.source}</span>
                        <span className="text-xs text-gray-400">منذ {index + 1} ساعة</span>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}