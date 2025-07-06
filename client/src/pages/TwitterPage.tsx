import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  TrendingUp, 
  MessageSquare, 
  Heart, 
  Repeat2, 
  Share,
  Clock,
  Globe,
  ExternalLink,
  Star,
  RefreshCw
} from 'lucide-react';

// Custom X (Twitter) Logo Component
const XLogo = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    className={className}
    fill="currentColor"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

interface TwitterProfile {
  id: number;
  username: string;
  handle: string;
  displayName: string;
  bio: string;
  bioAr: string;
  avatar: string;
  followersCount: string;
  followingCount: string;
  tweetsCount: string;
  verified: boolean;
  location: string;
  trendingScore: number;
  engagementRate: number;
  arabicContentScore: number;
  isActive: boolean;
  isFeatured: boolean;
}

interface TwitterTweet {
  id: number;
  tweetId: string;
  username: string;
  handle: string;
  content: string;
  contentAr: string;
  hasMedia: boolean;
  mediaUrls: string[];
  mediaType: string;
  retweetCount: number;
  likeCount: number;
  replyCount: number;
  quoteCount: number;
  publishedAt: string;
  tweetUrl: string;
  isRetweet: boolean;
  language: string;
  sentiment: string;
  trendingScore: number;
  engagementScore: number;
  arabicRelevance: number;
  status: string;
  hashtags: string[];
  mentions: string[];
}

interface TwitterHashtag {
  id: number;
  hashtag: string;
  hashtagAr: string;
  description: string;
  descriptionAr: string;
  tweetCount: number;
  trendingScore: number;
  isActive: boolean;
}

export default function TwitterPage() {
  const [refreshing, setRefreshing] = useState(false);

  // Fetch trending profiles
  const { data: profiles = [], isLoading: loadingProfiles } = useQuery({
    queryKey: ['/api/twitter/profiles', { featured: 'true' }],
    retry: false,
  });

  // Fetch trending tweets
  const { data: tweets = [], isLoading: loadingTweets } = useQuery({
    queryKey: ['/api/twitter/tweets', { trending: 'true' }],
    retry: false,
  });

  // Fetch trending hashtags
  const { data: hashtags = [], isLoading: loadingHashtags } = useQuery({
    queryKey: ['/api/twitter/hashtags', { trending: 'true' }],
    retry: false,
  });

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseFloat(num) : num;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'منذ دقائق';
    if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `منذ ${diffInDays} يوم`;
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Initialize Twitter data
    await fetch('/api/twitter/initialize', { method: 'POST' });
    // Refresh page data
    window.location.reload();
  };

  // Initialize Twitter data on component mount
  useEffect(() => {
    fetch('/api/twitter/initialize', { method: 'POST' })
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header 
        onCategorySelect={() => {}}
        onCountrySelect={() => {}}
        onProfileClick={() => {}}
        isAuthenticated={false}
      />
      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <XLogo className="w-8 h-8 text-black dark:text-white" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">تويتر العربي</h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            اكتشف أحدث المحتوى العربي الرائج على تويتر
          </p>
          <Button 
            onClick={handleRefresh}
            disabled={refreshing}
            className="mt-4"
            variant="outline"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            تحديث المحتوى
          </Button>
        </div>

        {/* Trending Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trending Profiles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-orange-500" />
                الحسابات الرائجة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {loadingProfiles ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center gap-3 p-3 border rounded-lg">
                          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profiles.slice(0, 10).map((profile: TwitterProfile) => (
                      <a 
                        key={profile.id} 
                        href={profile.profileUrl || `https://twitter.com/${profile.handle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                      >
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={profile.avatar} alt={profile.displayName} />
                          <AvatarFallback>{profile.displayName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm truncate text-gray-900 dark:text-white">{profile.displayName}</p>
                            {profile.verified && <Badge variant="secondary" className="text-xs">✓</Badge>}
                            <ExternalLink className="w-3 h-3 text-gray-400" />
                          </div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">@{profile.handle}</p>
                          <p className="text-gray-600 dark:text-gray-300 text-xs truncate">{profile.bioAr || profile.bio}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{formatNumber(profile.followersCount)} متابع</span>
                            <Badge variant="outline" className="text-xs">
                              نقاط: {Number(profile.trendingScore).toFixed(1)}
                            </Badge>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Trending Tweets */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-orange-500" />
                التغريدات الرائجة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {loadingTweets ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="p-4 border rounded-lg space-y-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                            <div className="h-3 bg-gray-200 rounded w-24"></div>
                          </div>
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          </div>
                          <div className="flex gap-4">
                            <div className="h-3 bg-gray-200 rounded w-12"></div>
                            <div className="h-3 bg-gray-200 rounded w-12"></div>
                            <div className="h-3 bg-gray-200 rounded w-12"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tweets.slice(0, 10).map((tweet: TwitterTweet) => {
                      // Always use the tweet URL if available, otherwise construct proper Twitter URL
                      const tweetUrl = tweet.tweetUrl || `https://twitter.com/${tweet.handle}/status/${tweet.tweetId}`;
                      
                      return (
                        <a
                          key={tweet.id}
                          href={tweetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                          title="عرض التغريدة على تويتر"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white">{tweet.username}</span>
                            <span className="text-gray-500 dark:text-gray-400 text-xs">@{tweet.handle}</span>
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-400 text-xs">{formatTimeAgo(tweet.publishedAt)}</span>
                            <ExternalLink className="w-3 h-3 text-gray-400 mr-auto" />
                          </div>
                          
                          <p className="text-sm mb-3 leading-relaxed text-gray-900 dark:text-white">
                            {tweet.contentAr || tweet.content}
                          </p>
                          
                          {tweet.hashtags && tweet.hashtags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {tweet.hashtags.slice(0, 3).map((hashtag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  #{hashtag}
                                </Badge>
                              ))}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Heart className="w-4 h-4" />
                                <span>{formatNumber(tweet.likeCount)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Repeat2 className="w-4 h-4" />
                                <span>{formatNumber(tweet.retweetCount)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-4 h-4" />
                                <span>{formatNumber(tweet.replyCount)}</span>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              نقاط: {Number(tweet.trendingScore).toFixed(1)}
                            </Badge>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Trending Hashtags */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-500" />
                الهاشتاغات الرائجة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {loadingHashtags ? (
                  <div className="space-y-3">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="p-3 border rounded-lg space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hashtags.slice(0, 15).map((hashtag: TwitterHashtag, index: number) => (
                      <a
                        key={hashtag.id}
                        href={`https://twitter.com/hashtag/${hashtag.hashtag.replace('#', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-gray-400 dark:text-gray-500">#{index + 1}</span>
                            <span className="font-semibold text-blue-600">#{hashtag.hashtag}</span>
                            <ExternalLink className="w-3 h-3 text-gray-400" />
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {formatNumber(hashtag.tweetCount)} تغريدة
                          </Badge>
                        </div>
                        
                        {(hashtag.descriptionAr || hashtag.description) && (
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 leading-relaxed">
                            {hashtag.descriptionAr || hashtag.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            نقاط الرواج: {Number(hashtag.trendingScore).toFixed(1)}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            <Globe className="w-3 h-3 mr-1" />
                            رائج
                          </Badge>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer 
        onTermsClick={() => {}}
        onPrivacyClick={() => {}}
        onContactClick={() => {}}
      />
    </div>
  );
}