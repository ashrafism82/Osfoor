import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  RefreshCw, 
  Globe, 
  CheckCircle, 
  XCircle, 
  Calendar,
  AlertTriangle,
  Activity,
  Zap,
  Eye,
  ToggleLeft,
  ToggleRight
} from "lucide-react";

interface FeedConfig {
  id: string;
  name: string;
  url: string;
  categoryId: number;
  countryId?: number;
  isActive: boolean;
  language: 'ar' | 'en';
}

interface FeedStats {
  totalFeeds: number;
  activeFeeds: number;
  lastUpdate: number;
  feedDetails: Array<{
    id: string;
    name: string;
    isActive: boolean;
    lastUpdate?: Date;
  }>;
}

export default function FeedManagementPage() {
  const [selectedFeeds, setSelectedFeeds] = useState<string[]>([]);
  const queryClient = useQueryClient();

  const { data: feeds = [], isLoading: feedsLoading } = useQuery<FeedConfig[]>({
    queryKey: ['/api/feeds'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: stats, isLoading: statsLoading } = useQuery<FeedStats>({
    queryKey: ['/api/feeds/stats'],
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  const updateFeedsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/feeds/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to update feeds');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feeds'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feeds/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/news'] });
    },
  });

  const toggleFeedMutation = useMutation({
    mutationFn: async ({ feedId, isActive }: { feedId: string; isActive: boolean }) => {
      const response = await fetch(`/api/feeds/${feedId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to toggle feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feeds'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feeds/stats'] });
    },
  });

  const handleUpdateFeeds = () => {
    updateFeedsMutation.mutate();
  };

  const handleToggleFeed = (feedId: string, currentStatus: boolean) => {
    toggleFeedMutation.mutate({ feedId, isActive: !currentStatus });
  };

  const formatLastUpdate = (timestamp?: number) => {
    if (!timestamp) return 'لم يتم التحديث بعد';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'الآن';
    if (diffMinutes < 60) return `منذ ${diffMinutes} دقيقة`;
    if (diffMinutes < 1440) return `منذ ${Math.floor(diffMinutes / 60)} ساعة`;
    return `منذ ${Math.floor(diffMinutes / 1440)} يوم`;
  };

  if (feedsLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-[#EC4E20]" />
        <span className="mr-3 text-gray-600">جاري تحميل بيانات المصادر...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة مصادر الأخبار</h1>
          <p className="text-gray-600 mt-1">إدارة ومراقبة مصادر RSS الإخبارية</p>
        </div>
        <button
          onClick={handleUpdateFeeds}
          disabled={updateFeedsMutation.isPending}
          className="flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`h-5 w-5 ml-2 ${updateFeedsMutation.isPending ? 'animate-spin' : ''}`} />
          {updateFeedsMutation.isPending ? 'جاري التحديث...' : 'تحديث المصادر'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">إجمالي المصادر</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalFeeds || 0}</p>
            </div>
            <Globe className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">المصادر النشطة</p>
              <p className="text-2xl font-bold text-green-600">{stats?.activeFeeds || 0}</p>
            </div>
            <Activity className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">آخر تحديث</p>
              <p className="text-sm font-bold text-gray-900">{formatLastUpdate(stats?.lastUpdate)}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">حالة النظام</p>
              <p className="text-sm font-bold text-green-600">يعمل بشكل طبيعي</p>
            </div>
            <Zap className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Feed Sources Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">مصادر الأخبار</h2>
          <p className="text-sm text-gray-600 mt-1">إدارة حالة وإعدادات مصادر RSS</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المصدر
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اللغة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الفئة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آخر تحديث
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {feeds.map((feed: FeedConfig) => {
                const feedDetail = stats?.feedDetails.find((d: any) => d.id === feed.id);
                return (
                  <tr key={feed.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Globe className="h-5 w-5 text-gray-400 ml-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{feed.name}</div>
                          <div className="text-sm text-gray-500">{feed.url}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {feed.language === 'ar' ? 'عربي' : 'English'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      فئة {feed.categoryId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        feed.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {feed.isActive ? (
                          <>
                            <CheckCircle className="h-3 w-3 ml-1" />
                            نشط
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 ml-1" />
                            معطل
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {feedDetail?.lastUpdate ? formatLastUpdate(new Date(feedDetail.lastUpdate).getTime()) : 'غير محدد'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleToggleFeed(feed.id, feed.isActive)}
                          disabled={toggleFeedMutation.isPending}
                          className="text-[#EC4E20] hover:text-[#FF9505] disabled:opacity-50"
                        >
                          {feed.isActive ? (
                            <ToggleRight className="h-5 w-5" />
                          ) : (
                            <ToggleLeft className="h-5 w-5" />
                          )}
                        </button>
                        <a
                          href={feed.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <Eye className="h-5 w-5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status */}
      {updateFeedsMutation.isPending && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <RefreshCw className="h-5 w-5 animate-spin text-blue-500 ml-3" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">جاري تحديث المصادر</h3>
              <p className="text-sm text-blue-600">يتم الآن جلب آخر الأخبار من جميع المصادر النشطة...</p>
            </div>
          </div>
        </div>
      )}

      {updateFeedsMutation.isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 ml-3" />
            <div>
              <h3 className="text-sm font-medium text-green-800">تم تحديث المصادر بنجاح</h3>
              <p className="text-sm text-green-600">تم جلب آخر الأخبار من جميع المصادر المتاحة</p>
            </div>
          </div>
        </div>
      )}

      {updateFeedsMutation.isError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 ml-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">خطأ في تحديث المصادر</h3>
              <p className="text-sm text-red-600">حدث خطأ أثناء محاولة تحديث المصادر. يرجى المحاولة مرة أخرى.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}