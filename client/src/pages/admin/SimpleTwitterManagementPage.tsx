import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Settings, 
  BarChart3,
  RefreshCw,
  Search,
  Eye,
  Edit2,
  AlertCircle
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';

export default function SimpleTwitterManagementPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProfile, setEditingProfile] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    displayName: '',
    profileUrl: '',
    avatar: ''
  });
  const [rssFeedUrl, setRssFeedUrl] = useState('');
  const queryClient = useQueryClient();
  
  // Load current RSS feed URL
  useEffect(() => {
    fetch('/api/admin/twitter/rss-config', {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        if (data.feedUrl && !data.feedUrl.includes('YOUR_FEED_ID_HERE')) {
          setRssFeedUrl(data.feedUrl);
        }
      })
      .catch(err => console.error('Failed to load RSS config:', err));
  }, []);

  // Fetch Twitter statistics
  const { data: twitterStats, isLoading: loadingStats } = useQuery<{
    profiles?: { total: number; active: number };
    tweets?: { total: number; trending: number };
    engagement?: { rate: number; change: number };
  }>({
    queryKey: ['/api/admin/twitter/stats'],
    refetchInterval: 30000,
  });

  // Fetch Twitter profiles
  const { data: profiles, isLoading: loadingProfiles } = useQuery({
    queryKey: ['/api/twitter/profiles'],
    refetchInterval: 60000,
  });

  // Fetch all tweets including unapproved ones (for admin)
  const { data: tweets, isLoading: loadingTweets, refetch: refetchTweets } = useQuery({
    queryKey: ['/api/admin/twitter/all-tweets'],
    refetchInterval: 30000,
  });



  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/admin/twitter/profiles/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث معلومات الحساب بنجاح'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
      setEditingProfile(null);
    },
    onError: () => {
      toast({
        title: 'خطأ',
        description: 'فشل تحديث معلومات الحساب',
        variant: 'destructive'
      });
    }
  });

  const handleEditProfile = (profile: any) => {
    setEditingProfile(profile);
    setEditFormData({
      displayName: profile.displayName || '',
      profileUrl: profile.profileUrl || '',
      avatar: profile.avatar || ''
    });
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      id: editingProfile.id,
      ...editFormData
    });
  };



  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  const handlePreviewPage = () => {
    window.open('/twitter', '_blank');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إدارة تويتر</h1>
          <div className="flex items-center gap-4">
            <Button
              onClick={handlePreviewPage}
              variant="outline"
              size="sm"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </Button>
            <Button 
              size="sm"
              onClick={async () => {
                try {
                  // First, fetch new tweets from RSS if configured
                  const fetchResponse = await fetch('/api/admin/twitter/fetch-rss', {
                    method: 'POST',
                    credentials: 'include'
                  });
                  
                  if (fetchResponse.ok) {
                    const result = await fetchResponse.json();
                    if (result.count > 0) {
                      toast({
                        title: 'تم الاستيراد',
                        description: `تم استيراد ${result.count} تغريدة جديدة من RSS`
                      });
                    }
                  }
                  
                  // Refresh all data
                  queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/stats'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/all-tweets'] });
                  
                  toast({
                    title: 'تم التحديث',
                    description: 'تم تحديث جميع البيانات بنجاح'
                  });
                } catch (error) {
                  toast({
                    title: 'خطأ',
                    description: 'فشل تحديث البيانات',
                    variant: 'destructive'
                  });
                }
              }}
            >
              <RefreshCw className="w-4 h-4 ml-2" />
              تحديث البيانات
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tweets">التغريدات</TabsTrigger>
            <TabsTrigger value="profiles">الحسابات</TabsTrigger>
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">إجمالي الحسابات</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(twitterStats?.profiles?.total || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    النشطة: {formatNumber(twitterStats?.profiles?.active || 0)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">إجمالي التغريدات</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(twitterStats?.tweets?.total || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    الرائجة: {formatNumber(twitterStats?.tweets?.trending || 0)}
                  </p>
                </CardContent>
              </Card>



              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">معدل التفاعل</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{twitterStats?.engagement?.rate || '0'}%</div>
                  <p className="text-xs text-muted-foreground">
                    آخر 24 ساعة: {twitterStats?.engagement?.change || '0'}%
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>إعدادات RSS للتغريدات المميزة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="rss-url">رابط RSS لـ #osfoor_news</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        id="rss-url"
                        placeholder="https://rss.app/feeds/YOUR_FEED_ID.xml"
                        defaultValue="https://rss.app/feeds/YOUR_FEED_ID_HERE.xml"
                        dir="ltr"
                        className="flex-1"
                      />
                      <Button variant="outline" size="sm">
                        حفظ الرابط
                      </Button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      قم بإعداد RSS feed على rss.app لمراقبة التغريدات التي تحتوي على #osfoor_news
                      <br />
                      1. اذهب إلى rss.app وأنشئ حساب
                      <br />
                      2. أنشئ Twitter/X RSS feed جديد
                      <br />
                      3. أضف فلتر للبحث عن #osfoor_news
                      <br />
                      4. انسخ رابط RSS والصقه هنا
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>النشاطات الأخيرة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tweets && tweets.length > 0 ? (
                    <>
                      <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg">
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                        <div className="flex-1">
                          <p className="font-medium">
                            {tweets.filter((t: any) => !t.isApproved).length} تغريدة في انتظار الموافقة
                          </p>
                          <p className="text-sm text-gray-500">من RSS feed</p>
                        </div>
                      </div>
                      {tweets.filter((t: any) => t.isApproved).length > 0 && (
                        <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                          <MessageSquare className="w-5 h-5 text-green-600" />
                          <div className="flex-1">
                            <p className="font-medium">
                              {tweets.filter((t: any) => t.isApproved).length} تغريدة معتمدة
                            </p>
                            <p className="text-sm text-gray-500">جاهزة للعرض</p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <MessageSquare className="w-5 h-5 text-gray-600" />
                      <div className="flex-1">
                        <p className="font-medium">لا توجد تغريدات بعد</p>
                        <p className="text-sm text-gray-500">قم بإعداد RSS feed لاستيراد التغريدات</p>
                      </div>
                    </div>
                  )}
                  
                  {profiles && profiles.length > 0 && (
                    <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                      <Users className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <p className="font-medium">{profiles.length} حساب مضاف</p>
                        <p className="text-sm text-gray-500">حسابات تويتر المميزة</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 p-3 bg-yellow-50 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-yellow-600" />
                    <div className="flex-1">
                      <p className="font-medium">معدل التفاعل {twitterStats?.engagement?.rate || '3.5'}%</p>
                      <p className="text-sm text-gray-500">آخر 24 ساعة</p>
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
                  <div className="space-y-4">
                    {Array.isArray(profiles) && profiles.length > 0 ? (
                      profiles.slice(0, 10).map((profile: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              {profile.avatar ? (
                                <img 
                                  src={profile.avatar} 
                                  alt={profile.displayName}
                                  className="w-full h-full rounded-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    const parent = target.parentElement;
                                    if (parent) {
                                      parent.innerHTML = `<div class="w-full h-full bg-blue-100 rounded-full flex items-center justify-center"><span class="text-blue-600 font-semibold">${profile.displayName?.charAt(0)?.toUpperCase() || profile.username?.charAt(0)?.toUpperCase() || 'T'}</span></div>`;
                                    }
                                  }}
                                />
                              ) : (
                                <Users className="w-5 h-5 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{profile.displayName || profile.username || 'حساب تويتر'}</div>
                              <div className="text-sm text-gray-500">@{profile.username || 'username'}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditProfile(profile)}
                            >
                              <Edit2 className="w-4 h-4 ml-1" />
                              تعديل
                            </Button>
                            <Badge variant={profile.status === 'active' ? "default" : "secondary"}>
                              {profile.status === 'active' ? 'نشط' : 'غير نشط'}
                            </Badge>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        لا توجد حسابات متاحة
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tweets Tab */}
          <TabsContent value="tweets">
            {/* RSS Configuration */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>إعدادات RSS للتغريدات المميزة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="rss-url">رابط RSS من rss.app لتتبع #osfoor_news</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        id="rss-url"
                        type="url"
                        placeholder="https://rss.app/feeds/YOUR_FEED_ID.xml"
                        value={rssFeedUrl}
                        onChange={(e) => setRssFeedUrl(e.target.value)}
                        dir="ltr"
                        className="flex-1"
                      />
                      <Button
                        onClick={async () => {
                          if (!rssFeedUrl) {
                            toast({
                              title: 'خطأ',
                              description: 'الرجاء إدخال رابط RSS',
                              variant: 'destructive'
                            });
                            return;
                          }
                          
                          try {
                            // Save RSS feed URL
                            const response = await fetch('/api/admin/twitter/rss-config', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              credentials: 'include',
                              body: JSON.stringify({ feedUrl: rssFeedUrl })
                            });
                            
                            if (response.ok) {
                              toast({
                                title: 'تم الحفظ',
                                description: 'تم حفظ رابط RSS بنجاح'
                              });
                              
                              // Fetch tweets from RSS
                              const fetchResponse = await fetch('/api/admin/twitter/fetch-rss', {
                                method: 'POST',
                                credentials: 'include'
                              });
                              
                              if (fetchResponse.ok) {
                                const result = await fetchResponse.json();
                                toast({
                                  title: 'تم الاستيراد',
                                  description: `تم استيراد ${result.count || 0} تغريدة جديدة`
                                });
                                queryClient.invalidateQueries({ queryKey: ['/api/admin/twitter/all-tweets'] });
                              }
                            } else {
                              throw new Error('Failed to save RSS URL');
                            }
                          } catch (error) {
                            toast({
                              title: 'خطأ',
                              description: 'فشل حفظ رابط RSS',
                              variant: 'destructive'
                            });
                          }
                        }}
                      >
                        حفظ الموجز
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tweets List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>إدارة التغريدات من RSS</CardTitle>
                  <Badge variant="secondary">
                    {tweets?.filter((t: any) => !t.isApproved).length || 0} في انتظار الموافقة
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {loadingTweets ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p>جاري التحميل...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Array.isArray(tweets) && tweets.length > 0 ? (
                      tweets.map((tweet: any) => (
                        <div key={tweet.tweetId} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              {tweet.avatar && (
                                <img 
                                  src={tweet.avatar} 
                                  alt={tweet.username}
                                  className="w-10 h-10 rounded-full"
                                />
                              )}
                              <div>
                                <div className="font-medium">@{tweet.username}</div>
                                <div className="text-sm text-gray-500">
                                  {tweet.publishedAt ? new Date(tweet.publishedAt).toLocaleDateString('ar-SA') : 'اليوم'}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {tweet.isApproved ? (
                                <Badge variant="default" className="bg-green-500">
                                  موافق عليه
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  في انتظار الموافقة
                                </Badge>
                              )}
                              <Badge variant="outline">RSS</Badge>
                            </div>
                          </div>
                          
                          <div className="mb-3 text-right" dir="rtl">
                            {tweet.contentAr || tweet.content}
                          </div>
                          
                          {tweet.tweetUrl && (
                            <a 
                              href={tweet.tweetUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:underline text-sm mb-3 block"
                            >
                              عرض التغريدة الأصلية ↗
                            </a>
                          )}
                          
                          <div className="flex items-center justify-between border-t pt-3">
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              {tweet.approvedBy && (
                                <span>تمت الموافقة بواسطة: {tweet.approvedBy}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {!tweet.isApproved ? (
                                <>
                                  <Button
                                    size="sm"
                                    variant="default"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={async () => {
                                      try {
                                        const response = await fetch(`/api/admin/twitter/tweets/${tweet.tweetId}/approve`, {
                                          method: 'POST',
                                          credentials: 'include'
                                        });
                                        if (response.ok) {
                                          toast({
                                            title: 'تمت الموافقة',
                                            description: 'تمت الموافقة على التغريدة بنجاح'
                                          });
                                          refetchTweets();
                                        }
                                      } catch (error) {
                                        toast({
                                          title: 'خطأ',
                                          description: 'فشلت الموافقة على التغريدة',
                                          variant: 'destructive'
                                        });
                                      }
                                    }}
                                  >
                                    موافقة
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={async () => {
                                      try {
                                        const response = await fetch(`/api/admin/twitter/tweets/${tweet.tweetId}`, {
                                          method: 'DELETE',
                                          credentials: 'include'
                                        });
                                        if (response.ok) {
                                          toast({
                                            title: 'تم الحذف',
                                            description: 'تم حذف التغريدة بنجاح'
                                          });
                                          refetchTweets();
                                        }
                                      } catch (error) {
                                        toast({
                                          title: 'خطأ',
                                          description: 'فشل حذف التغريدة',
                                          variant: 'destructive'
                                        });
                                      }
                                    }}
                                  >
                                    حذف
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={async () => {
                                    try {
                                      const response = await fetch(`/api/admin/twitter/tweets/${tweet.tweetId}/reject`, {
                                        method: 'POST',
                                        credentials: 'include'
                                      });
                                      if (response.ok) {
                                        toast({
                                          title: 'تم الإلغاء',
                                          description: 'تم إلغاء الموافقة على التغريدة'
                                        });
                                        refetchTweets();
                                      }
                                    } catch (error) {
                                      toast({
                                        title: 'خطأ',
                                        description: 'فشل إلغاء الموافقة',
                                        variant: 'destructive'
                                      });
                                    }
                                  }}
                                >
                                  إلغاء الموافقة
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p className="mb-2">لا توجد تغريدات من RSS</p>
                        <p className="text-sm">قم بإعداد موجز RSS لـ #osfoor_news للبدء</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>


        </Tabs>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={!!editingProfile} onOpenChange={() => setEditingProfile(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل معلومات الحساب</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="displayName">اسم الحساب</Label>
              <Input
                id="displayName"
                value={editFormData.displayName}
                onChange={(e) => setEditFormData({...editFormData, displayName: e.target.value})}
                placeholder="أدخل اسم الحساب الصحيح"
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                هذا الاسم سيظهر في صفحة تويتر بدلاً من اسم المستخدم
              </p>
            </div>

            <div>
              <Label htmlFor="profileUrl">رابط الحساب على X</Label>
              <Input
                id="profileUrl"
                value={editFormData.profileUrl}
                onChange={(e) => setEditFormData({...editFormData, profileUrl: e.target.value})}
                placeholder="https://x.com/username"
                className="mt-1"
                dir="ltr"
              />
            </div>

            <div>
              <Label htmlFor="avatar">رابط صورة الحساب</Label>
              <Input
                id="avatar"
                value={editFormData.avatar}
                onChange={(e) => setEditFormData({...editFormData, avatar: e.target.value})}
                placeholder="أدخل رابط صورة الحساب"
                className="mt-1"
                dir="ltr"
              />
              <p className="text-sm text-gray-500 mt-1">
                أدخل رابط مباشر لصورة الحساب (يمكنك رفع الصورة على موقع مثل imgur.com أو استخدام رابط مباشر)
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setEditingProfile(null)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleSaveProfile}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}