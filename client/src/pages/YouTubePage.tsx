import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

import { useState } from "react";
import { Play, Users, Eye, ThumbsUp, Clock, ExternalLink, Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

export default function YouTubePage() {
  
  // Fetch trending videos from our YouTube API
  const { data: trendingVideos = [], isLoading: videosLoading } = useQuery({
    queryKey: ['/api/youtube/trending-videos'],
    queryFn: async () => {
      const response = await fetch('/api/youtube/trending-videos?limit=12');
      if (!response.ok) throw new Error('Failed to fetch trending videos');
      return response.json();
    },
    refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
  });

  // Fetch trending channels from our YouTube API
  const { data: trendingChannels = [], isLoading: channelsLoading } = useQuery({
    queryKey: ['/api/youtube/trending-channels'],
    queryFn: async () => {
      const response = await fetch('/api/youtube/trending-channels?limit=4');
      if (!response.ok) throw new Error('Failed to fetch trending channels');
      return response.json();
    },
    refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
  });

  if (videosLoading || channelsLoading) {
    return <LoadingSpinner />;
  }

  const formatViews = (views: string) => {
    const num = parseInt(views);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return views;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'منذ يوم واحد';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
    return `منذ ${Math.floor(diffDays / 30)} أشهر`;
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">يوتيوب عربي</h1>
          <p className="text-gray-600">اكتشف أحدث المحتوى العربي الرائج على يوتيوب</p>
        </section>

        {/* Feature Request Notice */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-[#EC4E20] to-[#FF9505] rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center mb-3">
              <Play className="h-6 w-6 ml-3" />
              <h2 className="text-xl font-bold">هل تريد أن يظهر محتواك هنا؟</h2>
            </div>
            <p className="text-lg mb-2">
              أضف <span className="font-bold bg-white bg-opacity-20 px-2 py-1 rounded">#osfoor</span> في وصف الفيديو الخاص بك
            </p>
            <p className="text-sm opacity-90">
              سنقوم بمراجعة المحتوى المميز الذي يحمل هذا الهاشتاج وإضافته للصفحة
            </p>
          </div>
        </section>

        {/* Trending Channels Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">القنوات الرائجة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingChannels.map((channel: any) => (
              <div key={channel.channelId} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6 text-center">
                  <div className="mb-4">
                    <img 
                      src={channel.avatar || '/api/placeholder/80/80'} 
                      alt={channel.nameAr || channel.name}
                      className="w-20 h-20 rounded-full mx-auto border-3 border-gray-100 shadow-lg"
                      onError={(e) => {
                        e.currentTarget.src = '/api/placeholder/80/80';
                      }}
                    />
                  </div>
                  
                  <h3 className="font-bold text-gray-900 text-lg mb-2">
                    {channel.nameAr || channel.name}
                  </h3>
                  
                  <div className="flex items-center justify-center text-sm text-gray-600 mb-4 space-x-4 space-x-reverse">
                    <span className="flex items-center">
                      <Users className="h-4 w-4 ml-1" />
                      {channel.subscribers}
                    </span>
                    <span>{channel.videoCount} فيديو</span>
                  </div>
                  
                  <a
                    href={channel.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors text-sm"
                  >
                    <ExternalLink className="h-4 w-4 ml-2" />
                    زيارة القناة
                  </a>
                </div>
              </div>
            ))}
          </div>
          
          {trendingChannels.length === 0 && (
            <div className="text-center py-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد قنوات متاحة حالياً</h3>
                <p className="text-gray-600">جاري تحديث المحتوى، يرجى المحاولة لاحقاً</p>
              </div>
            </div>
          )}
        </section>

        {/* Trending Videos Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">الفيديوهات الرائجة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingVideos.map((video: any) => (
              <div key={video.videoId} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative group">
                  <img 
                    src={video.thumbnail} 
                    alt={video.titleAr || video.title}
                    className="w-full aspect-video object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/api/placeholder/320/180';
                    }}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                    <a
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                    >
                      <div className="bg-white bg-opacity-90 rounded-full p-3 shadow-lg">
                        <Play className="h-8 w-8 text-[#EC4E20]" fill="currentColor" />
                      </div>
                    </a>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                    {video.duration}
                  </div>
                  {video.status === 'featured' && (
                    <div className="absolute top-2 right-2 bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                      مميز
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm">
                    {video.titleAr || video.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    {video.channelName}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <span className="flex items-center">
                        <Eye className="h-3 w-3 ml-1" />
                        {formatViews(video.views)}
                      </span>
                      <span className="flex items-center">
                        <ThumbsUp className="h-3 w-3 ml-1" />
                        {formatViews(video.likes || '0')}
                      </span>
                    </div>
                    <span className="flex items-center">
                      <Calendar className="h-3 w-3 ml-1" />
                      {formatDate(video.publishedAt)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {trendingVideos.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                <Play className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد فيديوهات متاحة حالياً</h3>
                <p className="text-gray-600">جاري تحديث المحتوى، يرجى المحاولة لاحقاً</p>
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />

      {/* Authentication functionality removed */}
    </div>
  );
}