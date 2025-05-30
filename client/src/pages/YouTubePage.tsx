import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Play, Users, Eye, ThumbsUp, Clock } from "lucide-react";

// Mock data for demonstration - in a real app, this would come from YouTube API
const recommendedChannels = [
  {
    id: 'channel1',
    name: 'قناة الدحيح',
    subscribers: '7.2M',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    description: 'محتوى علمي وثقافي مميز',
    isVerified: true
  },
  {
    id: 'channel2',
    name: 'عائلة قدورة',
    subscribers: '12M',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5c5?w=100&h=100&fit=crop&crop=face',
    description: 'محتوى عائلي ترفيهي',
    isVerified: true
  },
  {
    id: 'channel3',
    name: 'أمين رغيب',
    subscribers: '5.8M',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    description: 'فلوقات ومحتوى يومي',
    isVerified: true
  },
  {
    id: 'channel4',
    name: 'جو شو',
    subscribers: '9.1M',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    description: 'برامج حوارية وكوميديا',
    isVerified: true
  }
];

const trendingVideos = [
  {
    id: 'video1',
    title: 'رحلة إلى أجمل الأماكن في المغرب | مغامرة لا تُنسى',
    channel: 'مسافر عربي',
    views: '2.3M',
    duration: '15:42',
    uploadTime: 'منذ يومين',
    thumbnail: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face'
  },
  {
    id: 'video2',
    title: 'طبخة رمضانية سهلة وسريعة | وصفة لا تفوتكم',
    channel: 'مطبخ أم أحمد',
    views: '1.8M',
    duration: '12:30',
    uploadTime: 'منذ 3 أيام',
    thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5c5?w=40&h=40&fit=crop&crop=face'
  },
  {
    id: 'video3',
    title: 'تجربة أغرب مطاعم في دبي | تحدي الطعام الحار',
    channel: 'فودي عربي',
    views: '3.1M',
    duration: '18:15',
    uploadTime: 'منذ أسبوع',
    thumbnail: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
  },
  {
    id: 'video4',
    title: 'نصائح لتعلم البرمجة من الصفر | دليل المبتدئين',
    channel: 'مبرمج عربي',
    views: '950K',
    duration: '25:10',
    uploadTime: 'منذ 4 أيام',
    thumbnail: 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
  },
  {
    id: 'video5',
    title: 'جولة في أكبر مول في الرياض | تسوق وترفيه',
    channel: 'سياحة السعودية',
    views: '1.5M',
    duration: '20:45',
    uploadTime: 'منذ 5 أيام',
    thumbnail: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face'
  },
  {
    id: 'video6',
    title: 'تحدي الرياضة لمدة 30 يوم | تغيير جذري',
    channel: 'فتنس عربي',
    views: '2.7M',
    duration: '14:20',
    uploadTime: 'منذ أسبوع',
    thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop',
    channelAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
  }
];

export default function YouTubePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">يوتيوب عربي</h1>
          <p className="text-gray-600 text-center">اكتشف أحدث المحتوى العربي على يوتيوب</p>
        </section>

        {/* Recommended Channels */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">قنوات مقترحة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedChannels.map((channel) => (
              <div key={channel.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <img 
                    src={channel.avatar} 
                    alt={channel.name}
                    className="w-16 h-16 rounded-full mr-4"
                  />
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="font-semibold text-gray-900 ml-1">{channel.name}</h3>
                      {channel.isVerified && (
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Users className="h-4 w-4 ml-1" />
                      <span>{channel.subscribers} مشترك</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-4">{channel.description}</p>
                <button className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors">
                  اشتراك
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Trending Videos */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">الأكثر رواجاً</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingVideos.map((video) => (
              <div key={video.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-80 text-white px-2 py-1 rounded text-xs">
                    {video.duration}
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                    <Play className="h-12 w-12 text-white opacity-0 hover:opacity-100 transition-opacity" fill="currentColor" />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{video.title}</h3>
                  <div className="flex items-center mb-2">
                    <img 
                      src={video.channelAvatar} 
                      alt={video.channel}
                      className="w-8 h-8 rounded-full mr-3"
                    />
                    <span className="text-sm text-gray-600">{video.channel}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500 space-x-4 space-x-reverse">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 ml-1" />
                      <span>{video.views} مشاهدة</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 ml-1" />
                      <span>{video.uploadTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-red-600 via-pink-600 to-purple-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">أنشئ قناتك على يوتيوب!</h3>
                <p className="text-sm opacity-90">
                  ابدأ رحلتك في صناعة المحتوى مع أدوات احترافية
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">مجاناً</div>
                  <div className="text-xs">البداية</div>
                </div>
                <button className="bg-white text-red-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  ابدأ الآن
                </button>
              </div>
            </div>
            
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
            <div className="absolute -left-2 -top-2 w-10 h-10 bg-white bg-opacity-10 rounded-full animate-ping"></div>
            <div className="absolute top-1/2 right-1/4 w-4 h-4 bg-yellow-400 bg-opacity-50 rounded-full animate-pulse"></div>
          </div>
        </section>

      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}