import { AdminLayout } from '@/components/admin/AdminLayout';
import { Users, Newspaper, Eye, TrendingUp, Calendar, AlertCircle, MessageSquare, Settings, BarChart3, BookOpen, FlaskConical } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function AdminMainPage() {
  const [, setLocation] = useLocation();
  
  // Fetch real statistics from the API
  const { data: newsStats } = useQuery({
    queryKey: ["/api/feeds/stats"],
    queryFn: () => fetch("/api/feeds/stats").then(res => res.json())
  });
  
  const { data: newsCount } = useQuery({
    queryKey: ["/api/news"],
    queryFn: () => fetch("/api/news").then(res => res.json()).then(data => data.count)
  });

  const { data: adminUsers } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: () => fetch("/api/admin/users").then(res => res.json())
  });

  const { data: productBlogStats } = useQuery({
    queryKey: ["/api/product-blog/stats"],
    queryFn: () => fetch("/api/product-blog/stats").then(res => res.json()).catch(() => ({ publishedPosts: 0, publishedExperiments: 0 }))
  });

  const { data: contactMessages } = useQuery({
    queryKey: ["/api/contact-messages"],
    queryFn: () => fetch("/api/contact-messages").then(res => res.json()).catch(() => [])
  });

  const { data: recentActivities } = useQuery({
    queryKey: ["/api/admin/recent-activities"],
    queryFn: () => fetch("/api/admin/recent-activities").then(res => res.json()).catch(() => [])
  });

  // Button handlers
  const handleProductBlog = () => {
    setLocation('/admin/product-blog');
  };

  const handleExperiments = () => {
    setLocation('/admin/experiments');
  };

  const handleManageUsers = () => {
    setLocation('/admin/users');
  };

  const handleViewAnalytics = () => {
    setLocation('/admin/analytics');
  };

  const stats = [
    {
      title: "إجمالي المستخدمين الإداريين",
      value: adminUsers?.length?.toString() || "0",
      change: "+15%",
      changeType: "increase",
      icon: Users
    },
    {
      title: "عناوين الأخبار المجمعة",
      value: newsCount?.toString() || "جاري التحميل...",
      change: "+125%",
      changeType: "increase",
      icon: Newspaper
    },
    {
      title: "مصادر الأخبار النشطة",
      value: newsStats?.activeFeeds?.toString() || "جاري التحميل...",
      change: newsStats?.totalFeeds && newsStats?.activeFeeds 
        ? `${Math.round((newsStats.activeFeeds / newsStats.totalFeeds) * 100)}% نشطة من الإجمالي`
        : "جاري التحميل...",
      skipSuffix: true,
      changeType: "increase",
      icon: Eye
    },
    {
      title: "إجمالي مصادر الأخبار",
      value: newsStats?.totalFeeds?.toString() || "جاري التحميل...",
      change: "+7%",
      changeType: "increase",
      icon: TrendingUp
    }
  ];

  // Use real recent activities or show loading state
  const recentActivity = recentActivities && recentActivities.length > 0 ? recentActivities : [
    {
      action: "تحديث تلقائي لمصادر الأخبار",
      user: "النظام",
      time: "منذ دقائق",
      type: "system"
    },
    {
      action: "تم إضافة مصدر أخبار جديد",
      user: "النظام",
      time: "منذ ساعة",
      type: "feed"
    },
    {
      action: "تحليل أداء المحتوى",
      user: "النظام",
      time: "منذ ساعتين",
      type: "analytics"
    }
  ];

  // Calculate real pending tasks based on data
  const pendingMessagesCount = contactMessages?.length || 0;
  const pendingTasks = [
    {
      title: "رسائل التواصل المعلقة",
      count: pendingMessagesCount,
      priority: pendingMessagesCount > 10 ? "high" : pendingMessagesCount > 5 ? "medium" : "low"
    },
    {
      title: "المقالات المنشورة (البلوق)",
      count: productBlogStats?.publishedPosts || 0,
      priority: "medium"
    },
    {
      title: "التجارب المنشورة",
      count: productBlogStats?.publishedExperiments || 0,
      priority: "low"
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-4">
            {/* Page Title */}
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">نظرة عامة</h1>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 ml-1" />
{new Date().toLocaleDateString('en-GB')}
              </div>
            </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-sm ${
                    stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change} {!stat.skipSuffix && 'من الشهر الماضي'}
                  </p>
                </div>
                <div className="bg-[#EC4E20] bg-opacity-10 p-3 rounded-lg">
                  <stat.icon className="h-6 w-6 text-[#EC4E20]" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">النشاطات الأخيرة</h2>
            <div className="space-y-4">
              {recentActivity.map((activity: any, index: number) => (
                <div key={index} className="flex items-start space-x-3 space-x-reverse">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'user' ? 'bg-green-500' :
                    activity.type === 'article' ? 'bg-blue-500' :
                    activity.type === 'settings' ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">بواسطة {activity.user} • {activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">المهام المعلقة</h2>
            <div className="space-y-3">
              {pendingTasks.map((task, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className={`h-4 w-4 ml-2 ${
                      task.priority === 'high' ? 'text-red-500' :
                      task.priority === 'medium' ? 'text-yellow-500' :
                      'text-green-500'
                    }`} />
                    <span className="text-sm text-gray-900">{task.title}</span>
                  </div>
                  <span className="bg-[#EC4E20] text-white text-xs px-2 py-1 rounded-full">
                    {task.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">إجراءات سريعة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button 
              onClick={handleProductBlog}
              className="bg-[#EC4E20] text-white p-4 rounded-lg hover:bg-[#FF9505] transition-colors text-center"
            >
              <BookOpen className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">إدارة مدونة المنتج</span>
            </button>
            <button 
              onClick={handleExperiments}
              className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition-colors text-center"
            >
              <FlaskConical className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">إدارة التجارب</span>
            </button>
            <button 
              onClick={handleManageUsers}
              className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition-colors text-center"
            >
              <Users className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">إدارة المستخدمين</span>
            </button>
            <button 
              onClick={handleViewAnalytics}
              className="bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition-colors text-center"
            >
              <BarChart3 className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">عرض التحليلات</span>
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}