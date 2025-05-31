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
    deals: [
      {
        title: 'خصم 50% على الإلكترونيات في جميع المتاجر الكبرى',
        store: 'سوق.كوم',
        originalPrice: '1999 ريال',
        salePrice: '999 ريال',
        expires: 'ينتهي في 3 أيام',
        sponsored: true
      },
      {
        title: 'عروض رمضان - تخفيضات تصل إلى 70% على الأجهزة المنزلية',
        store: 'جرير',
        originalPrice: '3599 ريال',
        salePrice: '1080 ريال',
        expires: 'ينتهي في 5 أيام',
        sponsored: true
      }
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
      'twitter': '/category/تويتر'
    };
    
    return categoryUrlMap[categoryId] || '/';
  };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {newsCategories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <div key={category.id} className={`${category.id === 'sponsored' ? 'bg-transparent' : 'bg-white'} rounded-lg shadow-sm ${category.id === 'sponsored' ? 'p-0' : 'p-6'} hover:shadow-md transition-shadow`}>
            {category.id !== 'sponsored' && (
              <div className="flex items-center mb-4">
                <IconComponent className="h-6 w-6 text-[#EC4E20] ml-3" />
                <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
              </div>
            )}
            
            {category.id === 'sponsored' ? (
              // Full-size sponsored ad
              <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-lg h-full min-h-[300px] text-white overflow-hidden shadow-lg">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                <div className="relative z-10 p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <Megaphone className="h-5 w-5 text-white ml-2" />
                        <h2 className="text-lg font-semibold text-white">برعاية</h2>
                      </div>
                      <span className="px-2 py-1 bg-yellow-400 text-yellow-900 text-xs font-medium rounded-full">
                        مدفوع
                      </span>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                      <span className="text-sm font-medium">إعلان ترويجي حصري</span>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-3">عروض لا تُفوت!</h3>
                    <p className="text-sm mb-4 opacity-90 leading-relaxed">
                      اكتشف أحدث المنتجات والخدمات بأسعار مذهلة. عروض محدودة الوقت تنتظرك الآن.
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="bg-white bg-opacity-20 rounded-lg p-3 backdrop-blur-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">خصم يصل إلى</span>
                        <span className="text-2xl font-bold">70%</span>
                      </div>
                    </div>
                    
                    <button className="w-full bg-white text-purple-600 py-3 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors animate-pulse">
                      اشتري الآن - وفر أكثر!
                    </button>
                  </div>
                </div>
                
                <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
                <div className="absolute -left-4 -top-4 w-12 h-12 bg-white bg-opacity-10 rounded-full animate-ping"></div>
                <div className="absolute top-1/2 -right-2 w-6 h-6 bg-yellow-400 bg-opacity-50 rounded-full animate-pulse"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Regular articles */}
              {category.articles?.map((article, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-xs text-gray-500">{article.source}</p>
                </div>
              ))}
              
              {/* YouTube videos */}
              {category.videos?.map((video, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <img src={video.thumbnail} alt={video.title} className="w-full h-20 object-cover rounded mb-2" />
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{video.title}</h3>
                  <p className="text-xs text-gray-500">{video.channel} • {video.views}</p>
                </div>
              ))}
              
              {/* Twitter posts */}
              {category.tweets?.map((tweet, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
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
              
              {/* Sponsored Ad */}
              {category.id === 'sponsored' && (
                <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white overflow-hidden">
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <div className="relative z-10">
                    <div className="flex items-center mb-2">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                      <span className="text-xs font-medium">إعلان ترويجي</span>
                    </div>
                    <h3 className="text-sm font-bold mb-2">عروض حصرية لفترة محدودة!</h3>
                    <p className="text-xs mb-3 opacity-90">اكتشف أحدث المنتجات بأسعار لا تُقاوم</p>
                    <button className="bg-white text-blue-600 px-3 py-1 rounded text-xs font-medium hover:bg-gray-100 transition-colors">
                      اشتري الآن
                    </button>
                  </div>
                  <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
                  <div className="absolute -left-2 -top-2 w-8 h-8 bg-white bg-opacity-10 rounded-full animate-ping"></div>
                </div>
              )}
              
              {/* Regular Deals (for non-sponsored categories) */}
              {category.deals && category.id !== 'sponsored' && category.deals.map((deal, index) => (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{deal.title}</h3>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">{deal.store}</span>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className="line-through text-gray-400">{deal.originalPrice}</span>
                      <span className="text-green-600 font-medium">{deal.salePrice}</span>
                    </div>
                  </div>
                  <p className="text-xs text-red-500 mt-1">{deal.expires}</p>
                </div>
              ))}
              </div>
            )}
            
            {category.id !== 'sponsored' && (
              <a 
                href={getCategoryUrl(category.id)} 
                className="mt-4 text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium inline-block"
              >
                عرض المزيد ←
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
