import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { 
  Users, 
  MessageSquare, 
  Hash, 
  TrendingUp, 
  Settings, 
  BarChart3,
  RefreshCw,
  Search,
  Eye,
  Edit2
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
  const queryClient = useQueryClient();

  // Fetch Twitter statistics
  const { data: twitterStats, isLoading: loadingStats } = useQuery<{
    profiles?: { total: number; active: number };
    tweets?: { total: number; trending: number };
    hashtags?: { total: number; trending: number };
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

  // Fetch Twitter tweets
  const { data: tweets, isLoading: loadingTweets } = useQuery({
    queryKey: ['/api/twitter/tweets'],
    refetchInterval: 60000,
  });

  // Fetch Twitter hashtags
  const { data: hashtags, isLoading: loadingHashtags } = useQuery({
    queryKey: ['/api/admin/twitter/hashtags'],
    refetchInterval: 60000,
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
            <Button size="sm">
              <RefreshCw className="w-4 h-4 ml-2" />
              تحديث البيانات
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="profiles">الحسابات</TabsTrigger>
            <TabsTrigger value="tweets">التغريدات</TabsTrigger>
            <TabsTrigger value="hashtags">الهاشتاغات</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  <CardTitle className="text-sm font-medium">الهاشتاغات</CardTitle>
                  <Hash className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(twitterStats?.hashtags?.total || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    الرائجة: {formatNumber(twitterStats?.hashtags?.trending || 0)}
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
                  <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <div className="flex-1">
                      <p className="font-medium">تم الموافقة على 15 تغريدة جديدة</p>
                      <p className="text-sm text-gray-500">منذ 5 دقائق</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                    <Users className="w-5 h-5 text-green-600" />
                    <div className="flex-1">
                      <p className="font-medium">تم إضافة 3 حسابات مميزة جديدة</p>
                      <p className="text-sm text-gray-500">منذ 10 دقائق</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-3 bg-yellow-50 rounded-lg">
                    <Hash className="w-5 h-5 text-yellow-600" />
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
            <Card>
              <CardHeader>
                <CardTitle>إدارة التغريدات</CardTitle>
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
                      tweets.slice(0, 10).map((tweet: any, index: number) => (
                        <div key={index} className="flex items-start justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium mb-2">{tweet.text || 'نص التغريدة'}</div>
                            <div className="text-sm text-gray-500">
                              بواسطة @{tweet.username || 'username'} • {tweet.createdAt || 'اليوم'}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">
                              {tweet.likes || 0} إعجاب
                            </Badge>
                            <Badge variant="outline">
                              {tweet.retweets || 0} إعادة تغريد
                            </Badge>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        لا توجد تغريدات متاحة
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hashtags Tab */}
          <TabsContent value="hashtags">
            <Card>
              <CardHeader>
                <CardTitle>إدارة الهاشتاغات</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingHashtags ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p>جاري التحميل...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.isArray(hashtags) && hashtags.length > 0 ? (
                      hashtags.slice(0, 12).map((hashtag: any, index: number) => (
                        <div key={index} className="p-4 border rounded-lg text-center">
                          <div className="font-medium text-lg">#{hashtag.tag || 'hashtag'}</div>
                          <div className="text-sm text-gray-500 mt-1">
                            {hashtag.count || 0} تغريدة
                          </div>
                          <Badge className="mt-2" variant={hashtag.trending ? "default" : "secondary"}>
                            {hashtag.trending ? 'رائج' : 'عادي'}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full text-center py-8 text-gray-500">
                        لا توجد هاشتاغات متاحة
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