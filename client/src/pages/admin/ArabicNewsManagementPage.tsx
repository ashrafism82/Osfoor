import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, RotateCw, Globe, Rss, Eye, EyeOff, Settings } from "lucide-react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { apiRequest } from "@/lib/queryClient";

export default function ArabicNewsManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null);
  const [showAddSubcategory, setShowAddSubcategory] = useState(false);
  const [showAddFeed, setShowAddFeed] = useState(false);
  
  // Form states
  const [subcategoryForm, setSubcategoryForm] = useState({
    name: '',
    nameAr: '',
    nameEn: '',
    description: '',
    categoryId: 0,
    keywords: [] as string[],
    isActive: true,
    sortOrder: 0
  });

  const [feedForm, setFeedForm] = useState({
    name: '',
    url: '',
    subcategoryId: 0,
    countryId: undefined as number | undefined,
    language: 'ar' as 'ar' | 'en',
    keywords: [] as string[],
    isActive: true,
    updateFrequency: 60,
    feedWeight: 1.0
  });

  const [keywordInput, setKeywordInput] = useState('');

  // Fetch data
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/categories'],
  });

  const { data: countries, isLoading: countriesLoading } = useQuery({
    queryKey: ['/api/countries'],
  });

  const { data: subcategories } = useQuery({
    queryKey: ['/api/subcategories'],
  });

  const { data: feeds } = useQuery({
    queryKey: ['/api/rss-feeds'],
  });

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      setShowAddSubcategory(false);
      toast({
        title: "تم إنشاء التصنيف الفرعي",
        description: "تم إضافة التصنيف الفرعي بنجاح",
      });
    }
  });

  const createFeedMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/rss-feeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setShowAddFeed(false);
      toast({
        title: "تم إنشاء مصدر RSS",
        description: "تم إضافة مصدر RSS بنجاح",
      });
    }
  });

  // Helper functions
  const addKeyword = () => {
    if (keywordInput.trim() && !subcategoryForm.keywords.includes(keywordInput.trim())) {
      setSubcategoryForm(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }));
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setSubcategoryForm(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const handleCreateSubcategory = () => {
    if (!selectedCategoryId) return;
    
    const data = {
      ...subcategoryForm,
      categoryId: selectedCategoryId
    };
    
    createSubcategoryMutation.mutate(data);
  };

  const handleCreateFeed = () => {
    if (!selectedSubcategoryId) return;
    
    const data = {
      ...feedForm,
      subcategoryId: selectedSubcategoryId
    };
    
    createFeedMutation.mutate(data);
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إعدادات الأخبار</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </Button>
            <Button size="sm">
              <RotateCw className="h-4 w-4 ml-2" />
              تحديث البيانات
            </Button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{Array.isArray(categories) ? categories.length : 0}</div>
              <p className="text-xs text-muted-foreground">تصنيف أساسي</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات الفرعية</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{Array.isArray(subcategories) ? subcategories.length : 0}</div>
              <p className="text-xs text-muted-foreground">تصنيف فرعي</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مصادر RSS</CardTitle>
              <Rss className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{Array.isArray(feeds) ? feeds.length : 0}</div>
              <p className="text-xs text-muted-foreground">مصدر نشط</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">حالة النظام</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">مباشر</div>
              <p className="text-xs text-muted-foreground">تحديثات لحظية</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                إدارة التصنيفات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Select onValueChange={(value) => setSelectedCategoryId(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(categories) && categories.map((category: any) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.nameAr || category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedCategoryId && (
                  <div className="space-y-6">
                    {/* Countries Section */}
                    <div>
                      <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        الدول المتاحة ({Array.isArray(countries) ? countries.length : 0})
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3 bg-gray-50">
                        {countriesLoading ? (
                          <div className="col-span-full text-center py-4">
                            <RotateCw className="h-5 w-5 animate-spin mx-auto mb-2" />
                            <p className="text-sm text-gray-500">جاري تحميل الدول...</p>
                          </div>
                        ) : Array.isArray(countries) && countries.length > 0 ? (
                          countries.map((country: any) => (
                            <div key={country.id} className="flex items-center gap-2 p-2 border rounded bg-white">
                              <span className="text-sm">{country.flag}</span>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate">{country.nameAr}</div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-full text-center py-4 text-gray-500 text-sm">
                            لا توجد دول متاحة
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Subcategories Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">التصنيفات الفرعية</h3>
                        <Dialog open={showAddSubcategory} onOpenChange={setShowAddSubcategory}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Plus className="h-4 w-4 ml-2" />
                              إضافة تصنيف فرعي
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>إضافة تصنيف فرعي جديد</DialogTitle>
                              <DialogDescription>
                                إضافة تصنيف فرعي جديد للتصنيف المحدد
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="nameAr">الاسم بالعربية</Label>
                                <Input
                                  id="nameAr"
                                  value={subcategoryForm.nameAr}
                                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                                  placeholder="اسم التصنيف الفرعي بالعربية"
                                />
                              </div>
                              <div>
                                <Label htmlFor="nameEn">الاسم بالإنجليزية</Label>
                                <Input
                                  id="nameEn"
                                  value={subcategoryForm.nameEn}
                                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                                  placeholder="اسم التصنيف الفرعي بالإنجليزية"
                                />
                              </div>
                              <div>
                                <Label htmlFor="description">الوصف</Label>
                                <Textarea
                                  id="description"
                                  value={subcategoryForm.description}
                                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, description: e.target.value }))}
                                  placeholder="وصف التصنيف الفرعي"
                                />
                              </div>
                              <div>
                                <Label>الكلمات المفتاحية</Label>
                                <div className="flex gap-2 mb-2">
                                  <Input
                                    value={keywordInput}
                                    onChange={(e) => setKeywordInput(e.target.value)}
                                    placeholder="أضف كلمة مفتاحية"
                                    onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                                  />
                                  <Button type="button" onClick={addKeyword} size="sm">
                                    إضافة
                                  </Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {subcategoryForm.keywords.map((keyword, index) => (
                                    <Badge key={index} variant="secondary" className="cursor-pointer"
                                      onClick={() => removeKeyword(keyword)}>
                                      {keyword} ×
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button
                                onClick={handleCreateSubcategory}
                                disabled={createSubcategoryMutation.isPending}
                              >
                                {createSubcategoryMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>

                      <div className="space-y-2">
                        {Array.isArray(subcategories) && 
                          subcategories
                            .filter((sub: any) => sub.categoryId === selectedCategoryId)
                            .map((subcategory: any) => (
                              <div key={subcategory.id} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                  <div className="font-medium">{subcategory.nameAr || subcategory.name}</div>
                                  <div className="text-sm text-gray-500">{subcategory.description}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch checked={subcategory.isActive} />
                                  <Button size="sm" variant="outline">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))
                        }
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* RSS Feeds Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rss className="h-5 w-5" />
                إدارة مصادر RSS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Select onValueChange={(value) => setSelectedSubcategoryId(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف الفرعي" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(subcategories) && 
                      subcategories
                        .filter((sub: any) => !selectedCategoryId || sub.categoryId === selectedCategoryId)
                        .map((subcategory: any) => (
                          <SelectItem key={subcategory.id} value={subcategory.id.toString()}>
                            {subcategory.nameAr || subcategory.name}
                          </SelectItem>
                        ))
                    }
                  </SelectContent>
                </Select>

                <Dialog open={showAddFeed} onOpenChange={setShowAddFeed}>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      disabled={!selectedSubcategoryId}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة مصدر RSS
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>إضافة مصدر RSS جديد</DialogTitle>
                      <DialogDescription>
                        إضافة مصدر RSS جديد للتصنيف الفرعي المحدد
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="feedName">اسم المصدر</Label>
                        <Input
                          id="feedName"
                          value={feedForm.name}
                          onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="اسم مصدر RSS"
                        />
                      </div>
                      <div>
                        <Label htmlFor="feedUrl">رابط RSS</Label>
                        <Input
                          id="feedUrl"
                          value={feedForm.url}
                          onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                          placeholder="https://example.com/feed.xml"
                        />
                      </div>
                      <div>
                        <Label>الدولة (اختياري)</Label>
                        <Select onValueChange={(value) => setFeedForm(prev => ({ ...prev, countryId: Number(value) }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الدولة" />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.isArray(countries) && countries.map((country: any) => (
                              <SelectItem key={country.id} value={country.id.toString()}>
                                {country.nameAr || country.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>اللغة</Label>
                        <Select onValueChange={(value: 'ar' | 'en') => setFeedForm(prev => ({ ...prev, language: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر اللغة" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ar">العربية</SelectItem>
                            <SelectItem value="en">الإنجليزية</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleCreateFeed}
                        disabled={createFeedMutation.isPending}
                      >
                        {createFeedMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="space-y-2">
                  {Array.isArray(feeds) && feeds.slice(0, 5).map((feed: any) => (
                    <div key={feed.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{feed.name}</div>
                        <div className="text-sm text-gray-500">{feed.url}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={feed.isActive ? "default" : "secondary"}>
                          {feed.isActive ? "نشط" : "معطل"}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              حالة النظام
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Settings className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-amber-800 mb-2">سلطة لوحة التحكم</h4>
                  <p className="text-sm text-amber-700">
                    تعمل لوحة التحكم هذه كمصدر واحد للحقيقة للمنصة بأكملها. 
                    يتم إدارة جميع التصنيفات الفرعية ومصادر RSS حصريًا من خلال هذه الواجهة، 
                    مما يضمن التحكم المركزي والاتساق عبر جميع الصفحات.
                  </p>
                  <div className="mt-3 text-xs text-amber-600">
                    البيانات المتاحة: {Array.isArray(categories) ? categories.length : 0} تصنيف، 
                    {Array.isArray(countries) ? countries.length : 0} دولة، 
                    {Array.isArray(subcategories) ? subcategories.length : 0} تصنيف فرعي، 
                    {Array.isArray(feeds) ? feeds.length : 0} مصدر RSS
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminDashboard>
  );
}