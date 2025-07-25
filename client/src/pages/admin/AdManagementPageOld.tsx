import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Switch } from "../../components/ui/switch";
import { Edit, Trash2, Plus, Play, Pause, Eye, MousePointer, BarChart3, Image, Monitor, CreditCard, Layers } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { insertAdBannerSchema, type AdBanner, type InsertAdBanner } from "@shared/schema";
import { z } from "zod";

const adTypeOptions = [
  { value: "top", label: "بانر علوي", icon: Monitor },
  { value: "bottom", label: "بانر سفلي", icon: Monitor },
  { value: "card", label: "كارت إعلاني", icon: CreditCard },
  { value: "background", label: "خلفية إعلانية", icon: Layers }
];

export default function AdManagementPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdBanner | null>(null);
  const queryClient = useQueryClient();

  // Fetch ads
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["/api/admin/ads"],
    queryFn: () => fetch("/api/admin/ads").then(res => res.json())
  });

  // Fetch categories and countries for targeting
  const { data: categoriesAndCountries = [] } = useQuery({
    queryKey: ["/api/admin/all-categories"],
    queryFn: () => fetch("/api/admin/all-categories").then(res => res.json())
  });

  // Create ad mutation
  const createAdMutation = useMutation({
    mutationFn: async (data: InsertAdBanner) => {
      const response = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to create ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
      setIsCreateDialogOpen(false);
      form.reset();
    }
  });

  // Update ad mutation
  const updateAdMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<InsertAdBanner> }) => {
      const response = await fetch(`/api/admin/ads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to update ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
      setEditingAd(null);
    }
  });

  // Delete ad mutation
  const deleteAdMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/ads/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    }
  });

  // Pause/Resume mutations
  const pauseAdMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/ads/${id}/pause`, {
        method: "POST"
      });
      if (!response.ok) throw new Error("Failed to pause ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    }
  });

  const resumeAdMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/ads/${id}/resume`, {
        method: "POST"
      });
      if (!response.ok) throw new Error("Failed to resume ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    }
  });

  // File dimensions helper
  const getFileDimensions = (adType: string) => {
    switch (adType) {
      case 'top':
      case 'bottom':
        return { width: 1200, height: 300, mobile: { width: 375, height: 150 } };
      case 'card':
        return { width: 400, height: 300, mobile: { width: 350, height: 280 } };
      case 'background':
        return { width: 1920, height: 1080, mobile: { width: 375, height: 812 } };
      default:
        return { width: 1200, height: 300 };
    }
  };

  // Form setup
  const form = useForm<InsertAdBanner>({
    resolver: zodResolver(insertAdBannerSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: "",
      linkUrl: "",
      adType: "top",
      position: "top",
      backgroundColor: "#EC4E20",
      textColor: "#FFFFFF",
      buttonText: "تعرف على المزيد",
      buttonColor: "#FFFFFF",
      gradientStart: "#EC4E20",
      gradientEnd: "#FF9505",
      fileType: "image",
      fileDimensions: {},
      isActive: true,
      isPaused: false,
      priority: 0,
      sortOrder: 0,
      targetPages: []
    }
  });

  const onSubmit = (data: InsertAdBanner) => {
    // Enhance data with file specifications
    const enhancedData = {
      ...data,
      fileType: data.imageUrl?.includes('.mp4') || data.imageUrl?.includes('.webm') ? 'video' : 'image',
      fileDimensions: getFileDimensions(data.adType),
    };

    if (editingAd) {
      updateAdMutation.mutate({ id: editingAd.id, data: enhancedData });
    } else {
      createAdMutation.mutate(enhancedData);
    }
  };

  const handleEdit = (ad: AdBanner) => {
    setEditingAd(ad);
    form.reset({
      title: ad.title,
      description: ad.description || "",
      imageUrl: ad.imageUrl,
      linkUrl: ad.linkUrl || "",
      adType: ad.adType,
      position: ad.position || "top",
      categoryId: ad.categoryId,
      countryId: ad.countryId,
      subcategoryId: ad.subcategoryId,
      targetPages: ad.targetPages || [],
      backgroundColor: ad.backgroundColor || "#EC4E20",
      textColor: ad.textColor || "#FFFFFF",
      buttonText: ad.buttonText || "تعرف على المزيد",
      buttonColor: ad.buttonColor || "#FFFFFF",
      gradientStart: ad.gradientStart || "#EC4E20",
      gradientEnd: ad.gradientEnd || "#FF9505",
      isActive: ad.isActive,
      isPaused: ad.isPaused,
      priority: ad.priority || 0,
      adminNotes: ad.adminNotes || ""
    });
  };

  const getAdTypeIcon = (type: string) => {
    const option = adTypeOptions.find(opt => opt.value === type);
    if (option) {
      const Icon = option.icon;
      return <Icon className="h-4 w-4" />;
    }
    return <Image className="h-4 w-4" />;
  };

  const getAdTypeLabel = (type: string) => {
    return adTypeOptions.find(opt => opt.value === type)?.label || type;
  };

  const getStatusBadge = (ad: AdBanner) => {
    const now = new Date();
    const isScheduled = ad.startDate && new Date(ad.startDate) > now;
    const isExpired = ad.endDate && new Date(ad.endDate) < now;
    
    if (!ad.isActive) {
      return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">غير نشط</span>;
    }
    if (ad.isPaused) {
      return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">متوقف</span>;
    }
    if (isExpired) {
      return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">منتهي</span>;
    }
    if (isScheduled) {
      return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">مجدول</span>;
    }
    return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">نشط</span>;
  };

  // Calculate total stats
  const totalImpressions = ads.reduce((sum: number, ad: AdBanner) => sum + (ad.impressions || 0), 0);
  const totalClicks = ads.reduce((sum: number, ad: AdBanner) => sum + (ad.clicks || 0), 0);
  const averageCTR = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  // Helper functions
  const getScheduleStatus = (ad: AdBanner) => {
    const now = new Date();
    const startDate = ad.startDate ? new Date(ad.startDate) : null;
    const endDate = ad.endDate ? new Date(ad.endDate) : null;

    if (startDate && endDate) {
      if (now < startDate) return `مجدول: ${startDate.toLocaleDateString('ar-AE')}`;
      if (now > endDate) return `منتهي: ${endDate.toLocaleDateString('ar-AE')}`;
      return `نشط حتى: ${endDate.toLocaleDateString('ar-AE')}`;
    } else if (startDate) {
      if (now < startDate) return `مجدول: ${startDate.toLocaleDateString('ar-AE')}`;
      return `نشط منذ: ${startDate.toLocaleDateString('ar-AE')}`;
    } else if (endDate) {
      if (now > endDate) return `منتهي: ${endDate.toLocaleDateString('ar-AE')}`;
      return `ينتهي: ${endDate.toLocaleDateString('ar-AE')}`;
    }
    return `تم الإنشاء: ${new Date(ad.createdAt).toLocaleDateString('ar-AE')}`;
  };



  return (
    <AdminDashboard>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة الإعلانات</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">إدارة جميع أنواع الإعلانات في الموقع</p>
          </div>
          <Dialog open={isCreateDialogOpen || !!editingAd} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingAd(null);
              form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#EC4E20] hover:bg-[#FF9505]">
                <Plus className="h-4 w-4 ml-2" />
                إضافة إعلان جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
              <DialogHeader>
                <DialogTitle>{editingAd ? "تعديل الإعلان" : "إضافة إعلان جديد"}</DialogTitle>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>عنوان الإعلان</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="عنوان جذاب للإعلان" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="adType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>نوع الإعلان</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر نوع الإعلان" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {adTypeOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  <div className="flex items-center space-x-2 space-x-reverse">
                                    <option.icon className="h-4 w-4" />
                                    <span>{option.label}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>وصف الإعلان</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="وصف مفصل عن الإعلان" rows={3} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط الصورة</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://example.com/image.jpg" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="linkUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط الإعلان</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://example.com" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="backgroundColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>لون الخلفية</FormLabel>
                          <FormControl>
                            <Input {...field} type="color" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="textColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>لون النص</FormLabel>
                          <FormControl>
                            <Input {...field} type="color" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الأولوية</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" min="0" max="100" 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="buttonText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>نص الزر</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="تعرف على المزيد" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="buttonColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>لون الزر</FormLabel>
                          <FormControl>
                            <Input {...field} type="color" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex items-center space-x-4 space-x-reverse">
                    <FormField
                      control={form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel>نشط</FormLabel>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="isPaused"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel>متوقف</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Scheduling Section */}
                  <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="text-lg font-semibold text-right">جدولة الإعلان</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="startDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>تاريخ البداية</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                type="datetime-local" 
                                value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                                onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="endDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>تاريخ النهاية</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                type="datetime-local" 
                                value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                                onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* File Specifications */}
                  <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="text-lg font-semibold text-right">مواصفات الملف</h3>
                    <div className="text-sm text-gray-600 dark:text-gray-400 text-right">
                      {form.watch('adType') === 'top' || form.watch('adType') === 'bottom' ? (
                        <div>
                          <p>• الحجم المطلوب: 1200×300 بكسل (سطح المكتب)</p>
                          <p>• الجوال: 375×150 بكسل</p>
                          <p>• الصيغ المدعومة: JPG, PNG, GIF, MP4, WEBM</p>
                        </div>
                      ) : form.watch('adType') === 'card' ? (
                        <div>
                          <p>• الحجم المطلوب: 400×300 بكسل (سطح المكتب)</p>
                          <p>• الجوال: 350×280 بكسل</p>
                          <p>• الصيغ المدعومة: JPG, PNG, GIF</p>
                        </div>
                      ) : (
                        <div>
                          <p>• الحجم المطلوب: 1920×1080 بكسل (سطح المكتب)</p>
                          <p>• الجوال: 375×812 بكسل</p>
                          <p>• الصيغ المدعومة: JPG, PNG</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="adminNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ملاحظات إدارية</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="ملاحظات للاستخدام الداخلي" rows={2} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        setEditingAd(null);
                        form.reset();
                      }}
                    >
                      إلغاء
                    </Button>
                    <Button
                      type="submit"
                      disabled={createAdMutation.isPending || updateAdMutation.isPending}
                      className="bg-[#EC4E20] hover:bg-[#FF9505]"
                    >
                      {editingAd ? "تحديث الإعلان" : "إنشاء الإعلان"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الإعلانات</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{ads.length}</div>
              <p className="text-xs text-muted-foreground">
                {ads.filter((ad: AdBanner) => ad.isActive && !ad.isPaused).length} نشط
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المشاهدات</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">منذ بداية العام</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي النقرات</CardTitle>
              <MousePointer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClicks.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">جميع الإعلانات</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">معدل النقرات</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageCTR}%</div>
              <p className="text-xs text-muted-foreground">CTR متوسط</p>
            </CardContent>
          </Card>
        </div>

        {/* Ads Table */}
        <Card>
          <CardHeader>
            <CardTitle>جميع الإعلانات</CardTitle>
            <CardDescription>إدارة وتتبع جميع الإعلانات في الموقع</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">جاري التحميل...</div>
            ) : ads.length === 0 ? (
              <div className="text-center py-8 text-gray-500">لا توجد إعلانات بعد</div>
            ) : (
              <div className="space-y-4">
                {ads.map((ad: AdBanner) => (
                  <div key={ad.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 space-x-reverse">
                        {getAdTypeIcon(ad.adType)}
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">{ad.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {getAdTypeLabel(ad.adType)} • الأولوية: {ad.priority} • {getScheduleStatus(ad)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 space-x-reverse">
                        {getStatusBadge(ad)}
                        
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Eye className="h-4 w-4" />
                          <span>{ad.impressions || 0}</span>
                        </div>
                        
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <MousePointer className="h-4 w-4" />
                          <span>{ad.clicks || 0}</span>
                        </div>
                        
                        <div className="flex items-center space-x-1 space-x-reverse">
                          {ad.isPaused ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => resumeAdMutation.mutate(ad.id)}
                              disabled={resumeAdMutation.isPending}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => pauseAdMutation.mutate(ad.id)}
                              disabled={pauseAdMutation.isPending}
                            >
                              <Pause className="h-4 w-4" />
                            </Button>
                          )}
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(ad)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (window.confirm("هل تريد حذف هذا الإعلان؟")) {
                                deleteAdMutation.mutate(ad.id);
                              }
                            }}
                            disabled={deleteAdMutation.isPending}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    {ad.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{ad.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminDashboard>
  );
}