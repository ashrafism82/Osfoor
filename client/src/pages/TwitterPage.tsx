import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AdBanner } from "../components/AdBanner";

import { useState } from "react";
import { Calendar, Heart, MessageCircle, Repeat2, ExternalLink, Users, Lightbulb } from "lucide-react";
import { SiX } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "../components/LoadingSpinner";

interface TwitterTweet {
  tweetId: string;
  username: string;
  handle: string;
  content: string;
  contentAr?: string;
  avatar?: string;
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
  // Fetch trending tweets from our Twitter API
  const { data: trendingTweets = [], isLoading: tweetsLoading } = useQuery({
    queryKey: ['/api/twitter/trending-tweets'],
    queryFn: async () => {
      const response = await fetch('/api/twitter/trending-tweets?limit=12');
      if (!response.ok) throw new Error('Failed to fetch trending tweets');
      return response.json();
    },
    refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
  });

  // Fetch trending profiles from our Twitter API
  const { data: trendingProfiles = [], isLoading: profilesLoading } = useQuery({
    queryKey: ['/api/twitter/trending-profiles'],
    queryFn: async () => {
      const response = await fetch('/api/twitter/trending-profiles?limit=4');
      if (!response.ok) throw new Error('Failed to fetch trending profiles');
      return response.json();
    },
    refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
  });

  // Fetch native ads for Twitter page
  const { data: nativeAds = [] } = useQuery({
    queryKey: ['/api/ads/active/native', 'twitter'],
    queryFn: () => fetch('/api/ads/active/native?targetPage=twitter').then(res => res.json()),
    refetchInterval: 5 * 60 * 1000
  });

  if (tweetsLoading || profilesLoading) {
    return <LoadingSpinner />;
  }

