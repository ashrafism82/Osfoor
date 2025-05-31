import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { MonitorSpeaker, Plus, Edit, Trash2, Save, Image, ExternalLink } from "lucide-react";
import { useState } from "react";

interface AdBanner {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  targetUrl: string;
  position: string;
  isActive: boolean;
  createdAt: string;
}

interface SponsoredNews {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  sponsor: string;
  category: string;
  readTime: string;
  views: string;
  publishedAt: string;
  isActive: boolean;
}

export default function AdsManagementPage() {
  const [activeTab, setActiveTab] = useState<'banners' | 'sponsored'>('banners');
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [showAddSponsored, setShowAddSponsored] = useState(false);

  const [adBanners, setAdBanners] = useState<AdBanner[]>([
    // Homepage banners
    {
      id: 1,
      title: "إعلان شركة التكنولوجيا",
      description: "حلول تقنية متطورة لجميع احتياجاتك",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://techcompany.com",
      position: "الصفحة الرئيسية - أعلى",
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 2,
      title: "إعلان البنك الأهلي",
      description: "خدمات مصرفية مميزة وحصرية",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://nationalbank.com",
      position: "الصفحة الرئيسية - وسط",
      isActive: true,
      createdAt: "14/01/2025"
    },
    {
      id: 3,
      title: "إعلان شركة السيارات",
      description: "أحدث موديلات السيارات الفاخرة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://luxurycars.com",
      position: "الصفحة الرئيسية - أسفل",
      isActive: false,
      createdAt: "13/01/2025"
    },
    // Category page banners
    {
      id: 4,
      title: "إعلان شركة الاتصالات",
      description: "أفضل باقات الإنترنت والاتصالات",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://telecom.com",
      position: "صفحة التكنولوجيا",
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 5,
      title: "إعلان نادي كرة القدم",
      description: "انضم إلى أكاديمية كرة القدم",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://sportsclub.com",
      position: "صفحة الرياضة",
      isActive: true,
      createdAt: "14/01/2025"
    },
    {
      id: 6,
      title: "إعلان شركة الاستثمار",
      description: "فرص استثمارية مربحة ومضمونة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://investment.com",
      position: "صفحة الأعمال",
      isActive: true,
      createdAt: "13/01/2025"
    },
    {
      id: 7,
      title: "إعلان مستشفى خاص",
      description: "أفضل الخدمات الطبية المتخصصة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://hospital.com",
      position: "صفحة الصحة",
      isActive: true,
      createdAt: "12/01/2025"
    },
    {
      id: 8,
      title: "إعلان معهد الفنون",
      description: "دورات فنية وثقافية متميزة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://artsinstitute.com",
      position: "صفحة الثقافة",
      isActive: true,
      createdAt: "11/01/2025"
    },
    // Country-specific banners
    {
      id: 9,
      title: "إعلان السياحة السعودية",
      description: "اكتشف جمال المملكة العربية السعودية",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://visitsaudi.com",
      position: "صفحة السعودية",
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 10,
      title: "إعلان إكسبو دبي",
      description: "تجربة مميزة في قلب دبي",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://expo2020dubai.com",
      position: "صفحة الإمارات",
      isActive: true,
      createdAt: "14/01/2025"
    },
    {
      id: 11,
      title: "إعلان الأهرامات مصر",
      description: "زيارة تاريخية لعجائب الدنيا",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://egypt.travel",
      position: "صفحة مصر",
      isActive: true,
      createdAt: "13/01/2025"
    },
    {
      id: 12,
      title: "إعلان البترا الأردن",
      description: "اكتشف المدينة الوردية الساحرة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://visitjordan.com",
      position: "صفحة الأردن",
      isActive: true,
      createdAt: "12/01/2025"
    },
    {
      id: 13,
      title: "إعلان جبال لبنان",
      description: "منتجعات لبنان الجبلية الخلابة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://lebanon.travel",
      position: "صفحة لبنان",
      isActive: true,
      createdAt: "11/01/2025"
    },
    {
      id: 14,
      title: "إعلان صحراء المغرب",
      description: "مغامرة صحراوية لا تُنسى",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://visitmorocco.com",
      position: "صفحة المغرب",
      isActive: true,
      createdAt: "10/01/2025"
    },
    {
      id: 15,
      title: "إعلان تونس الخضراء",
      description: "تاريخ وجمال في قلب المتوسط",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://tunisia.travel",
      position: "صفحة تونس",
      isActive: true,
      createdAt: "09/01/2025"
    },
    {
      id: 16,
      title: "إعلان أبراج الكويت",
      description: "رمز الكويت العصري والتاريخي",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://kuwait.travel",
      position: "صفحة الكويت",
      isActive: true,
      createdAt: "08/01/2025"
    },
    {
      id: 17,
      title: "إعلان قطر 2030",
      description: "مستقبل مشرق ورؤية طموحة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://qatar.travel",
      position: "صفحة قطر",
      isActive: true,
      createdAt: "07/01/2025"
    },
    {
      id: 18,
      title: "إعلان البحرين التاريخية",
      description: "لؤلؤة الخليج وتاريخها العريق",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://bahrain.travel",
      position: "صفحة البحرين",
      isActive: true,
      createdAt: "06/01/2025"
    },
    {
      id: 19,
      title: "إعلان عُمان الطبيعة",
      description: "جمال طبيعي خلاب في سلطنة عُمان",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://oman.travel",
      position: "صفحة عُمان",
      isActive: true,
      createdAt: "05/01/2025"
    },
    {
      id: 20,
      title: "إعلان العراق التاريخي",
      description: "مهد الحضارات وتاريخ عريق",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://iraq.travel",
      position: "صفحة العراق",
      isActive: true,
      createdAt: "04/01/2025"
    },
    {
      id: 21,
      title: "إعلان سوريا الحضارة",
      description: "تراث عريق وحضارة عظيمة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://syria.travel",
      position: "صفحة سوريا",
      isActive: true,
      createdAt: "03/01/2025"
    },
    {
      id: 22,
      title: "إعلان اليمن السعيد",
      description: "تاريخ عريق وطبيعة خلابة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://yemen.travel",
      position: "صفحة اليمن",
      isActive: true,
      createdAt: "02/01/2025"
    },
    {
      id: 23,
      title: "إعلان فلسطين التاريخية",
      description: "أرض الأنبياء والتاريخ العريق",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://palestine.travel",
      position: "صفحة فلسطين",
      isActive: true,
      createdAt: "01/01/2025"
    },
    {
      id: 24,
      title: "إعلان ليبيا الجميلة",
      description: "طبيعة صحراوية وساحلية مذهلة",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://libya.travel",
      position: "صفحة ليبيا",
      isActive: true,
      createdAt: "31/12/2024"
    },
    {
      id: 25,
      title: "إعلان الجزائر الكبيرة",
      description: "أكبر دولة أفريقية بتنوع طبيعي مدهش",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://algeria.travel",
      position: "صفحة الجزائر",
      isActive: true,
      createdAt: "30/12/2024"
    },
    {
      id: 26,
      title: "إعلان السودان الكبير",
      description: "ملتقى النيلين وتراث أفريقي عريق",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://sudan.travel",
      position: "صفحة السودان",
      isActive: true,
      createdAt: "29/12/2024"
    },
    {
      id: 27,
      title: "إعلان الصومال الشرقي",
      description: "قرن أفريقيا وتراث بحري عريق",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://somalia.travel",
      position: "صفحة الصومال",
      isActive: true,
      createdAt: "28/12/2024"
    },
    {
      id: 28,
      title: "إعلان جيبوتي الإستراتيجية",
      description: "بوابة أفريقيا إلى الشرق الأوسط",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://djibouti.travel",
      position: "صفحة جيبوتي",
      isActive: true,
      createdAt: "27/12/2024"
    },
    {
      id: 29,
      title: "إعلان جزر القمر الساحرة",
      description: "لؤلؤة المحيط الهندي وجزر الياسمين",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://comoros.travel",
      position: "صفحة جزر القمر",
      isActive: true,
      createdAt: "26/12/2024"
    },
    {
      id: 30,
      title: "إعلان موريتانيا الصحراوية",
      description: "بوابة المغرب العربي إلى أفريقيا",
      imageUrl: "/api/placeholder/400/200",
      targetUrl: "https://mauritania.travel",
      position: "صفحة موريتانيا",
      isActive: true,
      createdAt: "25/12/2024"
    }
  ]);

  const [sponsoredNews, setSponsoredNews] = useState<SponsoredNews[]>([
    {
      id: 1,
      title: "تطبيق ذكي يحدث ثورة في عالم الصحة الرقمية",
      description: "تطبيق جديد يستخدم الذكاء الاصطناعي لتقديم استشارات طبية شخصية",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "تك هيلث",
      category: "تكنولوجيا",
      readTime: "3 دقائق",
      views: "12.5K",
      publishedAt: "15/01/2025",
      isActive: true
    },
    {
      id: 2,
      title: "استثمارات جديدة في مشاريع الطاقة المتجددة بقيمة 2 مليار ريال",
      description: "إطلاق مشاريع ضخمة للطاقة الشمسية وطاقة الرياح في المملكة",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "مجموعة الطاقة الخضراء",
      category: "أعمال",
      readTime: "4 دقائق",
      views: "8.7K",
      publishedAt: "15/01/2025",
      isActive: true
    },
    {
      id: 3,
      title: "منصة تعليمية جديدة تقدم دورات مجانية لأكثر من مليون طالب",
      description: "إطلاق منصة تعليمية تفاعلية مع شهادات معتمدة ومحتوى عالي الجودة",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "أكاديمية المستقبل",
      category: "تعليم",
      readTime: "5 دقائق",
      views: "15.2K",
      publishedAt: "14/01/2025",
      isActive: true
    },
    {
      id: 4,
      title: "تطبيق توصيل طعام يحقق نمواً استثنائياً بنسبة 200% خلال العام",
      description: "منصة توصيل الطعام تعلن عن توسعها في 15 مدينة عربية جديدة",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "فودي إكسبرس",
      category: "أعمال",
      readTime: "3 دقائق",
      views: "9.8K",
      publishedAt: "14/01/2025",
      isActive: true
    },
    {
      id: 5,
      title: "مركز طبي متخصص يفتتح أحدث وحدة للعلاج بالذكاء الاصطناعي",
      description: "تقنيات متطورة في التشخيص والعلاج تخدم آلاف المرضى سنوياً",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "مستشفى الحياة الجديدة",
      category: "صحة",
      readTime: "4 دقائق",
      views: "11.3K",
      publishedAt: "13/01/2025",
      isActive: true
    },
    {
      id: 6,
      title: "شركة عقارية تطلق مشروعاً سكنياً صديقاً للبيئة في الرياض",
      description: "مجمع سكني متطور يعتمد على الطاقة المتجددة والتقنيات الذكية",
      imageUrl: "/api/placeholder/300/200",
      sponsor: "العمران الأخضر",
      category: "عقارات",
      readTime: "6 دقائق",
      views: "7.4K",
      publishedAt: "13/01/2025",
      isActive: true
    }
  ]);

  const handleToggleStatus = (type: 'banner' | 'sponsored', id: number) => {
    if (type === 'banner') {
      setAdBanners(prev => prev.map(banner => 
        banner.id === id ? { ...banner, isActive: !banner.isActive } : banner
      ));
    } else {
      setSponsoredNews(prev => prev.map(news => 
        news.id === id ? { ...news, isActive: !news.isActive } : news
      ));
    }
  };

  const handleDelete = (type: 'banner' | 'sponsored', id: number) => {
    if (confirm('هل تريد حذف هذا العنصر؟')) {
      if (type === 'banner') {
        setAdBanners(prev => prev.filter(banner => banner.id !== id));
      } else {
        setSponsoredNews(prev => prev.filter(news => news.id !== id));
      }
    }
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <MonitorSpeaker className="h-8 w-8 text-[#EC4E20] ml-3" />
            <h1 className="text-2xl font-bold text-gray-900">إدارة الإعلانات</h1>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab('banners')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'banners'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                إعلانات البانر
              </button>
              <button
                onClick={() => setActiveTab('sponsored')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'sponsored'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                الأخبار المدفوعة
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'banners' && (
              <div className="space-y-6">
                {/* Add Banner Button */}
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-900">إعلانات البانر</h2>
                  <button
                    onClick={() => setShowAddBanner(true)}
                    className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة إعلان جديد
                  </button>
                </div>

                {/* Banners Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {adBanners.map((banner) => (
                    <div key={banner.id} className="bg-gray-50 rounded-lg p-4 space-y-4">
                      <div className="relative">
                        <img
                          src={banner.imageUrl}
                          alt={banner.title}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <div className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium ${
                          banner.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {banner.isActive ? 'نشط' : 'معطل'}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{banner.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{banner.description}</p>
                        <div className="flex items-center text-xs text-gray-500 mb-2">
                          <ExternalLink className="h-3 w-3 ml-1" />
                          {banner.targetUrl}
                        </div>
                        <p className="text-xs text-gray-500">الموقع: {banner.position}</p>
                        <p className="text-xs text-gray-500">تاريخ الإنشاء: {banner.createdAt}</p>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleToggleStatus('banner', banner.id)}
                            className={`px-3 py-1 rounded text-xs font-medium ${
                              banner.isActive 
                                ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                : 'bg-green-100 text-green-800 hover:bg-green-200'
                            }`}
                          >
                            {banner.isActive ? 'تعطيل' : 'تفعيل'}
                          </button>
                          <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete('banner', banner.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'sponsored' && (
              <div className="space-y-6">
                {/* Add Sponsored News Button */}
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-900">الأخبار المدفوعة</h2>
                  <button
                    onClick={() => setShowAddSponsored(true)}
                    className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة خبر مدفوع جديد
                  </button>
                </div>

                {/* Sponsored News Grid */}
                <div className="space-y-4">
                  {sponsoredNews.map((news) => (
                    <div key={news.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex gap-4">
                        <div className="relative">
                          <img
                            src={news.imageUrl}
                            alt={news.title}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <div className={`absolute -top-1 -right-1 px-2 py-1 rounded text-xs font-medium ${
                            news.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {news.isActive ? 'نشط' : 'معطل'}
                          </div>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900 flex-1">{news.title}</h3>
                            <div className="flex space-x-2 mr-4">
                              <button
                                onClick={() => handleToggleStatus('sponsored', news.id)}
                                className={`px-3 py-1 rounded text-xs font-medium ${
                                  news.isActive 
                                    ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                                }`}
                              >
                                {news.isActive ? 'تعطيل' : 'تفعيل'}
                              </button>
                              <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                                <Edit className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete('sponsored', news.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{news.description}</p>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="bg-[#EC4E20] text-white px-2 py-1 rounded text-xs">مدفوع</span>
                            <span>الراعي: {news.sponsor}</span>
                            <span>الفئة: {news.category}</span>
                            <span>وقت القراءة: {news.readTime}</span>
                            <span>المشاهدات: {news.views}</span>
                            <span>تاريخ النشر: {news.publishedAt}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}