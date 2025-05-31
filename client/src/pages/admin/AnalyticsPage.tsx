import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { TrendingUp, Users, Eye, Calendar, ArrowUp, ArrowDown, DollarSign, Target, Clock, MousePointer, Share2, BarChart3 } from "lucide-react";
import { useState } from "react";

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('7days');

  // Revenue and Business Metrics
  const revenueMetrics = [
    {
      title: "إجمالي الإيرادات",
      value: "125,450 ريال",
      change: "+18.5%",
      changeType: "increase",
      icon: DollarSign
    },
    {
      title: "إيرادات الإعلانات",
      value: "89,200 ريال",
      change: "+22.1%",
      changeType: "increase",
      icon: Target
    },
    {
      title: "المحتوى المدفوع",
      value: "36,250 ريال",
      change: "+12.8%",
      changeType: "increase",
      icon: BarChart3
    },
    {
      title: "متوسط الإيراد لكل زائر",
      value: "5.12 ريال",
      change: "+3.4%",
      changeType: "increase",
      icon: TrendingUp
    }
  ];

  // Enhanced engagement metrics
  const engagementMetrics = [
    {
      title: "متوسط وقت القراءة",
      value: "6:43",
      change: "+15.2%",
      changeType: "increase",
      icon: Clock
    },
    {
      title: "معدل المشاركة",
      value: "8.7%",
      change: "+4.1%",
      changeType: "increase",
      icon: Share2
    },
    {
      title: "معدل النقر",
      value: "12.3%",
      change: "+7.8%",
      changeType: "increase",
      icon: MousePointer
    },
    {
      title: "معدل العودة",
      value: "67.4%",
      change: "+2.9%",
      changeType: "increase",
      icon: Users
    }
  ];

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

  // Enhanced content performance data
  const topArticles = [
    {
      title: "تطورات الذكاء الاصطناعي في المنطقة",
      views: "45,234",
      category: "تكنولوجيا",
      engagement: "92%",
      readTime: "8:45",
      shares: "1,234",
      revenue: "2,850 ريال",
      comments: "89"
    },
    {
      title: "نتائج البطولة العربية لكرة القدم",
      views: "38,192",
      category: "رياضة",
      engagement: "87%",
      readTime: "5:30",
      shares: "2,156",
      revenue: "1,920 ريال",
      comments: "156"
    },
    {
      title: "الاستثمارات الجديدة في الطاقة المتجددة",
      views: "32,156",
      category: "أعمال",
      engagement: "84%",
      readTime: "12:15",
      shares: "892",
      revenue: "4,200 ريال",
      comments: "67"
    },
    {
      title: "اكتشافات طبية حديثة في علاج الأمراض",
      views: "28,943",
      category: "صحة",
      engagement: "89%",
      readTime: "9:20",
      shares: "756",
      revenue: "1,650 ريال",
      comments: "43"
    },
    {
      title: "معرض الفنون المعاصرة في الخليج",
      views: "25,678",
      category: "ثقافة",
      engagement: "76%",
      readTime: "6:10",
      shares: "445",
      revenue: "980 ريال",
      comments: "29"
    }
  ];

  // Category performance comparison
  const categoryPerformance = [
    { name: "تكنولوجيا", articles: 145, views: "892,456", engagement: "88%", revenue: "45,200 ريال" },
    { name: "رياضة", articles: 132, views: "756,234", engagement: "82%", revenue: "38,900 ريال" },
    { name: "أعمال", articles: 98, views: "634,123", engagement: "91%", revenue: "67,300 ريال" },
    { name: "صحة", articles: 87, views: "567,890", engagement: "86%", revenue: "29,800 ريال" },
    { name: "ثقافة", articles: 76, views: "432,567", engagement: "79%", revenue: "18,500 ريال" }
  ];

  // Sponsor performance metrics
  const sponsorMetrics = [
    { name: "تك هيلث", campaigns: 8, impressions: "2.3M", clicks: "45,600", ctr: "1.98%", revenue: "18,900 ريال" },
    { name: "مجموعة الطاقة الخضراء", campaigns: 5, impressions: "1.8M", clicks: "32,400", ctr: "1.80%", revenue: "24,500 ريال" },
    { name: "أكاديمية المستقبل", campaigns: 6, impressions: "1.5M", clicks: "28,900", ctr: "1.93%", revenue: "15,200 ريال" },
    { name: "فودي إكسبرس", campaigns: 4, impressions: "980K", clicks: "18,700", ctr: "1.91%", revenue: "12,800 ريال" }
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
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="7days">آخر 7 أيام</option>
              <option value="30days">آخر 30 يوم</option>
              <option value="90days">آخر 90 يوم</option>
              <option value="year">العام الحالي</option>
            </select>
          </div>
        </div>

        {/* Analytics Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                نظرة عامة
              </button>
              <button
                onClick={() => setActiveTab('revenue')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'revenue'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                الإيرادات
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'content'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                أداء المحتوى
              </button>
              <button
                onClick={() => setActiveTab('engagement')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'engagement'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                التفاعل
              </button>
              <button
                onClick={() => setActiveTab('sponsors')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'sponsors'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                الرعاة
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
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
        )}

        {/* Revenue Tab */}
        {activeTab === 'revenue' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {revenueMetrics.map((metric, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                      <div className="flex items-center mt-1">
                        <ArrowUp className="h-3 w-3 text-green-500 ml-1" />
                        <span className="text-sm text-green-600">{metric.change}</span>
                      </div>
                    </div>
                    <div className="bg-[#EC4E20] bg-opacity-10 p-3 rounded-lg">
                      <metric.icon className="h-6 w-6 text-[#EC4E20]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sponsor Performance */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء الرعاة</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-right py-3 px-4 font-medium text-gray-900">الراعي</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">الحملات</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">المشاهدات</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">النقرات</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">معدل النقر</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">الإيرادات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sponsorMetrics.map((sponsor, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-900">{sponsor.name}</td>
                        <td className="py-3 px-4 text-gray-600">{sponsor.campaigns}</td>
                        <td className="py-3 px-4 text-gray-600">{sponsor.impressions}</td>
                        <td className="py-3 px-4 text-gray-600">{sponsor.clicks}</td>
                        <td className="py-3 px-4 text-gray-600">{sponsor.ctr}</td>
                        <td className="py-3 px-4 font-semibold text-green-600">{sponsor.revenue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Content Performance Tab */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            {/* Enhanced Top Articles */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء المحتوى المفصل</h2>
              <div className="space-y-4">
                {topArticles.map((article, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-sm font-medium text-gray-900 flex-1">{article.title}</h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded ml-2">#{index + 1}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">المشاهدات:</span>
                        <span className="font-semibold text-gray-900 mr-1">{article.views}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">وقت القراءة:</span>
                        <span className="font-semibold text-gray-900 mr-1">{article.readTime}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">المشاركات:</span>
                        <span className="font-semibold text-gray-900 mr-1">{article.shares}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">الإيرادات:</span>
                        <span className="font-semibold text-green-600 mr-1">{article.revenue}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Performance */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء الفئات</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-right py-3 px-4 font-medium text-gray-900">الفئة</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">المقالات</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">المشاهدات</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">التفاعل</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">الإيرادات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryPerformance.map((category, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-900 font-medium">{category.name}</td>
                        <td className="py-3 px-4 text-gray-600">{category.articles}</td>
                        <td className="py-3 px-4 text-gray-600">{category.views}</td>
                        <td className="py-3 px-4 text-gray-600">{category.engagement}</td>
                        <td className="py-3 px-4 font-semibold text-green-600">{category.revenue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Engagement Tab */}
        {activeTab === 'engagement' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {engagementMetrics.map((metric, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                      <div className="flex items-center mt-1">
                        <ArrowUp className="h-3 w-3 text-green-500 ml-1" />
                        <span className="text-sm text-green-600">{metric.change}</span>
                      </div>
                    </div>
                    <div className="bg-[#EC4E20] bg-opacity-10 p-3 rounded-lg">
                      <metric.icon className="h-6 w-6 text-[#EC4E20]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sponsors Tab */}
        {activeTab === 'sponsors' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">تفاصيل أداء الرعاة</h2>
              <div className="space-y-6">
                {sponsorMetrics.map((sponsor, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{sponsor.name}</h3>
                      <span className="bg-[#EC4E20] text-white px-3 py-1 rounded-full text-sm">
                        {sponsor.campaigns} حملات نشطة
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{sponsor.impressions}</div>
                        <div className="text-sm text-gray-500">مشاهدات</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{sponsor.clicks}</div>
                        <div className="text-sm text-gray-500">نقرات</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{sponsor.ctr}</div>
                        <div className="text-sm text-gray-500">معدل النقر</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{sponsor.revenue}</div>
                        <div className="text-sm text-gray-500">الإيرادات</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}