  const formatNumber = (num: string | number) => {
    const numValue = typeof num === 'string' ? parseInt(num) || 0 : num;
    if (numValue >= 1000000) {
      return `${(numValue / 1000000).toFixed(1)}M`;
    } else if (numValue >= 1000) {
      return `${(numValue / 1000).toFixed(1)}K`;
    }
    return numValue.toString();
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
      <AdBanner type="top" targetPage="twitter" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-[#EC4E20] mb-2 flex items-center gap-3">
            <SiX className="h-8 w-8" />
            <span>عربي</span>
          </h1>
          <p className="text-gray-600">اكتشف أحدث التغريدات العربية الرائجة على تويتر</p>
        </section>

        {/* Feature Request Notice */}
        <section className="mb-8">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#EC4E20]" />
              <p className="text-gray-600">
                لعرض محتواك هنا، أضف <span className="font-bold text-[#EC4E20] bg-orange-50 px-2 py-1 rounded" dir="ltr">#osfoor_news</span> في وصف التغريدة
              </p>
            </div>
          </div>
        </section>

        {/* Trending Profiles Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">الحسابات الرائجة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProfiles.map((profile: TwitterProfile) => (
              <div key={profile.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6 text-center">
                  <div className="mb-4">
                    <div className="w-20 h-20 rounded-full mx-auto bg-gray-200 overflow-hidden flex items-center justify-center border-3 border-gray-100 shadow-lg">
                      <img 
                        src={profile.avatar || `https://unavatar.io/twitter/${profile.username}`}
                        alt={`${profile.username} avatar`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const nextElement = target.nextElementSibling as HTMLElement;
                          if (nextElement) {
                            nextElement.style.display = 'flex';
                          }
                        }}
                      />
                      <span className="text-gray-600 font-medium text-xl hidden">
                        {profile.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2" dir="ltr">
                    {profile.handle || `@${profile.username}`}
                  </h3>
                  
                  <div className="flex items-center justify-center text-sm text-gray-600 dark:text-gray-300 mb-4 space-x-4 space-x-reverse">
                    <span className="flex items-center">
                      <Users className="h-4 w-4 ml-1" />
                      {formatNumber(profile.followersCount || '0')} متابع
                    </span>
                  </div>

                  

                  {profile.profileUrl && (
                    <a 
                      href={profile.profileUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[#EC4E20] hover:text-[#d63916] transition-colors inline-block"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}

            {trendingProfiles.length === 0 && (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">لا توجد حسابات رائجة حالياً</p>
              </div>
            )}
          </div>
        </section>

        {/* Trending Tweets Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">التغريدات الرائجة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingTweets.map((tweet: TwitterTweet) => (
              <div key={tweet.tweetId} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  
                  {/* Profile Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                        <img 
                          src={tweet.avatar || `https://unavatar.io/twitter/${tweet.username}`}
                          alt={`${tweet.username} avatar`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const nextElement = target.nextElementSibling as HTMLElement;
                            if (nextElement) {
                              nextElement.style.display = 'flex';
                            }
                          }}
                        />
                        <span className="text-gray-600 font-medium hidden">
                          {tweet.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white" dir="ltr">{tweet.handle || `@${tweet.username}`}</h3>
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
                    <p className="text-gray-900 dark:text-gray-100 leading-relaxed">
                      {tweet.contentAr || tweet.content}
                    </p>
                  </div>

                  {/* Engagement Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Heart className="h-4 w-4" />
                        {formatNumber(tweet.likeCount)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Repeat2 className="h-4 w-4" />
                        {formatNumber(tweet.retweetCount)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="h-4 w-4" />
                        {formatNumber(tweet.replyCount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {trendingTweets.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 text-lg">لا توجد تغريدات رائجة حالياً</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">تحقق مرة أخرى لاحقاً للحصول على أحدث المحتوى</p>
              </div>
            )}
          </div>
        </section>

        {/* Native Ads Section - Show sponsored content at the end */}
        {nativeAds.length > 0 && nativeAds.some((ad: any) => ad.tweetUrl) && (
          <section className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {nativeAds.filter((ad: any) => ad.tweetUrl).map((ad: any) => {
                // Extract username from tweet URL if available
                const urlMatch = ad.tweetUrl.match(/(?:twitter\.com|x\.com)\/([^\/]+)\/status/);
                const username = urlMatch ? urlMatch[1] : 'osfoor_news';
                
                return (
                  <div key={`ad-${ad.id}`} className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl shadow-sm border-2 border-yellow-400 overflow-hidden hover:shadow-lg transition-shadow relative">
                    {/* Sponsored Label */}
                    <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded font-bold z-10">
                      {ad.headline || 'محتوى مدعوم'}
                    </div>
                    
                    <div className="p-6">
                      {/* Tweet Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3 space-x-reverse">
                          <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                            {username === 'SaudiNews50' ? (
                              <img 
                                src="https://pbs.twimg.com/profile_images/1762851372866580480/Sc0NJ2R2_400x400.jpg"
                                alt="الأخبار السعودية"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const parent = e.currentTarget.parentElement;
                                  if (parent) {
                                    parent.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-lg">س</div>';
                                  }
                                }}
                              />
                            ) : username === 'ashrafism' ? (
                              <img 
                                src="https://pbs.twimg.com/profile_images/1836086967868301312/FWy0Zgry_400x400.jpg"
                                alt="أشرف"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const parent = e.currentTarget.parentElement;
                                  if (parent) {
                                    parent.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-lg">أ</div>';
                                  }
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-[#1DA1F2] to-[#0C85D0] flex items-center justify-center">
                                <SiX className="h-6 w-6 text-white" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white" dir={username === 'SaudiNews50' ? 'rtl' : 'ltr'}>
                                {username === 'SaudiNews50' ? 'الأخبار السعودية' : 
                                 username === 'ashrafism' ? 'أشرف' :
                                 username === 'osfoor_news' ? 'عصفور نيوز' : username}
                              </h3>
                              <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                              </svg>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500" dir={username === 'SaudiNews50' ? 'rtl' : 'ltr'}>
                              <span dir="ltr">@{username}</span>
                              <span>•</span>
                              <span>منذ ساعات</span>
                            </div>
                          </div>
                        </div>
                        
                        {ad.tweetUrl && (
                          <a
                            href={ad.tweetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            onClick={() => {
                              // Track ad click
                              fetch(`/api/ads/${ad.id}/click`, { method: 'POST' }).catch(console.error);
                            }}
                          >
                            <ExternalLink className="h-5 w-5" />
                          </a>
                        )}
                      </div>

                      {/* Tweet Content with Embedded Style */}
                      <div>
                        {ad.tweetUrl ? (
                          <div>
                            {/* Tweet Text Content */}
                            <div className="mb-4">
                              <p className="text-gray-900 dark:text-gray-100 leading-relaxed text-base whitespace-pre-wrap" dir="rtl">
                                {ad.description || ad.title || 'محتوى مدعوم'}
                              </p>
                            </div>
                            
                            {/* Media/Image if available */}
                            {ad.imageUrl && (
                              <div className="mb-4 rounded-lg overflow-hidden">
                                <img 
                                  src={ad.imageUrl}
                                  alt="Tweet media"
                                  className="w-full h-auto object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                            
                            {/* View on X Button */}
                            <a 
                              href={ad.tweetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block w-full"
                              onClick={() => {
                                fetch(`/api/ads/${ad.id}/click`, { method: 'POST' }).catch(console.error);
                              }}
                            >
                              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                                <div className="flex items-center justify-between">
                                  <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                                    عرض التغريدة الأصلية على X
                                  </span>
                                  <ExternalLink className="h-4 w-4 text-blue-500" />
                                </div>
                              </div>
                            </a>
                          </div>
                        ) : (
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                            <p className="text-gray-900 dark:text-gray-100 leading-relaxed text-base">
                              {ad.title || 'محتوى مدعوم'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}