import { ArrowRight, Trophy, Target, Clock, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";



export function SportsPage() {
  const [showSignIn, setShowSignIn] = useState(false);

  // Move helper functions inside component scope
  const getNewsTitle = (sportId: string, newsIndex: number): string => {
    const newsTitles: Record<string, string[]> = {
      'football': [
        'ريال مدريد يتأهل لنهائي دوري أبطال أوروبا',
        'المنتخب البرازيلي يفوز على الأرجنتين في الكلاسيكو',
        'ميسي يسجل هاتريك في مباراة إنتر ميامي'
      ],
      'basketball': [
        'ليبرون جيمس يحقق رقماً قياسياً جديداً في NBA',
        'المنتخب الأمريكي يفوز بذهبية كرة السلة',
        'ستيفن كاري يقود غولدن ستيت للفوز'
      ],
      'tennis': [
        'نوفاك ديوكوفيتش يفوز ببطولة ويمبلدون',
        'سيرينا ويليامز تعلن اعتزالها التنس',
        'رافائيل نادال يحقق لقب روما المفتوحة'
      ],
      'olympics': [
        'مصر تحقق 3 ميداليات ذهبية في الألعاب الأولمبية',
        'أسرع رجل في العالم يحطم الرقم القياسي',
        'السباحة الأمريكية تحقق إنجازاً تاريخياً'
      ],
      'martial-arts': [
        'بطل العالم في الكاراتيه يحتفظ بلقبه',
        'منافسات شرسة في بطولة العالم للتايكوندو',
        'نجم الجودو المصري يحقق الميدالية الذهبية'
      ],
      'volleyball': [
        'البرازيل تفوز بكأس العالم للكرة الطائرة',
        'المنتخب الإيطالي يتأهل للنهائي',
        'بطولة الأندية العربية تنطلق الأسبوع المقبل'
      ],
      'car-racing': [
        'لويس هاميلتون يفوز بسباق موناكو',
        'فريق فيراري يحقق انتصاراً مزدوجاً',
        'سائق جديد ينضم لفريق ريد بُل'
      ],
      'swimming': [
        'رقم قياسي جديد في سباق 100 متر حرة',
        'المنتخب الأسترالي يهيمن على البطولة',
        'السباح المصري يتأهل للنهائي الأولمبي'
      ]
    };
    
    return newsTitles[sportId]?.[newsIndex - 1] || `خبر رياضي مهم في ${sportId}`;
  };

  const getNewsExcerpt = (sportId: string, newsIndex: number): string => {
    const newsExcerpts: Record<string, string[]> = {
      'football': [
        'في مباراة مثيرة شهدت أهدافاً رائعة وأداءً متميزاً من الفريق الملكي أمام جماهير غفيرة في ملعب سانتياغو برنابيو',
        'شهدت المباراة منافسة قوية بين نجوم المنتخبين في لقاء الكلاسيكو الذي جمع بين أقوى منتخبين في أمريكا الجنوبية',
        'النجم الأرجنتيني واصل تألقه مع فريقه الجديد وقدم أداءً استثنائياً أمام الجماهير الأمريكية المتحمسة'
      ],
      'basketball': [
        'النجم الأمريكي حقق إنجازاً تاريخياً جديداً ليؤكد مكانته كأحد أعظم لاعبي كرة السلة في التاريخ',
        'فريق النجوم الأمريكي قدم أداءً مميزاً في البطولة الدولية وأثبت تفوقه على جميع المنافسين',
        'قائد الفريق أظهر مهارات استثنائية في الرمي من المسافات البعيدة وقاد فريقه للفوز المستحق'
      ],
      'tennis': [
        'اللاعب الصربي أكد هيمنته على ملاعب العشب وأضاف لقباً جديداً لمجموعته الغنية من البطولات',
        'الأسطورة الأمريكية اختارت الاعتزال في قمة مجدها تاركة إرثاً عظيماً في عالم التنس النسائي',
        'ملك الملاعب الترابية واصل إنجازاته في العاصمة الإيطالية وأثبت أنه لا يزال في القمة'
      ],
      'olympics': [
        'الوفد المصري حقق نتائج مميزة في دورة الألعاب الأولمبية وأثبت جدارة الرياضة المصرية على المستوى العالمي',
        'العداء الجامايكي سجل رقماً قياسياً جديداً في سباق 100 متر وأثار حماس الجماهير في الملعب الأولمبي',
        'النجمة الأمريكية حققت إنجازاً تاريخياً في حوض السباحة وأضافت ميداليات جديدة لمجموعتها'
      ],
      'martial-arts': [
        'البطل الياباني أظهر تقنيات متقدمة وأداءً متميزاً في النزال النهائي أمام منافس قوي',
        'شهدت البطولة منافسة شرسة بين أفضل لاعبي العالم في هذه الرياضة القتالية العريقة',
        'اللاعب المصري قدم أداءً رائعاً وحقق حلم الوصول للمنصة الأولى في البطولة العالمية'
      ],
      'volleyball': [
        'المنتخب البرازيلي أكد تفوقه التقليدي في هذه الرياضة وحقق الفوز بأداء جماعي متميز',
        'الفريق الإيطالي تأهل بجدارة بعد مباراة مثيرة شهدت تبادلاً للأدوار وإثارة كبيرة',
        'ستشهد البطولة مشاركة قوية من الأندية العربية في منافسة مثيرة على اللقب القاري'
      ],
      'car-racing': [
        'السائق البريطاني قدم أداءً تكتيكياً ممتازاً في سباق شهد تحدياً كبيراً على حلبة موناكو الصعبة',
        'الفريق الإيطالي حقق نتيجة تاريخية بفوز سائقيه في المركزين الأول والثاني',
        'التعاقد الجديد يهدف لتعزيز قوة الفريق النمساوي في الموسم المقبل من البطولة'
      ],
      'swimming': [
        'السباح الأمريكي حطم الرقم القياسي العالمي وحقق زمناً استثنائياً في حوض السباحة الأولمبي',
        'الفريق الأسترالي واصل تقليده المتميز في رياضة السباحة وحقق نتائج ممتازة في البطولة',
        'النجم المصري أثبت جدارته وتأهل للمنافسة على الميداليات في السباق النهائي'
      ]
    };
    
    return newsExcerpts[sportId]?.[newsIndex - 1] || `تفاصيل مهمة حول آخر التطورات في عالم ${sportId}`;
  };

  const sportsCategories = [
    {
      id: 'football',
      title: 'كرة القدم',
      description: 'أخبار الدوريات العالمية والمحلية',
      icon: '⚽',
      count: 342,
      color: 'bg-green-500'
    },
    {
      id: 'basketball',
      title: 'كرة السلة',
      description: 'دوري NBA والبطولات العالمية',
      icon: '🏀',
      count: 128,
      color: 'bg-orange-500'
    },
    {
      id: 'tennis',
      title: 'التنس',
      description: 'بطولات جراند سلام والترتيب العالمي',
      icon: '🎾',
      count: 95,
      color: 'bg-yellow-500'
    },
    {
      id: 'olympics',
      title: 'الألعاب الأولمبية',
      description: 'أخبار الألعاب الأولمبية والرياضيين',
      icon: '🏅',
      count: 87,
      color: 'bg-purple-500'
    },
    {
      id: 'martial-arts',
      title: 'الفنون القتالية',
      description: 'الكاراتيه، التايكوندو، والجودو',
      icon: '🥋',
      count: 64,
      color: 'bg-red-500'
    },
    {
      id: 'volleyball',
      title: 'الكرة الطائرة',
      description: 'البطولات العالمية والمحلية',
      icon: '🏐',
      count: 53,
      color: 'bg-blue-500'
    },
    {
      id: 'car-racing',
      title: 'سباق السيارات',
      description: 'فورمولا 1 وسباقات التحمل',
      icon: '🏎️',
      count: 76,
      color: 'bg-gray-700'
    },
    {
      id: 'swimming',
      title: 'السباحة',
      description: 'البطولات العالمية والأرقام القياسية',
      icon: '🏊',
      count: 41,
      color: 'bg-cyan-500'
    }
  ];

  const featuredSportsNews = [
    {
      id: 1,
      title: 'ريال مدريد يفوز بكأس العالم للأندية للمرة الخامسة',
      excerpt: 'حقق ريال مدريد الإسباني لقب كأس العالم للأندية بعد فوزه في المباراة النهائية بثلاثة أهداف مقابل هدف واحد',
      category: 'كرة القدم',
      readTime: '3 دقائق',
      views: 15420,
      publishedAt: 'منذ ساعة'
    },
    {
      id: 2,
      title: 'نوفاك ديوكوفيتش يتأهل لنهائي بطولة أستراليا المفتوحة',
      excerpt: 'تأهل اللاعب الصربي نوفاك ديوكوفيتش لنهائي بطولة أستراليا المفتوحة للتنس بعد فوزه في نصف النهائي',
      category: 'تنس',
      readTime: '4 دقائق',
      views: 8750,
      publishedAt: 'منذ 3 ساعات'
    },
    {
      id: 3,
      title: 'لويس هاميلتون ينتقل إلى فريق فيراري في موسم 2025',
      excerpt: 'أعلن فريق فيراري الإيطالي رسمياً عن انضمام السائق البريطاني لويس هاميلتون للفريق في الموسم المقبل',
      category: 'سباق السيارات',
      readTime: '5 دقائق',
      views: 12300,
      publishedAt: 'منذ 6 ساعات'
    }
  ];

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setShowSignIn(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <span>الرئيسية</span>
          <ArrowRight className="h-4 w-4" />
          <span className="text-[#EC4E20]">رياضة</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">الأخبار الرياضية</h1>
          <p className="text-lg text-gray-600">
            تابع أحدث الأخبار الرياضية من جميع الألعاب والبطولات العالمية والمحلية
          </p>
        </div>

        {/* Sports Categories with News */}
        <div className="space-y-12">
          {sportsCategories.map((sport) => (
            <div key={sport.id} className="mb-12">
              {/* Category Header */}
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 ${sport.color} rounded-xl flex items-center justify-center text-white text-xl`}>
                  {sport.icon}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">{sport.title}</h2>
                  <p className="text-gray-600">{sport.description}</p>
                </div>
                <Badge variant="secondary" className="text-sm">
                  {sport.count} خبر
                </Badge>
              </div>

              {/* News Grid for this Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((newsIndex) => (
                  <Card key={`${sport.id}-${newsIndex}`} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                    <CardContent className="p-0">
                      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg flex items-center justify-center">
                        <div className="text-4xl">{sport.icon}</div>
                      </div>
                      <div className="p-4">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20] mb-2">
                          {sport.title}
                        </Badge>
                        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-[#EC4E20] transition-colors">
                          {getNewsTitle(sport.id, newsIndex)}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          {getNewsExcerpt(sport.id, newsIndex)}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>ESPN العربية</span>
                          <span>منذ {newsIndex + 1} ساعة</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Featured Sports News */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">أبرز الأخبار الرياضية</h2>
            <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium">
              عرض الكل
            </button>
          </div>
          
          <div className="space-y-6">
            {featuredSportsNews.map((news) => (
              <Card key={news.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-[#EC4E20] border-[#EC4E20]">
                          {news.category}
                        </Badge>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {news.readTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {news.views.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#EC4E20] transition-colors">
                        {news.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {news.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{news.publishedAt}</span>
                        <button className="text-[#EC4E20] hover:text-[#d63d17] font-medium text-sm">
                          اقرأ المزيد ←
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-32 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Trophy className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Sports Fact */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border border-green-100">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <Trophy className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">حقيقة رياضية</h3>
            <p className="text-xl text-gray-800 font-semibold mb-4 leading-relaxed">
              كرة القدم هي الرياضة الأكثر شعبية في العالم مع أكثر من 4 مليارات متابع حول العالم
            </p>
            <cite className="text-green-600 font-medium">الاتحاد الدولي لكرة القدم (فيفا)</cite>
          </div>
        </div>
      </main>
      
      <Footer />
      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} />
    </div>
  );
}

export default SportsPage;