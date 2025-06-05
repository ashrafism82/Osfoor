import { 
  AlertCircle, 
  Trophy, 
  Laptop, 
  Film, 
  Briefcase, 
  BookOpen, 
  FlaskConical, 
  HeartPulse, 
  Palette, 
  Megaphone 
} from "lucide-react";
import { SiYoutube } from "react-icons/si";
import { RiTwitterXFill } from "react-icons/ri";
import { trackEvent } from "@/lib/analytics";

const newsCategories = [
  {
    id: 'breaking',
    name: 'أخبار عاجلة',
    icon: AlertCircle,
    articles: [
      { title: 'قمة عربية تناقش التحديات الاقتصادية في المنطقة', source: 'الجزيرة' },
      { title: 'اتفاقية جديدة للتعاون التجاري بين دول الخليج', source: 'العربية' },
      { title: 'تطورات جديدة في محادثات السلام بالشرق الأوسط', source: 'رويترز' }
    ]
  },
  {
    id: 'sports',
    name: 'رياضة',
    icon: Trophy,
    articles: [
      { title: 'الأهلي يفوز في مباراة حاسمة ويتأهل للنهائي', source: 'كورة' },
      { title: 'لاعب عربي جديد ينضم إلى صفوف برشلونة', source: 'جول' },
      { title: 'استعدادات مكثفة لبطولة كأس العرب القادمة', source: 'بي إن سبورت' }
    ]
  },
  {
    id: 'technology',
    name: 'تكنولوجيا',
    icon: Laptop,
    articles: [
      { title: 'إطلاق هاتف ذكي جديد بتقنيات متطورة في الأسواق العربية', source: 'تك عربي' },
      { title: 'شركات التكنولوجيا العربية تجذب استثمارات بمليارات الدولارات', source: 'وادي السيليكون' },
      { title: 'تطبيق جديد يساعد في تعلم اللغة العربية باستخدام الذكاء الاصطناعي', source: 'آي تي نيوز' }
    ]
  },
  {
    id: 'entertainment',
    name: 'ترفيه',
    icon: Film,
    articles: [
      { title: 'فيلم عربي يفوز بجائزة مهرجان كان السينمائي', source: 'روتانا' },
      { title: 'مسلسل رمضاني جديد يحقق نسب مشاهدة قياسية', source: 'ام بي سي' },
      { title: 'نجم الغناء العربي يطلق ألبوماً جديداً الشهر المقبل', source: 'نغم' }
    ]
  },
  {
    id: 'business',
    name: 'أعمال',
    icon: Briefcase,
    articles: [
      { title: 'البورصات العربية تسجل ارتفاعاً ملحوظاً هذا الأسبوع', source: 'CNBC عربية' },
      { title: 'شركة نفط سعودية تعلن عن استثمارات جديدة في الطاقة المتجددة', source: 'الاقتصادية' },
      { title: 'افتتاح منطقة تجارية حرة جديدة في الإمارات', source: 'فوربس الشرق الأوسط' }
    ]
  },
  {
    id: 'religion',
    name: 'دين',
    icon: BookOpen,
    articles: [
      { title: 'برامج توعوية خاصة في شهر رمضان المبارك', source: 'الأزهر الشريف' },
      { title: 'افتتاح مركز إسلامي جديد للدراسات والبحوث', source: 'دار الإفتاء' },
      { title: 'مؤتمر دولي حول التسامح الديني في العالم العربي', source: 'رابطة العالم الإسلامي' }
    ]
  },
  {
    id: 'science',
    name: 'علوم',
    icon: FlaskConical,
    articles: [
      { title: 'علماء عرب يطورون تقنية جديدة للطاقة المستدامة', source: 'مجلة العلوم العربية' },
      { title: 'اكتشاف علمي مهم في مجال الطب الجزيئي', source: 'أكاديمية البحث العلمي' },
      { title: 'مرصد فلكي جديد يفتتح في الصحراء العربية', source: 'وكالة الفضاء العربية' }
    ]
  },
  {
    id: 'health',
    name: 'صحة',
    icon: HeartPulse,
    articles: [
      { title: 'حملة توعية صحية في العالم العربي', source: 'منظمة الصحة العربية' },
      { title: 'افتتاح مستشفى متخصص للأبحاث الطبية', source: 'وزارة الصحة' },
      { title: 'دراسة جديدة حول النظام الغذائي الصحي', source: 'مجلة الطب العربي' }
    ]
  },
  {
    id: 'culture',
    name: 'ثقافة',
    icon: Palette,
    articles: [
      { title: 'معرض الكتاب العربي يستقطب آلاف الزوار', source: 'المجلة الثقافية' },
      { title: 'إطلاق مبادرة لدعم المواهب الأدبية الشابة', source: 'اتحاد الكتاب العرب' },
      { title: 'افتتاح متحف جديد للفن العربي المعاصر', source: 'الثقافة العربية' }
    ]
  },
  {
    id: 'youtube',
    name: 'يوتيوب',
    icon: SiYoutube,
    videos: [
      { 
        title: 'رحلة استكشافية في صحراء الربع الخالي', 
        channel: 'عيش المغامرة', 
        views: '2.1M مشاهدة',
        thumbnail: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=300&h=150&fit=crop'
      },
      { 
        title: 'وصفات رمضانية تقليدية من كل الدول العربية', 
        channel: 'مطبخ الشرق', 
        views: '1.8M مشاهدة',
        thumbnail: 'https://images.unsplash.com/photo-1576867757603-05b134ebc379?w=300&h=150&fit=crop'
      }
    ]
  },
  {
    id: 'twitter',
    name: 'تويتر',
    icon: RiTwitterXFill,
    tweets: [
      {
        author: '@ArabCreators',
        name: 'مبدعون عرب',
        text: 'نحو مستقبل مشرق بسواعد شبابنا العربي 🌟 #العرب_يبدعون',
        engagement: '50K تفاعل',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop'
      },
      {
        author: '@GreenArabia',
        name: 'البيئة العربية',
        text: 'معاً نحو بيئة أنظف 🌱 كل عمل صغير يصنع فرقاً كبيراً #البيئة_العربية',
        engagement: '45K تفاعل',
        avatar: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=50&h=50&fit=crop'
      }
    ]
  },
  {
    id: 'sponsored',
    name: 'برعاية',
    icon: Megaphone,
    articles: [
      { title: 'شراكة استراتيجية جديدة بين شركات التكنولوجيا العربية', source: 'تك عربي' },
      { title: 'إطلاق منصة إلكترونية جديدة لخدمة المستهلكين العرب', source: 'الاقتصادية' },
      { title: 'استثمارات ضخمة في قطاع التجارة الإلكترونية بالمنطقة', source: 'فوربس الشرق الأوسط' }
    ]
  }
];

