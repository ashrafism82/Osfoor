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
      isActive: false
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