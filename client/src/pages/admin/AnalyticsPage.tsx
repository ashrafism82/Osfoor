import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { TrendingUp, Users, Eye, Calendar, ArrowUp, ArrowDown } from "lucide-react";

export default function AnalyticsPage() {
  const metrics = [
    {
      title: "زوار اليوم",
      value: "24,583",
      change: "+12.5%",
      changeType: "increase",
      icon: Users
    },
    {
      title: "مشاهدات الصفحات",
      value: "156,429",
      change: "+8.2%",
      changeType: "increase",
      icon: Eye
    },
    {
      title: "معدل الارتداد",
      value: "32.4%",
      change: "-5.1%",
      changeType: "decrease",
      icon: TrendingUp
    },
    {
      title: "متوسط الجلسة",
      value: "4:32",
      change: "+2.3%",
      changeType: "increase",
      icon: Calendar
    }
  ];

  const topArticles = [
    {
      title: "تطورات الذكاء الاصطناعي في المنطقة",
      views: "45,234",
      category: "تكنولوجيا",
      engagement: "92%"
    },
    {
      title: "نتائج البطولة العربية لكرة القدم",
      views: "38,192",
      category: "رياضة",
      engagement: "87%"
    },
    {
      title: "الاستثمارات الجديدة في الطاقة المتجددة",
      views: "32,156",
      category: "أعمال",
      engagement: "84%"
    },
    {
      title: "اكتشافات طبية حديثة في علاج الأمراض",
      views: "28,943",
      category: "صحة",
      engagement: "89%"
    },
    {
      title: "معرض الفنون المعاصرة في الخليج",
      views: "25,678",
      category: "ثقافة",
      engagement: "76%"
    }
  ];

  const trafficSources = [
    { source: "البحث المباشر", percentage: 45, visitors: "18,456" },
    { source: "وسائل التواصل الاجتماعي", percentage: 28, visitors: "11,475" },
    { source: "الروابط المرجعية", percentage: 15, visitors: "6,147" },
    { source: "البريد الإلكتروني", percentage: 8, visitors: "3,278" },
    { source: "أخرى", percentage: 4, visitors: "1,639" }
  ];

  const deviceStats = [
    { device: "الهاتف المحمول", percentage: 68, color: "bg-blue-500" },
    { device: "سطح المكتب", percentage: 25, color: "bg-green-500" },
    { device: "الأجهزة اللوحية", percentage: 7, color: "bg-yellow-500" }
  ];

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">التحليلات والإحصائيات</h1>
          <div className="flex items-center space-x-2 space-x-reverse">
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>آخر 7 أيام</option>
              <option>آخر 30 يوم</option>
              <option>آخر 90 يوم</option>
              <option>العام الحالي</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                  <div className="flex items-center mt-1">
                    {metric.changeType === 'increase' ? (
                      <ArrowUp className="h-3 w-3 text-green-500 ml-1" />
                    ) : (
                      <ArrowDown className="h-3 w-3 text-red-500 ml-1" />
                    )}
                    <span className={`text-sm ${
                      metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {metric.change}
                    </span>
                  </div>
                </div>
                <div className="bg-[#EC4E20] bg-opacity-10 p-3 rounded-lg">
                  <metric.icon className="h-6 w-6 text-[#EC4E20]" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Articles */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">المقالات الأكثر قراءة</h2>
            <div className="space-y-4">
              {topArticles.map((article, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h3>
                    <div className="flex items-center space-x-3 space-x-reverse text-xs text-gray-500">
                      <span>{article.views} مشاهدة</span>
                      <span>•</span>
                      <span>{article.category}</span>
                      <span>•</span>
                      <span>تفاعل {article.engagement}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">#{index + 1}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Traffic Sources */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">مصادر الزيارات</h2>
            <div className="space-y-4">
              {trafficSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="text-sm text-gray-900 w-32">{source.source}</div>
                    <div className="flex-1 mx-3">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-[#EC4E20] h-2 rounded-full"
                          style={{ width: `${source.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{source.percentage}%</div>
                    <div className="text-xs text-gray-500">{source.visitors}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Device Statistics */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات الأجهزة</h2>
            <div className="space-y-4">
              {deviceStats.map((device, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full ml-2 ${device.color}`}></div>
                    <span className="text-sm text-gray-900">{device.device}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{device.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Geographic Data */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">التوزيع الجغرافي</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-900">السعودية</span>
                <span className="text-sm font-semibold">35%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-900">الإمارات</span>
                <span className="text-sm font-semibold">22%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-900">مصر</span>
                <span className="text-sm font-semibold">18%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-900">الكويت</span>
                <span className="text-sm font-semibold">12%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-900">أخرى</span>
                <span className="text-sm font-semibold">13%</span>
              </div>
            </div>
          </div>

          {/* Real-time Activity */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">النشاط المباشر</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">المستخدمون الحاليون</span>
                <span className="text-lg font-bold text-green-600">1,247</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">الصفحات النشطة</span>
                <span className="text-sm font-semibold">89</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">متوسط وقت الصفحة</span>
                <span className="text-sm font-semibold">2:45</span>
              </div>
              <div className="mt-4">
                <div className="text-xs text-gray-500 mb-2">أكثر الصفحات زيارة الآن:</div>
                <div className="space-y-1">
                  <div className="text-xs text-blue-600">/category/تكنولوجيا (156 زائر)</div>
                  <div className="text-xs text-blue-600">/category/رياضة (89 زائر)</div>
                  <div className="text-xs text-blue-600">/ (67 زائر)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}