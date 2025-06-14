import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, RefreshCw, Settings, Activity } from 'lucide-react';

interface RssFeed {
  id: number;
  name: string;
  nameAr: string;
  url: string;
  categoryId: number;
  countryId?: number;
  isActive: boolean;
  language: 'ar' | 'en';
  updateFrequency: number;
  lastFetched?: Date;
  articlesCount?: number;
}

interface Category {
  id: number;
  name: string;
  nameAr: string;
}

interface Country {
  id: number;
  name: string;
  nameAr: string;
  code: string;
}

export const AdminRSSManagement = () => {
  const [selectedFeed, setSelectedFeed] = useState<RssFeed | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch RSS feeds
  const { data: feeds, isLoading: feedsLoading } = useQuery({
    queryKey: ['/api/rss-feeds'],
    queryFn: async () => {
      const response = await fetch('/api/rss-feeds');
      if (!response.ok) throw new Error('Failed to fetch RSS feeds');
      return response.json();
    }
  });

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    }
  });

  // Fetch countries
  const { data: countries } = useQuery({
    queryKey: ['/api/countries'],
    queryFn: async () => {
      const response = await fetch('/api/countries');
      if (!response.ok) throw new Error('Failed to fetch countries');
      return response.json();
    }
  });

  // Fetch feed stats
  const { data: feedStats } = useQuery({
    queryKey: ['/api/feeds/stats'],
    queryFn: async () => {
      const response = await fetch('/api/feeds/stats');
      if (!response.ok) throw new Error('Failed to fetch feed stats');
      return response.json();
    }
  });

  // Create RSS feed mutation
  const createFeedMutation = useMutation({
    mutationFn: async (feedData: Partial<RssFeed>) => {
      const response = await fetch('/api/rss-feeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedData)
      });
      if (!response.ok) throw new Error('Failed to create RSS feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setIsAddDialogOpen(false);
      toast({ title: "تم إنشاء المصدر بنجاح", description: "تم إضافة مصدر الأخبار الجديد بنجاح" });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في إنشاء مصدر الأخبار", variant: "destructive" });
    }
  });

  // Update RSS feed mutation
  const updateFeedMutation = useMutation({
    mutationFn: async ({ id, ...feedData }: Partial<RssFeed> & { id: number }) => {
      const response = await fetch(`/api/rss-feeds/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedData)
      });
      if (!response.ok) throw new Error('Failed to update RSS feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setIsEditDialogOpen(false);
      setSelectedFeed(null);
      toast({ title: "تم التحديث بنجاح", description: "تم تحديث مصدر الأخبار بنجاح" });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في تحديث مصدر الأخبار", variant: "destructive" });
    }
  });

  // Update all feeds mutation
  const updateAllFeedsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/feeds/update', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to update feeds');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feeds/stats'] });
      toast({ title: "تم بدء التحديث", description: "تم بدء تحديث جميع مصادر الأخبار" });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في تحديث المصادر", variant: "destructive" });
    }
  });

  const getCategoryName = (categoryId: number) => {
    const category = categories?.find((c: Category) => c.id === categoryId);
    return category?.nameAr || 'غير محدد';
  };

  const getCountryName = (countryId?: number) => {
    if (!countryId) return 'عام';
    const country = countries?.find((c: Country) => c.id === countryId);
    return country?.nameAr || 'غير محدد';
  };

  const RSSFeedForm = ({ feed, onSubmit, isLoading }: { 
    feed?: RssFeed | null; 
    onSubmit: (data: any) => void; 
    isLoading: boolean;
  }) => {
    const [formData, setFormData] = useState({
      name: feed?.name || '',
      nameAr: feed?.nameAr || '',
      url: feed?.url || '',
      categoryId: feed?.categoryId || '',
      countryId: feed?.countryId || '',
      language: feed?.language || 'ar',
      updateFrequency: feed?.updateFrequency || 30,
      isActive: feed?.isActive ?? true
    });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">اسم المصدر (English)</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="BBC Arabic"
            />
          </div>
          <div>
            <Label htmlFor="nameAr">اسم المصدر (العربية)</Label>
            <Input
              id="nameAr"
              value={formData.nameAr}
              onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
              placeholder="بي بي سي عربي"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="url">رابط RSS</Label>
          <Input
            id="url"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            placeholder="https://feeds.bbci.co.uk/arabic/rss.xml"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="category">التصنيف</Label>
            <Select value={formData.categoryId?.toString()} onValueChange={(value) => setFormData({ ...formData, categoryId: parseInt(value) })}>
              <SelectTrigger>
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((category: Category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="country">الدولة (اختياري)</Label>
            <Select value={formData.countryId?.toString() || ''} onValueChange={(value) => setFormData({ ...formData, countryId: value ? parseInt(value) : undefined })}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الدولة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">عام</SelectItem>
                {countries?.map((country: Country) => (
                  <SelectItem key={country.id} value={country.id.toString()}>
                    {country.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="language">اللغة</Label>
            <Select value={formData.language} onValueChange={(value: 'ar' | 'en') => setFormData({ ...formData, language: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">العربية</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="frequency">تكرار التحديث (دقيقة)</Label>
            <Input
              id="frequency"
              type="number"
              value={formData.updateFrequency}
              onChange={(e) => setFormData({ ...formData, updateFrequency: parseInt(e.target.value) })}
              min="5"
              max="1440"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="active"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          />
          <Label htmlFor="active">مفعل</Label>
        </div>

        <Button 
          onClick={() => onSubmit(formData)} 
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'جاري الحفظ...' : feed ? 'تحديث المصدر' : 'إضافة المصدر'}
        </Button>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto" dir="rtl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة مصادر الأخبار</h1>
          <p className="text-gray-600 mt-1">إدارة وتحديث مصادر RSS للأخبار</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => updateAllFeedsMutation.mutate()}
            disabled={updateAllFeedsMutation.isPending}
            variant="outline"
          >
            <RefreshCw className="h-4 w-4 ml-2" />
            تحديث جميع المصادر
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 ml-2" />
                إضافة مصدر جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>إضافة مصدر أخبار جديد</DialogTitle>
                <DialogDescription>
                  أضف مصدر RSS جديد لتجميع الأخبار تلقائياً
                </DialogDescription>
              </DialogHeader>
              <RSSFeedForm
                onSubmit={(data) => createFeedMutation.mutate(data)}
                isLoading={createFeedMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="feeds" className="space-y-6">
        <TabsList>
          <TabsTrigger value="feeds">مصادر الأخبار</TabsTrigger>
          <TabsTrigger value="stats">الإحصائيات</TabsTrigger>
        </TabsList>

        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي المصادر</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{feeds?.length || 0}</div>
                <p className="text-xs text-muted-foreground">مصدر أخبار مسجل</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">المصادر النشطة</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{feeds?.filter((f: RssFeed) => f.isActive).length || 0}</div>
                <p className="text-xs text-muted-foreground">مصدر نشط</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">آخر تحديث</CardTitle>
                <RefreshCw className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">قريباً</div>
                <p className="text-xs text-muted-foreground">منذ دقائق</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="feeds">
          {feedsLoading ? (
            <div className="text-center py-8">جاري تحميل المصادر...</div>
          ) : (
            <div className="grid gap-4">
              {feeds?.map((feed: RssFeed) => (
                <Card key={feed.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{feed.nameAr}</CardTitle>
                        <CardDescription>{feed.name}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={feed.isActive ? "default" : "secondary"}>
                          {feed.isActive ? 'نشط' : 'معطل'}
                        </Badge>
                        <Badge variant="outline">{feed.language === 'ar' ? 'عربي' : 'إنجليزي'}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        <strong>الرابط:</strong> {feed.url}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>التصنيف:</strong> {getCategoryName(feed.categoryId)}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>الدولة:</strong> {getCountryName(feed.countryId)}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>تكرار التحديث:</strong> كل {feed.updateFrequency} دقيقة
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end gap-2">
                    <Dialog open={isEditDialogOpen && selectedFeed?.id === feed.id} onOpenChange={(open) => {
                      setIsEditDialogOpen(open);
                      if (!open) setSelectedFeed(null);
                    }}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedFeed(feed)}
                        >
                          <Edit className="h-4 w-4 ml-2" />
                          تعديل
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>تعديل مصدر الأخبار</DialogTitle>
                          <DialogDescription>
                            تحديث معلومات مصدر الأخبار
                          </DialogDescription>
                        </DialogHeader>
                        <RSSFeedForm
                          feed={selectedFeed}
                          onSubmit={(data) => updateFeedMutation.mutate({ id: feed.id, ...data })}
                          isLoading={updateFeedMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};