export function CategoryColumns() {
  const getCategoryUrl = (categoryId: string): string => {
    const categoryUrlMap: Record<string, string> = {
      'breaking': '/',
      'sports': '/category/رياضة',
      'technology': '/category/تكنولوجيا',
      'entertainment': '/category/ترفيه',
      'business': '/category/أعمال',
      'religion': '/category/دين',
      'science': '/category/علوم',
      'health': '/category/صحة',
      'culture': '/category/ثقافة',
      'youtube': '/category/يوتيوب',
      'twitter': '/category/تويتر',
      'sponsored': '/sponsored'
    };
    
    return categoryUrlMap[categoryId] || '/';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {newsCategories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
              </div>
              {category.id === 'sponsored' && (
                <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-medium">
                  مدفوع
                </span>
              )}
            </div>
            
            <div className="space-y-3">
              {/* Regular articles */}
              {category.articles?.map((article, index) => (
                <div 
                  key={index} 
                  className="border-b border-gray-100 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                  onClick={() => {
                    trackEvent('article_click', 'homepage', `${category.id}_article_${index}`);
                    // Navigate to article details - would be implemented with real URLs
                  }}
                >
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-xs text-gray-500">{article.source}</p>
                </div>
              ))}
              
              {/* YouTube videos */}
              {category.videos?.map((video, index) => (
                <div 
                  key={index} 
                  className="border-b border-gray-100 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                  onClick={() => {
                    trackEvent('video_click', 'homepage', `${category.id}_video_${index}`);
                    // Navigate to video or YouTube channel
                  }}
                >
                  <img src={video.thumbnail} alt={video.title} className="w-full h-20 object-cover rounded mb-2" />
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{video.title}</h3>
                  <p className="text-xs text-gray-500">{video.channel} • {video.views}</p>
                </div>
              ))}
              
              {/* Twitter posts */}
              {category.tweets?.map((tweet, index) => (
                <div 
                  key={index} 
                  className="border-b border-gray-100 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                  onClick={() => {
                    trackEvent('tweet_click', 'homepage', `${category.id}_tweet_${index}`);
                    // Navigate to original tweet or Twitter profile
                  }}
                >
                  <div className="flex items-start mb-2">
                    <img src={tweet.avatar} alt={tweet.name} className="w-8 h-8 rounded-full" />
                    <div className="mr-2">
                      <h4 className="text-sm font-medium text-gray-900">{tweet.author}</h4>
                      <p className="text-xs text-gray-600">{tweet.text}</p>
                      <p className="text-xs text-gray-500 mt-1">{tweet.engagement}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <a 
              href={getCategoryUrl(category.id)} 
              onClick={() => trackEvent('category_view_more', 'homepage', category.id)}
              className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium inline-block"
            >
              عرض المزيد ←
            </a>
          </div>
        );
      })}
    </div>
  );
}