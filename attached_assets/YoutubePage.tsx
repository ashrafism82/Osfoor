import React from 'react';
import { Play, Clock, Eye } from 'lucide-react';
const featuredChannels = [{
  id: 1,
  name: 'عيش المغامرة',
  subscribers: '1.2M',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop',
  banner: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=200&fit=crop'
}
// Add more channels...
];
const latestVideos = [{
  id: 1,
  title: 'رحلة استكشافية في صحراء الربع الخالي',
  thumbnail: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=300&h=200&fit=crop',
  channel: 'عيش المغامرة',
  views: '2.1M',
  duration: '15:30',
  publishedAt: 'قبل يومين'
}, {
  id: 2,
  title: 'وصفات رمضانية تقليدية من كل الدول العربية',
  thumbnail: 'https://images.unsplash.com/photo-1576867757603-05b134ebc379?w=300&h=200&fit=crop',
  channel: 'مطبخ الشرق',
  views: '1.8M',
  duration: '12:45',
  publishedAt: 'قبل 3 أيام'
}, {
  id: 3,
  title: 'جولة في أجمل المدن العربية القديمة',
  thumbnail: 'https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=300&h=200&fit=crop',
  channel: 'اكتشف بلادنا',
  views: '950K',
  duration: '18:20',
  publishedAt: 'قبل أسبوع'
}
// Add more videos...
];
export const YoutubePage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">يوتيوب</h1>
        <p className="text-gray-600">أبرز المحتويات العربية على يوتيوب</p>
      </div>
      {/* Featured Channels */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          قنوات مميزة
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredChannels.map(channel => <div key={channel.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="h-32 bg-cover bg-center" style={{
            backgroundImage: `url(${channel.banner})`
          }} />
              <div className="p-4">
                <div className="flex items-center">
                  <img src={channel.avatar} alt={channel.name} className="w-12 h-12 rounded-full" />
                  <div className="mr-3">
                    <h3 className="font-medium text-gray-900">
                      {channel.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {channel.subscribers} مشترك
                    </p>
                  </div>
                </div>
                <button className="mt-4 w-full px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors">
                  مشاهدة القناة
                </button>
              </div>
            </div>)}
        </div>
      </section>
      {/* Latest Videos */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          أحدث الفيديوهات
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestVideos.map(video => <div key={video.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative">
                <img src={video.thumbnail} alt={video.title} className="w-full aspect-video object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 opacity-0 hover:opacity-100 transition-opacity">
                  <Play className="h-12 w-12 text-white" fill="white" />
                </div>
                <span className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 mb-2">
                  {video.title}
                </h3>
                <p className="text-sm text-gray-500 mb-2">{video.channel}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <span className="flex items-center">
                    <Eye className="h-4 w-4 ml-1" />
                    {video.views}
                  </span>
                  <span className="mx-2">•</span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 ml-1" />
                    {video.publishedAt}
                  </span>
                </div>
              </div>
            </div>)}
        </div>
      </section>
    </div>;
};