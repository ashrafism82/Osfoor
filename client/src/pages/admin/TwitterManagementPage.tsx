import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Users, 
  MessageSquare, 
  Hash, 
  TrendingUp, 
  Settings, 
  BarChart3,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Upload,
  Filter,
  Search,
  Calendar,
  Globe,
  Shield
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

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
  isFeatured: boolean;
  isActive: boolean;
  status: string;
  priority: string;
  region: string;
  categoryTags: string[];
  adminNotes: string;
  moderationStatus: string;
  createdAt: string;
  updatedAt: string;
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
  isTrending: boolean;
  isActive: boolean;
  status: string;
  priority: string;
  moderationStatus: string;
  adminNotes: string;
  arabicRelevance: number;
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
  isTrending: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TwitterStats {
  profiles: {
    total: number;
    active: number;
    featured: number;
    pending: number;
    blocked: number;
  };
  tweets: {
    total: number;
    active: number;
    trending: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  hashtags: {
    total: number;
    trending: number;
    activeToday: number;
    blocked: number;
  };
  engagement: {
    avgLikes: number;
    avgRetweets: number;
    avgReplies: number;
    totalEngagement: number;
  };
}

const TwitterManagementPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');
  const [selectedProfile, setSelectedProfile] = useState<TwitterProfile | null>(null);
  const [selectedTweet, setSelectedTweet] = useState<TwitterTweet | null>(null);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isTweetDialogOpen, setIsTweetDialogOpen] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch Twitter statistics
  const { data: twitterStats, isLoading: loadingStats } = useQuery({
    queryKey: ['/api/admin/twitter/stats'],
    refetchInterval: 30000,
  });

  // Fetch Twitter profiles
  const { data: profiles, isLoading: loadingProfiles } = useQuery({
    queryKey: ['/api/admin/twitter/profiles', { search: searchQuery, status: filterStatus, region: filterRegion }],
    refetchInterval: 60000,
  });

  // Fetch Twitter tweets
  const { data: tweets, isLoading: loadingTweets } = useQuery({
    queryKey: ['/api/admin/twitter/tweets', { search: searchQuery, status: filterStatus }],
    refetchInterval: 60000,
  });

  // Fetch Twitter hashtags
  const { data: hashtags, isLoading: loadingHashtags } = useQuery({
    queryKey: ['/api/admin/twitter/hashtags', { search: searchQuery, status: filterStatus }],
    refetchInterval: 60000,
  });

  // Profile management mutations
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<TwitterProfile> }) => {
      const response = await fetch(`/api/admin/twitter/profiles/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/profiles'] });
      toast({ title: "تم تحديث الحساب بنجاح", variant: "default" });
      setIsProfileDialogOpen(false);
    },
    onError: () => {
      toast({ title: "فشل في تحديث الحساب", variant: "destructive" });
    },
  });

  // Tweet management mutations
  const updateTweetMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<TwitterTweet> }) => {
      const response = await fetch(`/api/admin/twitter/tweets/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error('Failed to update tweet');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/tweets'] });
      toast({ title: "تم تحديث التغريدة بنجاح", variant: "default" });
      setIsTweetDialogOpen(false);
    },
    onError: () => {
      toast({ title: "فشل في تحديث التغريدة", variant: "destructive" });
    },
  });

  // Hashtag management mutations
  const updateHashtagMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<TwitterHashtag> }) => {
      const response = await fetch(`/api/admin/twitter/hashtags/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error('Failed to update hashtag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/hashtags'] });
      toast({ title: "تم تحديث الهاشتاغ بنجاح", variant: "default" });
    },
    onError: () => {
      toast({ title: "فشل في تحديث الهاشتاغ", variant: "destructive" });
    },
  });

  // Bulk operations
  const bulkApproveMutation = useMutation({
    mutationFn: async (data: { type: 'profiles' | 'tweets' | 'hashtags'; ids: number[] }) => {
      const response = await fetch(`/api/admin/twitter/${data.type}/bulk-approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: data.ids }),
      });
      if (!response.ok) throw new Error('Failed to bulk approve');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter'] });
      toast({ title: "تم الموافقة على العناصر المحددة", variant: "default" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'featured': return 'bg-blue-100 text-blue-800';
      case 'trending': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إدارة تويتر</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              تصدير البيانات
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              استيراد البيانات
            </Button>
            <Button size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              تحديث البيانات
            </Button>
          </div>
        </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="profiles">الحسابات</TabsTrigger>
          <TabsTrigger value="tweets">التغريدات</TabsTrigger>
          <TabsTrigger value="hashtags">الهاشتاغات</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          <TabsTrigger value="settings">الإعدادات</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي الحسابات</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats?.profiles.total || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  المميزة: {formatNumber(twitterStats?.profiles.featured || 0)}
                </p>
                <Progress 
                  value={(twitterStats?.profiles.active / twitterStats?.profiles.total) * 100 || 0} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي التغريدات</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats?.tweets.total || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  الرائجة: {formatNumber(twitterStats?.tweets.trending || 0)}
                </p>
                <Progress 
                  value={(twitterStats?.tweets.approved / twitterStats?.tweets.total) * 100 || 0} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">الهاشتاغات النشطة</CardTitle>
                <Hash className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats?.hashtags.trending || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  اليوم: {formatNumber(twitterStats?.hashtags.activeToday || 0)}
                </p>
                <Progress 
                  value={(twitterStats?.hashtags.trending / twitterStats?.hashtags.total) * 100 || 0} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي التفاعل</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(twitterStats?.engagement.totalEngagement || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  متوسط الإعجابات: {formatNumber(twitterStats?.engagement.avgLikes || 0)}
                </p>
                <Progress value={75} className="mt-2" />
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>النشاط الأخير</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium">تم الموافقة على 15 تغريدة جديدة</p>
                    <p className="text-sm text-gray-500">منذ 5 دقائق</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                  <Star className="w-5 h-5 text-green-600" />
                  <div className="flex-1">
                    <p className="font-medium">تم إضافة 3 حسابات مميزة جديدة</p>
                    <p className="text-sm text-gray-500">منذ 10 دقائق</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-yellow-50 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <div className="flex-1">
                    <p className="font-medium">5 هاشتاغات في انتظار المراجعة</p>
                    <p className="text-sm text-gray-500">منذ 15 دقيقة</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profiles Tab */}
        <TabsContent value="profiles">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>إدارة الحسابات</CardTitle>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    <Input
                      placeholder="البحث في الحسابات..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-64"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الحالات</SelectItem>
                      <SelectItem value="featured">مميز</SelectItem>
                      <SelectItem value="active">نشط</SelectItem>
                      <SelectItem value="pending">في الانتظار</SelectItem>
                      <SelectItem value="blocked">محظور</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterRegion} onValueChange={setFilterRegion}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="المنطقة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع المناطق</SelectItem>
                      <SelectItem value="gulf">الخليج</SelectItem>
                      <SelectItem value="levant">الشام</SelectItem>
                      <SelectItem value="north-africa">شمال أفريقيا</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingProfiles ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p>جاري التحميل...</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الحساب</TableHead>
                        <TableHead>المتابعون</TableHead>
                        <TableHead>النقاط</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>الأولوية</TableHead>
                        <TableHead>المنطقة</TableHead>
                        <TableHead>الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profiles?.map((profile: TwitterProfile) => (
                        <TableRow key={profile.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={profile.avatar} />
                                <AvatarFallback>{profile.username[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{profile.displayName}</span>
                                  {profile.verified && (
                                    <Badge variant="secondary" className="text-xs">✓</Badge>
                                  )}
                                </div>
                                <span className="text-sm text-gray-500">{profile.handle}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{profile.followersCount}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>رواج: {parseFloat(profile.trendingScore).toFixed(1)}</div>
                              <div>تفاعل: {parseFloat(profile.engagementRate).toFixed(1)}%</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(profile.status)}>
                              {profile.status === 'featured' ? 'مميز' :
                               profile.status === 'active' ? 'نشط' :
                               profile.status === 'pending' ? 'في الانتظار' : 'محظور'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className={getPriorityColor(profile.priority)}>
                              {profile.priority === 'high' ? 'عالية' :
                               profile.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                            </span>
                          </TableCell>
                          <TableCell>{profile.region || 'غير محدد'}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedProfile(profile);
                                  setIsProfileDialogOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  updateProfileMutation.mutate({
                                    id: profile.id,
                                    updates: { isActive: !profile.isActive }
                                  });
                                }}
                              >
                                {profile.isActive ? 
                                  <EyeOff className="w-4 h-4" /> : 
                                  <Eye className="w-4 h-4" />
                                }
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tweets Tab */}
        <TabsContent value="tweets">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>إدارة التغريدات</CardTitle>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    <Input
                      placeholder="البحث في التغريدات..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-64"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الحالات</SelectItem>
                      <SelectItem value="approved">موافق عليها</SelectItem>
                      <SelectItem value="pending">في الانتظار</SelectItem>
                      <SelectItem value="trending">رائجة</SelectItem>
                      <SelectItem value="rejected">مرفوضة</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => bulkApproveMutation.mutate({ type: 'tweets', ids: [] })}
                  >
                    موافقة جماعية
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingTweets ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p>جاري التحميل...</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {tweets?.map((tweet: TwitterTweet) => (
                      <Card key={tweet.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback>{tweet.username[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold">{tweet.username}</span>
                                <span className="text-gray-500">{tweet.handle}</span>
                                <Badge className={getStatusColor(tweet.moderationStatus)}>
                                  {tweet.moderationStatus === 'approved' ? 'موافق عليها' :
                                   tweet.moderationStatus === 'pending' ? 'في الانتظار' : 'مرفوضة'}
                                </Badge>
                                {tweet.isTrending && (
                                  <Badge className="bg-purple-100 text-purple-800">رائجة</Badge>
                                )}
                              </div>
                              
                              <p className="text-gray-900 mb-3 line-clamp-3">{tweet.content}</p>
                              
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-4">
                                  <span>{formatNumber(tweet.replyCount)} رد</span>
                                  <span>{formatNumber(tweet.retweetCount)} إعادة تغريد</span>
                                  <span>{formatNumber(tweet.likeCount)} إعجاب</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">
                                    رواج: {parseFloat(tweet.trendingScore).toFixed(1)}
                                  </Badge>
                                  <Badge variant="outline">
                                    تفاعل: {parseFloat(tweet.engagementScore).toFixed(1)}
                                  </Badge>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedTweet(tweet);
                                      setIsTweetDialogOpen(true);
                                    }}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hashtags Tab */}
        <TabsContent value="hashtags">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>إدارة الهاشتاغات</CardTitle>
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    إضافة هاشتاغ
                  </Button>
                  <Button variant="outline" size="sm">
                    <Shield className="w-4 h-4 mr-2" />
                    إدارة القائمة السوداء
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {hashtags?.map((hashtag: TwitterHashtag) => (
                  <Card key={hashtag.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-blue-600 text-lg">{hashtag.hashtag}</span>
                        <Badge className={getStatusColor(hashtag.status)}>
                          {hashtag.status === 'trending' ? 'رائج' : 'نشط'}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {hashtag.descriptionAr || hashtag.description}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">عدد التغريدات</div>
                          <div className="font-bold">{formatNumber(hashtag.tweetCount)}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">نقاط الرواج</div>
                          <div className="font-bold text-blue-600">
                            {parseFloat(hashtag.trendingScore).toFixed(1)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-xs text-gray-500">
                          {hashtag.categoryAr || hashtag.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={hashtag.isActive}
                            onCheckedChange={(checked) => {
                              updateHashtagMutation.mutate({
                                id: hashtag.id,
                                updates: { isActive: checked }
                              });
                            }}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              updateHashtagMutation.mutate({
                                id: hashtag.id,
                                updates: { isTrending: !hashtag.isTrending }
                              });
                            }}
                          >
                            {hashtag.isTrending ? 'إلغاء الرواج' : 'جعله رائج'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>أداء المحتوى</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>التغريدات الأكثر تفاعلاً</span>
                    <span className="font-bold">2.3M</span>
                  </div>
                  <Progress value={85} />
                  
                  <div className="flex justify-between items-center">
                    <span>الحسابات الأكثر نشاطاً</span>
                    <span className="font-bold">1.8M</span>
                  </div>
                  <Progress value={72} />
                  
                  <div className="flex justify-between items-center">
                    <span>الهاشتاغات الرائجة</span>
                    <span className="font-bold">956K</span>
                  </div>
                  <Progress value={68} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>التوزيع الجغرافي</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>السعودية</span>
                    <span className="font-bold">35%</span>
                  </div>
                  <Progress value={35} />
                  
                  <div className="flex justify-between items-center">
                    <span>مصر</span>
                    <span className="font-bold">28%</span>
                  </div>
                  <Progress value={28} />
                  
                  <div className="flex justify-between items-center">
                    <span>الإمارات</span>
                    <span className="font-bold">15%</span>
                  </div>
                  <Progress value={15} />
                  
                  <div className="flex justify-between items-center">
                    <span>أخرى</span>
                    <span className="font-bold">22%</span>
                  </div>
                  <Progress value={22} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>إعدادات الجمع</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>تحديث تلقائي للتغريدات</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>تحليل المشاعر التلقائي</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>ترجمة المحتوى الإنجليزي</Label>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <Label>إشعارات المحتوى الحساس</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>إعدادات الفلترة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>الحد الأدنى للمتابعين</Label>
                  <Input type="number" defaultValue="1000" className="mt-1" />
                </div>
                <div>
                  <Label>الحد الأدنى لنقاط التفاعل</Label>
                  <Input type="number" defaultValue="5.0" className="mt-1" />
                </div>
                <div>
                  <Label>البلدان المستهدفة</Label>
                  <Textarea 
                    placeholder="السعودية، مصر، الإمارات..." 
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>الكلمات المحظورة</Label>
                  <Textarea 
                    placeholder="قائمة الكلمات المحظورة..." 
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Profile Edit Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل الحساب</DialogTitle>
          </DialogHeader>
          {selectedProfile && (
            <div className="space-y-4">
              <div>
                <Label>الحالة</Label>
                <Select 
                  defaultValue={selectedProfile.status}
                  onValueChange={(value) => setSelectedProfile({...selectedProfile, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">مميز</SelectItem>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="pending">في الانتظار</SelectItem>
                    <SelectItem value="blocked">محظور</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>الأولوية</Label>
                <Select 
                  defaultValue={selectedProfile.priority}
                  onValueChange={(value) => setSelectedProfile({...selectedProfile, priority: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="low">منخفضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>ملاحظات إدارية</Label>
                <Textarea 
                  defaultValue={selectedProfile.adminNotes}
                  onChange={(e) => setSelectedProfile({...selectedProfile, adminNotes: e.target.value})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label>مميز</Label>
                <Switch 
                  checked={selectedProfile.isFeatured}
                  onCheckedChange={(checked) => setSelectedProfile({...selectedProfile, isFeatured: checked})}
                />
              </div>
              
              <Button 
                onClick={() => updateProfileMutation.mutate({
                  id: selectedProfile.id,
                  updates: {
                    status: selectedProfile.status,
                    priority: selectedProfile.priority,
                    adminNotes: selectedProfile.adminNotes,
                    isFeatured: selectedProfile.isFeatured
                  }
                })}
                className="w-full"
              >
                حفظ التغييرات
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Tweet Edit Dialog */}
      <Dialog open={isTweetDialogOpen} onOpenChange={setIsTweetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل التغريدة</DialogTitle>
          </DialogHeader>
          {selectedTweet && (
            <div className="space-y-4">
              <div>
                <Label>حالة المراجعة</Label>
                <Select 
                  defaultValue={selectedTweet.moderationStatus}
                  onValueChange={(value) => setSelectedTweet({...selectedTweet, moderationStatus: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approved">موافق عليها</SelectItem>
                    <SelectItem value="pending">في الانتظار</SelectItem>
                    <SelectItem value="rejected">مرفوضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>الأولوية</Label>
                <Select 
                  defaultValue={selectedTweet.priority}
                  onValueChange={(value) => setSelectedTweet({...selectedTweet, priority: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="low">منخفضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>ملاحظات إدارية</Label>
                <Textarea 
                  defaultValue={selectedTweet.adminNotes}
                  onChange={(e) => setSelectedTweet({...selectedTweet, adminNotes: e.target.value})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label>رائجة</Label>
                <Switch 
                  checked={selectedTweet.isTrending}
                  onCheckedChange={(checked) => setSelectedTweet({...selectedTweet, isTrending: checked})}
                />
              </div>
              
              <Button 
                onClick={() => updateTweetMutation.mutate({
                  id: selectedTweet.id,
                  updates: {
                    moderationStatus: selectedTweet.moderationStatus,
                    priority: selectedTweet.priority,
                    adminNotes: selectedTweet.adminNotes,
                    isTrending: selectedTweet.isTrending
                  }
                })}
                className="w-full"
              >
                حفظ التغييرات
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </AdminDashboard>
  );
};

export default TwitterManagementPage;