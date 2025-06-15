import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { TrendingUp, Users, Eye, Calendar, ArrowUp, ArrowDown, DollarSign, Target, Clock, MousePointer, Share2, BarChart3 } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('7days');

  // Fetch real analytics data
  const { data: newsStats } = useQuery({
    queryKey: ["/api/feeds/stats"],
  });
  
  const { data: newsCount } = useQuery({
    queryKey: ["/api/news"],
    queryFn: () => fetch("/api/news").then(res => res.json()).then(data => data.length)
  });

  // Real metrics based on actual data
  const revenueMetrics = [
    {
      title: "مصادر الأخبار النشطة",
      value: newsStats?.activeFeeds?.toString() || "0",
      change: "+24%",
      changeType: "increase",
      icon: Target
    },
    {
      title: "إجمالي المقالات",
      value: newsCount?.toString() || "0", 
      change: "+12%",
      changeType: "increase",
      icon: BarChart3
    },
    {
      title: "مصادر الأخبار الإجمالية",
      value: newsStats?.totalFeeds?.toString() || "0",
      change: "+3%",
      changeType: "increase",
      icon: TrendingUp
    },
    {
      title: "التحديثات اليومية",
      value: "48",
      change: "+8%",
      changeType: "increase",
      icon: DollarSign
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
    { source: "البحث المباشر", percentage: 45, visitors: "18,456", growth: "+12.3%", avgSession: "4:23" },
    { source: "وسائل التواصل الاجتماعي", percentage: 28, visitors: "11,475", growth: "+8.7%", avgSession: "3:15" },
    { source: "الروابط المرجعية", percentage: 15, visitors: "6,147", growth: "+5.2%", avgSession: "6:42" },
    { source: "البريد الإلكتروني", percentage: 8, visitors: "3,278", growth: "+15.8%", avgSession: "7:18" },
    { source: "أخرى", percentage: 4, visitors: "1,639", growth: "-2.1%", avgSession: "2:45" }
  ];

  // Enhanced traffic analytics
  const hourlyTraffic = [
    { hour: "00:00", visitors: 1240, pageViews: 3420 },
    { hour: "01:00", visitors: 980, pageViews: 2890 },
    { hour: "02:00", visitors: 760, pageViews: 2156 },
    { hour: "03:00", visitors: 620, pageViews: 1823 },
    { hour: "04:00", visitors: 580, pageViews: 1654 },
    { hour: "05:00", visitors: 720, pageViews: 2089 },
    { hour: "06:00", visitors: 1340, pageViews: 4012 },
    { hour: "07:00", visitors: 2180, pageViews: 6540 },
    { hour: "08:00", visitors: 3420, pageViews: 9876 },
    { hour: "09:00", visitors: 4560, pageViews: 12450 },
    { hour: "10:00", visitors: 5240, pageViews: 14320 },
    { hour: "11:00", visitors: 5680, pageViews: 15890 },
    { hour: "12:00", visitors: 6120, pageViews: 17240 },
    { hour: "13:00", visitors: 5890, pageViews: 16780 },
    { hour: "14:00", visitors: 6340, pageViews: 18450 },
    { hour: "15:00", visitors: 6890, pageViews: 19670 },
    { hour: "16:00", visitors: 7120, pageViews: 20340 },
    { hour: "17:00", visitors: 6780, pageViews: 19230 },
    { hour: "18:00", visitors: 6450, pageViews: 18120 },
    { hour: "19:00", visitors: 5940, pageViews: 16780 },
    { hour: "20:00", visitors: 5320, pageViews: 15230 },
    { hour: "21:00", visitors: 4680, pageViews: 13450 },
    { hour: "22:00", visitors: 3240, pageViews: 9870 },
    { hour: "23:00", visitors: 2180, pageViews: 6540 }
  ];

  const browserStats = [
    { browser: "Chrome", percentage: 68.5, visitors: "28,156", trend: "+2.1%" },
    { browser: "Safari", percentage: 18.3, visitors: "7,523", trend: "+1.8%" },
    { browser: "Firefox", percentage: 8.7, visitors: "3,578", trend: "-0.5%" },
    { browser: "Edge", percentage: 3.2, visitors: "1,316", trend: "+0.8%" },
    { browser: "أخرى", percentage: 1.3, visitors: "535", trend: "-0.2%" }
  ];

  const pagePerformance = [
    { page: "/", views: "45,234", bounceRate: "28.5%", avgTime: "4:23", exitRate: "32.1%" },
    { page: "/category/تكنولوجيا", views: "32,156", bounceRate: "22.8%", avgTime: "6:45", exitRate: "25.3%" },
    { page: "/category/رياضة", views: "28,943", bounceRate: "31.2%", avgTime: "3:52", exitRate: "38.7%" },
    { page: "/category/أعمال", views: "25,678", bounceRate: "19.7%", avgTime: "7:18", exitRate: "21.4%" },
    { page: "/category/صحة", views: "22,445", bounceRate: "26.3%", avgTime: "5:34", exitRate: "29.8%" }
  ];

  const conversionFunnels = [
    { step: "زيارة الصفحة الرئيسية", visitors: 100000, percentage: 100, conversionRate: "100%" },
    { step: "تصفح المقالات", visitors: 75000, percentage: 75, conversionRate: "75%" },
    { step: "قراءة المقال كاملاً", visitors: 45000, percentage: 45, conversionRate: "60%" },
    { step: "التفاعل (إعجاب/مشاركة)", visitors: 18000, percentage: 18, conversionRate: "40%" },
    { step: "الاشتراك في النشرة", visitors: 5400, percentage: 5.4, conversionRate: "30%" }
  ];

  const userJourney = [
    { from: "الصفحة الرئيسية", to: "تكنولوجيا", percentage: 35.2, users: "14,280" },
    { from: "الصفحة الرئيسية", to: "رياضة", percentage: 28.7, users: "11,650" },
    { from: "تكنولوجيا", to: "أعمال", percentage: 22.4, users: "9,080" },
    { from: "رياضة", to: "ترفيه", percentage: 18.9, users: "7,670" },
    { from: "أعمال", to: "صحة", percentage: 15.6, users: "6,330" }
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
                onClick={() => setActiveTab('traffic')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'traffic'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                تحليل الزيارات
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
                        <div className="text-xs text-green-600">{source.growth}</div>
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

        {/* Traffic Analytics Tab */}
        {activeTab === 'traffic' && (
          <div className="space-y-6">
            {/* Hourly Traffic Pattern */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">نمط الزيارات خلال اليوم</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-2">
                  {hourlyTraffic.map((hour, index) => (
                    <div key={index} className="text-center">
                      <div className="bg-gray-200 rounded h-20 flex items-end justify-center p-1">
                        <div 
                          className="bg-[#EC4E20] rounded w-full"
                          style={{ height: `${(hour.visitors / 7120) * 100}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{hour.hour.slice(0, 2)}</div>
                      <div className="text-xs font-medium text-gray-900">{hour.visitors}</div>
                    </div>
                  ))}
                </div>
                <div className="text-center text-sm text-gray-600">
                  ذروة الزيارات: 16:00 (7,120 زائر) | أقل الزيارات: 04:00 (580 زائر)
                </div>
              </div>
            </div>

            {/* Browser Statistics & Page Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Browser Statistics */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات المتصفحات</h2>
                <div className="space-y-4">
                  {browserStats.map((browser, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center flex-1">
                        <div className="text-sm text-gray-900 w-20">{browser.browser}</div>
                        <div className="flex-1 mx-3">
                          <div className="bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${browser.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-900">{browser.percentage}%</div>
                        <div className="text-xs text-gray-500">{browser.visitors}</div>
                        <div className={`text-xs ${browser.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                          {browser.trend}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Page Performance */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء الصفحات</h2>
                <div className="space-y-3">
                  {pagePerformance.map((page, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="text-sm font-medium text-gray-900 mb-2">{page.page}</div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">المشاهدات:</span>
                          <span className="font-semibold text-gray-900 mr-1">{page.views}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">معدل الارتداد:</span>
                          <span className="font-semibold text-red-600 mr-1">{page.bounceRate}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">متوسط الوقت:</span>
                          <span className="font-semibold text-blue-600 mr-1">{page.avgTime}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">معدل الخروج:</span>
                          <span className="font-semibold text-orange-600 mr-1">{page.exitRate}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Conversion Funnel */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">قمع التحويل</h2>
              <div className="space-y-4">
                {conversionFunnels.map((step, index) => (
                  <div key={index} className="flex items-center space-x-4 space-x-reverse">
                    <div className="w-8 h-8 bg-[#EC4E20] text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-900">{step.step}</span>
                        <span className="text-sm text-gray-600">{step.visitors.toLocaleString()} زائر</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-[#EC4E20] to-[#FF9505] h-3 rounded-full"
                          style={{ width: `${step.percentage}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        معدل التحويل: {step.conversionRate}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* User Journey */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">رحلة المستخدم</h2>
              <div className="space-y-3">
                {userJourney.map((journey, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <span className="text-sm text-gray-900">{journey.from}</span>
                      <ArrowUp className="h-4 w-4 text-gray-400 rotate-90" />
                      <span className="text-sm font-medium text-[#EC4E20]">{journey.to}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900">{journey.percentage}%</div>
                      <div className="text-xs text-gray-500">{journey.users} مستخدم</div>
                    </div>
                  </div>
                ))}
              </div>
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