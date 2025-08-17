import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AdBanner } from "../components/AdBanner";

import { useState } from "react";
import { Play, Users, Eye, ThumbsUp, Clock, ExternalLink, Calendar, Lightbulb } from "lucide-react";
import { SiYoutube } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

export default function YouTubePage() {
  
  // Fetch trending videos from our YouTube API
  const { data: trendingVideos = [], isLoading: videosLoading } = useQuery({
    queryKey: ['/api/youtube/trending-videos', 'page', 12],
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

  // Fetch native ads for YouTube page
  const { data: nativeAds = [] } = useQuery({
    queryKey: ['/api/ads/active/native', 'youtube'],
    queryFn: () => fetch('/api/ads/active/native?targetPage=youtube').then(res => res.json()),
    refetchInterval: 5 * 60 * 1000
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
      
      {/* Top Ad Banner */}
      <AdBanner type="top" targetPage="youtube" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-[#EC4E20] mb-2 flex items-center gap-3">
            <SiYoutube className="h-8 w-8" />
            <span>عربي</span>
          </h1>
          <p className="text-gray-600">اكتشف أحدث المحتوى العربي الرائج على يوتيوب</p>
        </section>

        {/* Feature Request Notice */}
        <section className="mb-8">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#EC4E20]" />
              <p className="text-gray-600">
                لعرض محتواك هنا، أضف <span className="font-bold text-[#EC4E20] bg-orange-50 px-2 py-1 rounded" dir="ltr">#osfoor_news</span> في وصف الفيديو
              </p>
            </div>
          </div>
        </section>

        {/* Trending Channels Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">القنوات الرائجة</h2>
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
                  
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4">
                    {channel.nameAr || channel.name}
                  </h3>
                  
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
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">لا توجد قنوات متاحة حالياً</h3>
                <p className="text-gray-600 dark:text-gray-300">جاري تحديث المحتوى، يرجى المحاولة لاحقاً</p>
              </div>
            </div>
          )}
        </section>

        {/* Trending Videos Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">الفيديوهات الرائجة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingVideos.flatMap((video: any, index: number) => {
              const items = [];
              
              // Add the regular video card
              items.push(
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

                  {video.status === 'featured' && (
                    <div className="absolute top-2 right-2 bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                      مميز
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 text-sm">
                    {video.titleAr || video.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {video.channelName}
                  </p>
                </div>
              </div>
              );
              
              // Insert native ad after every 4th video if available
              if ((index + 1) % 4 === 0 && nativeAds.length > 0) {
                const adIndex = Math.floor((index + 1) / 4 - 1) % nativeAds.length;
                const ad = nativeAds[adIndex];
                if (ad && ad.youtubeVideoUrl) {
                  // Extract video ID from YouTube URL
                  const videoIdMatch = ad.youtubeVideoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
                  const videoId = videoIdMatch ? videoIdMatch[1] : '';
                  
                  items.push(
                    <div key={`ad-${ad.id}`} className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl shadow-sm border-2 border-yellow-400 overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative group">
                        <img 
                          src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                          alt={ad.title}
                          className="w-full aspect-video object-cover"
                          onError={(e) => {
                            e.currentTarget.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                          }}
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                          <a
                            href={ad.youtubeVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                            onClick={() => {
                              // Track ad click
                              fetch(`/api/ads/${ad.id}/click`, { method: 'POST' }).catch(console.error);
                            }}
                          >
                            <div className="bg-white bg-opacity-90 rounded-full p-3 shadow-lg">
                              <Play className="h-8 w-8 text-[#EC4E20]" fill="currentColor" />
                            </div>
                          </a>
                        </div>
                        
                        <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded font-bold">
                          {ad.headline || 'محتوى مدعوم'}
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 text-sm">
                          {ad.title}
                        </h3>
                      </div>
                    </div>
                  );
                }
              }
              
              return items;
            })}
          </div>
          
          {trendingVideos.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                <Play className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">لا توجد فيديوهات متاحة حالياً</h3>
                <p className="text-gray-600 dark:text-gray-300">جاري تحديث المحتوى، يرجى المحاولة لاحقاً</p>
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