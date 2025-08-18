import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AdBanner } from "../components/AdBanner";

import { useState, useEffect, useRef } from "react";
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

// Component to display sponsored tweet with embedded HTML
function SponsoredTweet({ ad }: { ad: any }) {
  const embedRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (ad.embedCode && embedRef.current) {
      // Clean the container first
      embedRef.current.innerHTML = '';
      
      // Create a wrapper div for the embed
      const wrapper = document.createElement('div');
      wrapper.innerHTML = ad.embedCode;
      
      // Add the tweet to the container
      embedRef.current.appendChild(wrapper);
      
      // Load Twitter widgets script if not already loaded
      if (!(window as any).twttr) {
        const script = document.createElement('script');
        script.src = 'https://platform.twitter.com/widgets.js';
        script.async = true;
        document.body.appendChild(script);
      } else {
        // Re-render Twitter widgets
        (window as any).twttr.widgets.load(embedRef.current);
      }
    }
  }, [ad.embedCode]);
  
  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl shadow-sm border-2 border-yellow-400 overflow-hidden hover:shadow-lg transition-shadow relative">
      {/* Sponsored Label */}
      <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded font-bold z-10">
        {ad.headline || 'محتوى مدعوم'}
      </div>
      
      <div className="p-6">
        {/* Embedded Tweet */}
        <div ref={embedRef} className="twitter-embed-container">
          {!ad.embedCode && (
            <div className="text-center text-gray-500 py-8">
              <p>لا يوجد محتوى مضمن</p>
            </div>
          )}
        </div>
        
        {/* Track clicks */}
        <div onClick={() => {
          fetch(`/api/ads/${ad.id}/click`, { method: 'POST' }).catch(console.error);
        }} />
      </div>
    </div>
  );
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
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-[#1DA1F2] to-[#0C85D0] flex items-center justify-center"><span class="text-white font-bold text-2xl">${profile.displayName?.charAt(0)?.toUpperCase() || profile.username?.charAt(0)?.toUpperCase() || 'X'}</span></div>`;
                          }
                        }}
                      />
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">
                    {profile.displayName || profile.username}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2" dir="ltr">
                    @{profile.username}
                  </p>
                  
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
        {nativeAds.length > 0 && nativeAds.some((ad: any) => ad.embedCode) && (
          <section className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {nativeAds.filter((ad: any) => ad.embedCode).map((ad: any) => {
                return <SponsoredTweet key={`ad-${ad.id}`} ad={ad} />;
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}