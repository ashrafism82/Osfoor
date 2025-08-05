import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { AdminProtectedRoute } from '@/components/admin/AdminProtectedRoute';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { Users, Newspaper, Eye, TrendingUp, Calendar, AlertCircle } from "lucide-react";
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
    queryFn: () => fetch("/api/news").then(res => res.json()).then(data => data.length)
  });

  // Button handlers
  const handleAddNewArticle = () => {
    setLocation('/admin/news');
  };

  const handleManageUsers = () => {
    setLocation('/admin/users');
  };

  const handleViewAnalytics = () => {
    setLocation('/admin/analytics');
  };
  const stats = [
    {
      title: "إجمالي المستخدمين",
      value: "1,247",
      change: "+12%",
      changeType: "increase",
      icon: Users
    },
    {
      title: "المقالات المنشورة",
      value: newsCount?.toString() || "Loading...",
      change: "+8%",
      changeType: "increase",
      icon: Newspaper
    },
    {
      title: "مصادر الأخبار النشطة",
      value: newsStats?.activeFeeds?.toString() || "Loading...",
      change: "+24%",
      changeType: "increase",
      icon: Eye
    },
    {
      title: "إجمالي مصادر الأخبار",
      value: newsStats?.totalFeeds?.toString() || "Loading...",
      change: "100%",
      changeType: "increase",
      icon: TrendingUp
    }
  ];

  const recentActivity = [
    {
      action: "مستخدم جديد انضم للموقع",
      user: "أحمد محمد",
      time: "منذ 5 دقائق",
      type: "user"
    },
    {
      action: "تم نشر مقال جديد",
      user: "سارة أحمد",
      time: "منذ 15 دقيقة",
      type: "article"
    },
    {
      action: "تم تحديث إعدادات الموقع",
      user: "محمد علي",
      time: "منذ 30 دقيقة",
      type: "settings"
    },
    {
      action: "تم حذف مقال مخالف",
      user: "فاطمة سالم",
      time: "منذ ساعة",
      type: "moderation"
    }
  ];

  const pendingTasks = [
    {
      title: "مراجعة المقالات المعلقة",
      count: 23,
      priority: "high"
    },
    {
      title: "الرد على استفسارات المستخدمين",
      count: 12,
      priority: "medium"
    },
    {
      title: "تحديث فئات الأخبار",
      count: 5,
      priority: "low"
    }
  ];

  return (
    <AdminProtectedRoute>
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <AdminHeader />
        <div className="flex">
          <AdminSidebar />
          <div className="flex-1 p-6">
            <div className="space-y-6">
            {/* Page Title */}
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">نظرة عامة</h1>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 ml-1" />
                {new Date().toLocaleDateString('ar-AE')}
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
                    {stat.change} من الشهر الماضي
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
              {recentActivity.map((activity, index) => (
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={handleAddNewArticle}
              className="bg-[#EC4E20] text-white p-4 rounded-lg hover:bg-[#FF9505] transition-colors text-center"
            >
              <Newspaper className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">إضافة مقال جديد</span>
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
              <TrendingUp className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">عرض التحليلات</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</AdminProtectedRoute>
  );
}