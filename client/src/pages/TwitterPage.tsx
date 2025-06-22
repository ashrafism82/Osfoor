import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  TrendingUp, 
  Hash, 
  Users, 
  MessageSquare, 
  Heart, 
  Repeat2, 
  Share,
  Clock,
  Globe,
  Star,
  ArrowUp,
  ArrowDown,
  Filter,
  RefreshCw,
  BarChart3,
  Eye,
  Calendar
} from 'lucide-react';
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
  language: string;
  sentiment: string;
  trendingScore: number;
  engagementScore: number;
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
  category: string;
  categoryAr: string;
  status: string;
}

interface TwitterTrendingTopic {
  id: number;
  topic: string;
  topicAr: string;
  tweetVolume: number;
  trendingRank: number;
  country: string;
  countryCode: string;
  trendType: string;
  relatedHashtags: string[];
  description: string;
  descriptionAr: string;
}

interface TwitterStats {
  profiles: {
    total: number;
    active: number;
    featured: number;
  };
  tweets: {
    total: number;
    active: number;
    trending: number;
  };
  hashtags: {
    total: number;
    trending: number;
    activeToday: number;
  };
}

const TwitterPage = () => {
  const [activeTab, setActiveTab] = useState('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('tweets');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch trending tweets
  const { data: trendingTweets, isLoading: loadingTrending, refetch: refetchTrending } = useQuery({
    queryKey: ['/api/twitter/tweets', { trending: true, limit: 20 }],
    refetchInterval: autoRefresh ? 30000 : false, // Refresh every 30 seconds
  });

  // Fetch featured profiles
  const { data: featuredProfiles, isLoading: loadingProfiles } = useQuery({
    queryKey: ['/api/twitter/profiles', { featured: true, limit: 10 }],
    refetchInterval: autoRefresh ? 60000 : false,
  });

  // Fetch trending hashtags
  const { data: trendingHashtags, isLoading: loadingHashtags } = useQuery({
    queryKey: ['/api/twitter/hashtags', { trending: true, limit: 15 }],
    refetchInterval: autoRefresh ? 45000 : false,
  });

  // Fetch trending topics
  const { data: trendingTopics, isLoading: loadingTopics } = useQuery({
    queryKey: ['/api/twitter/trending', { country: selectedCountry, limit: 20 }],
    refetchInterval: autoRefresh ? 30000 : false,
  });

  // Fetch Twitter stats
  const { data: twitterStats, isLoading: loadingStats } = useQuery({
    queryKey: ['/api/twitter/stats'],
    refetchInterval: autoRefresh ? 120000 : false, // Refresh every 2 minutes
  });

  // Search functionality
  const { data: searchResults, isLoading: loadingSearch, refetch: performSearch } = useQuery({
    queryKey: ['/api/twitter/search', { q: searchQuery, type: searchType, limit: 20 }],
    enabled: false, // Only execute when triggered
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      performSearch();
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}ث`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}د`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}س`;
    return `${Math.floor(diffInSeconds / 86400)}ي`;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <ArrowUp className="w-4 h-4" />;
      case 'negative': return <ArrowDown className="w-4 h-4" />;
      default: return <div className="w-4 h-4" />;
    }
  };

  // Initialize Twitter data on component mount
  useEffect(() => {
    fetch('/api/twitter/initialize', { method: 'POST' })
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header 
        onCategorySelect={() => {}}
        onCountrySelect={() => {}}
        onProfileClick={() => {}}
        isAuthenticated={false}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            تويتر العربي
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            اكتشف أحدث المحتوى العربي على تويتر مع التحليلات المتقدمة والمواضيع الرائجة في الوقت الفعلي
          </p>
        </div>

        {/* Real-time Stats Dashboard */}
        {!loadingStats && twitterStats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">الحسابات المميزة</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats.profiles.featured)}</div>
                <p className="text-xs text-muted-foreground">
                  من أصل {formatNumber(twitterStats.profiles.total)} حساب
                </p>
                <Progress 
                  value={(twitterStats.profiles.featured / twitterStats.profiles.total) * 100} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">التغريدات الرائجة</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats.tweets.trending)}</div>
                <p className="text-xs text-muted-foreground">
                  من أصل {formatNumber(twitterStats.tweets.total)} تغريدة
                </p>
                <Progress 
                  value={(twitterStats.tweets.trending / twitterStats.tweets.total) * 100} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">الهاشتاغات الرائجة</CardTitle>
                <Hash className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats.hashtags.trending)}</div>
                <p className="text-xs text-muted-foreground">
                  نشطة اليوم: {formatNumber(twitterStats.hashtags.activeToday)}
                </p>
                <Progress 
                  value={(twitterStats.hashtags.trending / twitterStats.hashtags.total) * 100} 
                  className="mt-2"
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search and Controls */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                البحث والتحكم
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant={autoRefresh ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                  تحديث تلقائي
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    refetchTrending();
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  تحديث الآن
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="ابحث في التغريدات والحسابات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border rounded-md"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                >
                  <option value="tweets">التغريدات</option>
                  <option value="profiles">الحسابات</option>
                </select>
                <Button onClick={handleSearch} disabled={loadingSearch}>
                  {loadingSearch ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="trending">الرائج</TabsTrigger>
            <TabsTrigger value="profiles">الحسابات</TabsTrigger>
            <TabsTrigger value="hashtags">الهاشتاغات</TabsTrigger>
            <TabsTrigger value="topics">المواضيع</TabsTrigger>
            <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          </TabsList>

          {/* Trending Tweets Tab */}
          <TabsContent value="trending">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      التغريدات الرائجة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[600px]">
                      {loadingTrending ? (
                        <div className="text-center py-8">
                          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                          <p>جاري التحميل...</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {trendingTweets?.map((tweet: TwitterTweet) => (
                            <Card key={tweet.id} className="hover:shadow-md transition-shadow">
                              <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                  <Avatar className="w-10 h-10">
                                    <AvatarImage src="/api/placeholder/40/40" />
                                    <AvatarFallback>{tweet.username[0]}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="font-semibold">{tweet.username}</span>
                                      <span className="text-gray-500">{tweet.handle}</span>
                                      <span className="text-gray-400">•</span>
                                      <span className="text-gray-400 text-sm">
                                        {formatTimeAgo(tweet.publishedAt)}
                                      </span>
                                      <div className={`flex items-center gap-1 ${getSentimentColor(tweet.sentiment)}`}>
                                        {getSentimentIcon(tweet.sentiment)}
                                        <span className="text-xs capitalize">{tweet.sentiment}</span>
                                      </div>
                                    </div>
                                    
                                    <p className="text-gray-900 mb-3 leading-relaxed">
                                      {tweet.content}
                                    </p>

                                    {tweet.hasMedia && tweet.mediaUrls && tweet.mediaUrls.length > 0 && (
                                      <div className="mb-3">
                                        <img 
                                          src={tweet.mediaUrls[0]} 
                                          alt="Media" 
                                          className="rounded-lg max-w-full h-auto"
                                        />
                                      </div>
                                    )}

                                    {tweet.hashtags && tweet.hashtags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mb-3">
                                        {tweet.hashtags.map((hashtag, index) => (
                                          <Badge key={index} variant="secondary" className="text-xs">
                                            {hashtag}
                                          </Badge>
                                        ))}
                                      </div>
                                    )}

                                    <div className="flex items-center justify-between text-gray-500">
                                      <div className="flex items-center gap-4 text-sm">
                                        <span className="flex items-center gap-1">
                                          <MessageSquare className="w-4 h-4" />
                                          {formatNumber(tweet.replyCount)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <Repeat2 className="w-4 h-4" />
                                          {formatNumber(tweet.retweetCount)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <Heart className="w-4 h-4" />
                                          {formatNumber(tweet.likeCount)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <Share className="w-4 h-4" />
                                          {formatNumber(tweet.quoteCount)}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2 text-xs">
                                        <Badge variant="outline">
                                          الرائج: {Number(tweet.trendingScore).toFixed(1)}
                                        </Badge>
                                        <Badge variant="outline">
                                          التفاعل: {Number(tweet.engagementScore).toFixed(1)}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {/* Trending Hashtags Sidebar */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Hash className="w-5 h-5" />
                      الهاشتاغات الرائجة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[300px]">
                      {loadingHashtags ? (
                        <div className="text-center py-4">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto" />
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {trendingHashtags?.map((hashtag: TwitterHashtag, index: number) => (
                            <div key={hashtag.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-mono text-gray-500">#{index + 1}</span>
                                <div>
                                  <p className="font-medium text-blue-600">{hashtag.hashtag}</p>
                                  <p className="text-xs text-gray-500">
                                    {formatNumber(hashtag.tweetCount)} تغريدة
                                  </p>
                                </div>
                              </div>
                              <Badge variant="secondary">
                                {Number(hashtag.trendingScore).toFixed(1)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* Featured Profiles */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="w-5 h-5" />
                      الحسابات المميزة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[300px]">
                      {loadingProfiles ? (
                        <div className="text-center py-4">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto" />
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {featuredProfiles?.map((profile: TwitterProfile) => (
                            <div key={profile.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={profile.avatar} />
                                <AvatarFallback>{profile.username[0]}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1">
                                  <p className="font-medium truncate">{profile.displayName}</p>
                                  {profile.verified && (
                                    <Badge variant="secondary" className="text-xs">✓</Badge>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500">{profile.handle}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                  <span>{profile.followersCount} متابع</span>
                                  <span>•</span>
                                  <span>التفاعل: {parseFloat(profile.engagementRate).toFixed(1)}%</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Profiles Tab */}
          <TabsContent value="profiles">
            <Card>
              <CardHeader>
                <CardTitle>الحسابات المميزة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredProfiles?.map((profile: TwitterProfile) => (
                    <Card key={profile.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="text-center">
                          <Avatar className="w-16 h-16 mx-auto mb-4">
                            <AvatarImage src={profile.avatar} />
                            <AvatarFallback className="text-lg">{profile.username[0]}</AvatarFallback>
                          </Avatar>
                          
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <h3 className="font-bold text-lg">{profile.displayName}</h3>
                            {profile.verified && (
                              <Badge variant="secondary">✓</Badge>
                            )}
                          </div>
                          
                          <p className="text-gray-600 mb-1">{profile.handle}</p>
                          <p className="text-sm text-gray-500 mb-4">{profile.location}</p>
                          
                          <p className="text-sm text-gray-700 mb-4 line-clamp-3">
                            {profile.bioAr || profile.bio}
                          </p>
                          
                          <div className="grid grid-cols-3 gap-4 text-center text-sm">
                            <div>
                              <div className="font-bold">{profile.followersCount}</div>
                              <div className="text-gray-500">متابع</div>
                            </div>
                            <div>
                              <div className="font-bold">{profile.followingCount}</div>
                              <div className="text-gray-500">يتابع</div>
                            </div>
                            <div>
                              <div className="font-bold">{profile.tweetsCount}</div>
                              <div className="text-gray-500">تغريدة</div>
                            </div>
                          </div>
                          
                          <Separator className="my-4" />
                          
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <div className="text-gray-500">نقاط الرواج</div>
                              <div className="font-bold text-blue-600">
                                {parseFloat(profile.trendingScore).toFixed(1)}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500">معدل التفاعل</div>
                              <div className="font-bold text-green-600">
                                {parseFloat(profile.engagementRate).toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hashtags Tab */}
          <TabsContent value="hashtags">
            <Card>
              <CardHeader>
                <CardTitle>الهاشتاغات الرائجة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {trendingHashtags?.map((hashtag: TwitterHashtag, index: number) => (
                    <Card key={hashtag.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">#{index + 1}</Badge>
                            <span className="font-bold text-blue-600 text-lg">
                              {hashtag.hashtag}
                            </span>
                          </div>
                          <Badge className={hashtag.status === 'trending' ? 'bg-red-100 text-red-800' : ''}>
                            {hashtag.status === 'trending' ? 'رائج' : 'نشط'}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-3">
                          {hashtag.descriptionAr || hashtag.description}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="text-gray-500">عدد التغريدات</div>
                            <div className="font-bold text-lg">{formatNumber(hashtag.tweetCount)}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">نقاط الرواج</div>
                            <div className="font-bold text-lg text-blue-600">
                              {parseFloat(hashtag.trendingScore).toFixed(1)}
                            </div>
                          </div>
                        </div>
                        
                        <Separator className="my-3" />
                        
                        <div className="text-xs text-gray-500">
                          التصنيف: {hashtag.categoryAr || hashtag.category}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Topics Tab */}
          <TabsContent value="topics">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>المواضيع الرائجة</CardTitle>
                  <select
                    className="px-3 py-1 border rounded-md text-sm"
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                  >
                    <option value="">جميع البلدان</option>
                    <option value="السعودية">السعودية</option>
                    <option value="مصر">مصر</option>
                    <option value="الإمارات">الإمارات</option>
                    <option value="الأردن">الأردن</option>
                    <option value="لبنان">لبنان</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                {loadingTopics ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p>جاري التحميل...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {trendingTopics?.map((topic: TwitterTrendingTopic, index: number) => (
                      <Card key={topic.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <Badge variant="outline">#{index + 1}</Badge>
                                <h3 className="font-bold text-lg">{topic.topicAr || topic.topic}</h3>
                                <Badge className="bg-red-100 text-red-800">
                                  {topic.trendType === 'hashtag' ? 'هاشتاغ' : 
                                   topic.trendType === 'keyword' ? 'كلمة مفتاحية' : 'حدث'}
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-gray-600 mb-3">
                                {topic.descriptionAr || topic.description}
                              </p>
                              
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <BarChart3 className="w-4 h-4" />
                                  {formatNumber(topic.tweetVolume)} تغريدة
                                </span>
                                <span className="flex items-center gap-1">
                                  <Globe className="w-4 h-4" />
                                  {topic.country}
                                </span>
                                <span className="flex items-center gap-1">
                                  <TrendingUp className="w-4 h-4" />
                                  المرتبة {topic.trendingRank}
                                </span>
                              </div>
                              
                              {topic.relatedHashtags && topic.relatedHashtags.length > 0 && (
                                <div className="mt-3">
                                  <div className="text-xs text-gray-500 mb-1">هاشتاغات ذات صلة:</div>
                                  <div className="flex flex-wrap gap-1">
                                    {topic.relatedHashtags.slice(0, 5).map((hashtag, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        {hashtag}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    إحصائيات الحسابات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {twitterStats && (
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">الحسابات النشطة</span>
                          <span className="text-sm text-gray-500">
                            {formatNumber(twitterStats.profiles.active)} / {formatNumber(twitterStats.profiles.total)}
                          </span>
                        </div>
                        <Progress value={(twitterStats.profiles.active / twitterStats.profiles.total) * 100} />
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">الحسابات المميزة</span>
                          <span className="text-sm text-gray-500">
                            {formatNumber(twitterStats.profiles.featured)} / {formatNumber(twitterStats.profiles.total)}
                          </span>
                        </div>
                        <Progress value={(twitterStats.profiles.featured / twitterStats.profiles.total) * 100} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    إحصائيات التغريدات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {twitterStats && (
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">التغريدات النشطة</span>
                          <span className="text-sm text-gray-500">
                            {formatNumber(twitterStats.tweets.active)} / {formatNumber(twitterStats.tweets.total)}
                          </span>
                        </div>
                        <Progress value={(twitterStats.tweets.active / twitterStats.tweets.total) * 100} />
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">التغريدات الرائجة</span>
                          <span className="text-sm text-gray-500">
                            {formatNumber(twitterStats.tweets.trending)} / {formatNumber(twitterStats.tweets.total)}
                          </span>
                        </div>
                        <Progress value={(twitterStats.tweets.trending / twitterStats.tweets.total) * 100} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hash className="w-5 h-5" />
                    تحليل الهاشتاغات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {twitterStats && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                          {formatNumber(twitterStats.hashtags.total)}
                        </div>
                        <div className="text-sm text-gray-500">إجمالي الهاشتاغات</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-3xl font-bold text-red-600 mb-2">
                          {formatNumber(twitterStats.hashtags.trending)}
                        </div>
                        <div className="text-sm text-gray-500">الهاشتاغات الرائجة</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-2">
                          {formatNumber(twitterStats.hashtags.activeToday)}
                        </div>
                        <div className="text-sm text-gray-500">نشطة اليوم</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Search Results */}
        {searchResults && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>نتائج البحث عن: "{searchQuery}"</CardTitle>
            </CardHeader>
            <CardContent>
              {searchType === 'tweets' ? (
                <div className="space-y-4">
                  {searchResults.map((tweet: TwitterTweet) => (
                    <Card key={tweet.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src="/api/placeholder/40/40" />
                            <AvatarFallback>{tweet.username[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">{tweet.username}</span>
                              <span className="text-gray-500">{tweet.handle}</span>
                              <span className="text-gray-400">•</span>
                              <span className="text-gray-400 text-sm">
                                {formatTimeAgo(tweet.publishedAt)}
                              </span>
                            </div>
                            <p className="text-gray-900 mb-3">{tweet.content}</p>
                            <div className="flex items-center gap-4 text-gray-500 text-sm">
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-4 h-4" />
                                {formatNumber(tweet.replyCount)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Repeat2 className="w-4 h-4" />
                                {formatNumber(tweet.retweetCount)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="w-4 h-4" />
                                {formatNumber(tweet.likeCount)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResults.map((profile: TwitterProfile) => (
                    <Card key={profile.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={profile.avatar} />
                            <AvatarFallback>{profile.username[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{profile.displayName}</span>
                              {profile.verified && (
                                <Badge variant="secondary">✓</Badge>
                              )}
                            </div>
                            <p className="text-gray-500 text-sm">{profile.handle}</p>
                            <p className="text-xs text-gray-400">
                              {profile.followersCount} متابع
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                          {profile.bioAr || profile.bio}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>

      <Footer 
        onTermsClick={() => {}}
        onPrivacyClick={() => {}}
        onContactClick={() => {}}
      />
    </div>
  );
};

export default TwitterPage;