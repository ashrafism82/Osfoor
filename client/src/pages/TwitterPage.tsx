import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Heart, MessageCircle, Repeat2, ExternalLink, Users, Hash, Search, Filter } from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";

interface TwitterTweet {
  tweetId: string;
  username: string;
  handle: string;
  content: string;
  contentAr?: string;
  hasMedia: boolean;
  mediaUrls?: string[];
  mediaType?: string;
  retweetCount: number;
  likeCount: number;
  replyCount: number;
  quoteCount?: number;
  publishedAt: string;
  tweetUrl?: string;
  isRetweet: boolean;
  language: string;
  hashtags?: string[];
  mentions?: string[];
}

interface TwitterProfile {
  id: number;
  username: string;
  handle: string;
  displayName: string;
  bio?: string;
  bioAr?: string;
  avatar?: string;
  followersCount?: string;
  followingCount?: string;
  tweetsCount?: string;
  verified?: boolean;
  profileUrl?: string;
  location?: string;
  website?: string;
  status: string;
}

export default function TwitterPage() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'featured' | 'arabic'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch trending tweets
  const { data: tweets = [], isLoading: tweetsLoading, error: tweetsError } = useQuery({
    queryKey: ['/api/twitter/trending-tweets', { limit: 20 }],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  // Fetch trending profiles
  const { data: profiles = [], isLoading: profilesLoading } = useQuery({
    queryKey: ['/api/twitter/trending-profiles', { limit: 6 }],
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });

  // Filter tweets based on active filter and search
  const filteredTweets = tweets.filter((tweet: TwitterTweet) => {
    const matchesSearch = searchTerm === '' || 
      tweet.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tweet.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tweet.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tweet.hashtags && tweet.hashtags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesFilter = activeFilter === 'all' || 
      (activeFilter === 'featured') ||
      (activeFilter === 'arabic' && tweet.language === 'ar');

    return matchesSearch && matchesFilter;
  });

  const formatNumber = (num: number | string): string => {
    const numValue = typeof num === 'string' ? parseInt(num) || 0 : num;
    if (numValue >= 1000000) {
      return (numValue / 1000000).toFixed(1) + 'M';
    }
    if (numValue >= 1000) {
      return (numValue / 1000).toFixed(1) + 'K';
    }
    return numValue.toString();
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return `منذ ${diffMinutes} دقيقة`;
    } else if (diffHours < 24) {
      return `منذ ${diffHours} ساعة`;
    } else if (diffDays < 7) {
      return `منذ ${diffDays} أيام`;
    } else {
      return date.toLocaleDateString('ar-SA');
    }
  };

  if (tweetsLoading || profilesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (tweetsError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطأ في تحميل التغريدات</h2>
          <p className="text-gray-600">يرجى المحاولة مرة أخرى لاحقاً</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">تويتر العربي</h1>
                <p className="text-gray-600 mt-1">أحدث التغريدات من الحسابات المميزة</p>
              </div>
              
              {/* Content Creator Tip */}
              <div className="hidden lg:block">
                <div className="bg-gradient-to-r from-[#EC4E20] to-[#d63916] text-white px-4 py-2 rounded-lg text-sm">
                  <span className="font-medium">نصيحة للمبدعين:</span>
                  <span className="mr-2">استخدم <span className="bg-white/20 px-1 rounded">#عصفور</span> في تغريداتك ليتم عرضها هنا!</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-3">
            
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="البحث في التغريدات..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                  />
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeFilter === 'all'
                        ? 'bg-[#EC4E20] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    الكل
                  </button>
                  <button
                    onClick={() => setActiveFilter('featured')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeFilter === 'featured'
                        ? 'bg-[#EC4E20] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    المميز
                  </button>
                  <button
                    onClick={() => setActiveFilter('arabic')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeFilter === 'arabic'
                        ? 'bg-[#EC4E20] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    عربي
                  </button>
                </div>
              </div>
            </div>

            {/* Tweets List */}
            <div className="space-y-4">
              {filteredTweets.map((tweet: TwitterTweet) => (
                <div key={tweet.tweetId} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                  <div className="p-6">
                    
                    {/* Profile Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-gray-600 font-medium">
                            {tweet.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{tweet.username}</h3>
                            <span className="text-gray-500">{tweet.handle}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(tweet.publishedAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      {tweet.tweetUrl && (
                        <a
                          href={tweet.tweetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <ExternalLink className="h-5 w-5" />
                        </a>
                      )}
                    </div>

                    {/* Tweet Content */}
                    <div className="mb-4">
                      <p className="text-gray-900 text-lg leading-relaxed">
                        {tweet.content}
                      </p>
                      
                      {tweet.contentAr && tweet.contentAr !== tweet.content && (
                        <p className="text-gray-700 text-base mt-2 leading-relaxed border-r-4 border-[#EC4E20] pr-4">
                          {tweet.contentAr}
                        </p>
                      )}
                    </div>

                    {/* Media */}
                    {tweet.hasMedia && tweet.mediaUrls && tweet.mediaUrls.length > 0 && (
                      <div className="mb-4">
                        <div className="grid grid-cols-2 gap-2">
                          {tweet.mediaUrls.slice(0, 4).map((url, index) => (
                            <div key={index} className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                              {tweet.mediaType === 'photo' ? (
                                <img
                                  src={url}
                                  alt="Tweet media"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-gray-500">فيديو</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Hashtags */}
                    {tweet.hashtags && tweet.hashtags.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {tweet.hashtags.map((hashtag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center gap-1 bg-[#EC4E20]/10 text-[#EC4E20] px-2 py-1 rounded-full text-sm"
                            >
                              <Hash className="h-3 w-3" />
                              {hashtag.replace('#', '')}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tweet Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2 text-gray-500">
                          <Heart className="h-5 w-5" />
                          <span className="text-sm">{formatNumber(tweet.likeCount)}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-500">
                          <Repeat2 className="h-5 w-5" />
                          <span className="text-sm">{formatNumber(tweet.retweetCount)}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-500">
                          <MessageCircle className="h-5 w-5" />
                          <span className="text-sm">{formatNumber(tweet.replyCount)}</span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-400">
                        {tweet.language === 'ar' ? 'عربي' : 'English'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredTweets.length === 0 && (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <Hash className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد تغريدات</h3>
                  <p className="text-gray-600">
                    {searchTerm ? 'لم يتم العثور على تغريدات تطابق البحث' : 'لا توجد تغريدات متاحة حالياً'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            
            {/* Featured Profiles */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-[#EC4E20]" />
                <h2 className="text-lg font-semibold text-gray-900">حسابات مميزة</h2>
              </div>
              
              <div className="space-y-4">
                {profiles.map((profile: TwitterProfile) => (
                  <div key={profile.handle} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        {profile.avatar ? (
                          <img
                            src={profile.avatar}
                            alt={profile.username}
                            className="w-10 h-10 rounded-full"
                          />
                        ) : (
                          <span className="text-gray-600 font-medium">
                            {profile.username.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 text-sm">{profile.displayName}</h3>
                        <p className="text-gray-500 text-xs">{profile.handle}</p>
                        <p className="text-gray-400 text-xs">{formatNumber(profile.followersCount || '0')} متابع</p>
                      </div>
                    </div>
                    
                    {profile.profileUrl && (
                      <a
                        href={profile.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                ))}

                {profiles.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">
                    لا توجد حسابات مميزة حالياً
                  </p>
                )}
              </div>
            </div>

            {/* Content Creator Tip - Mobile */}
            <div className="lg:hidden bg-gradient-to-r from-[#EC4E20] to-[#d63916] text-white p-4 rounded-lg mb-6">
              <h3 className="font-semibold mb-2">💡 نصيحة للمبدعين</h3>
              <p className="text-sm">
                استخدم الهاشتاغ <span className="bg-white/20 px-1 rounded font-mono">#عصفور</span> في تغريداتك لطلب عرضها في منصة عصفور!
              </p>
            </div>

            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">التغريدات المعروضة</span>
                  <span className="font-semibold text-[#EC4E20]">{filteredTweets.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">الحسابات المتابعة</span>
                  <span className="font-semibold text-[#EC4E20]">{profiles.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المحتوى العربي</span>
                  <span className="font-semibold text-[#EC4E20]">
                    {tweets.filter((t: TwitterTweet) => t.language === 'ar').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}