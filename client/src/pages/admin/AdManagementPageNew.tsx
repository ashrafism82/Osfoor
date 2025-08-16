import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Switch } from "../../components/ui/switch";
import { Textarea } from "../../components/ui/textarea";
import { FileUpload } from "../../components/FileUploadFixed";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Eye, BarChart3, Calendar, Target } from "lucide-react";
import { useToast } from "../../hooks/use-toast";
import type { AdBanner } from "@shared/schema";
import { AdPreview } from "../../components/AdPreview";

const adFormSchema = z.object({
  adType: z.enum(['top', 'bottom', 'background', 'native']), // Changed 'sponsored' to 'native'
  imageUrl: z.string().optional(),
  title: z.string().optional(),
  headline: z.string().default("المحتوى المدعوم"),
  url: z.string().url("يجب أن يكون رابط صحيح").optional().or(z.literal("")),
  youtubeVideoUrl: z.string().optional(), // YouTube video URL for native ads
  tweetUrl: z.string().optional(), // Tweet URL for native ads
  categoryId: z.coerce.number().optional(),
  countryId: z.coerce.number().optional(),
  targetPages: z.array(z.string()).optional(), // ['youtube', 'twitter']
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sponsorLogo: z.string().optional(),
  sponsorLinkUrl: z.string().url("يجب أن يكون رابط صحيح").optional().or(z.literal("")),
  backgroundContrast: z.coerce.number().min(10).max(100).default(85),
  isActive: z.boolean().default(true),
  googleAdsense: z.boolean().default(false),
  adsenseCode: z.string().optional(),
});

type AdFormData = z.infer<typeof adFormSchema>;

export default function AdManagementPageNew() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdBanner | null>(null);
  const [previewAd, setPreviewAd] = useState<AdBanner | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<AdFormData>({
    resolver: zodResolver(adFormSchema),
    defaultValues: {
      adType: 'top',
      imageUrl: '',
      title: '',
      headline: 'المحتوى المدعوم',
      url: '',
      isActive: true,
      googleAdsense: false,
      backgroundContrast: 85,
    },
    mode: "onChange"
  });

  // Fetch all ads
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ['/api/admin/ads'],
    queryFn: () => fetch('/api/admin/ads').then(res => res.json()),
  });

  // Fetch categories for targeting - only visible categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/admin/all-categories'],
    queryFn: async () => {
      const response = await fetch('/api/admin/all-categories');
      const data = await response.json();
      // Filter only category type items that have pages, excluding Entertainment
      return data.filter((item: any) => 
        item.type === 'category' && 
        item.nameAr && 
        item.name !== 'Entertainment' && // Exclude entertainment by name
        item.nameAr !== 'ترفيه' // Also exclude by Arabic name
      ).map((cat: any) => ({
        id: parseInt(cat.id.replace('category-', '')),
        name: cat.name,
        nameAr: cat.nameAr
      }));
    },
  });

  // Fetch countries for targeting - with Arabic names
  const { data: countries = [] } = useQuery({
    queryKey: ['/api/admin/countries'],
    queryFn: () => fetch('/api/admin/countries').then(res => res.json()),
  });

  // Create ad mutation
  const createAdMutation = useMutation({
    mutationFn: (data: AdFormData) =>
      fetch('/api/admin/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ads'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({ title: "تم إنشاء الإعلان بنجاح" });
    },
    onError: () => {
      toast({ title: "فشل في إنشاء الإعلان", variant: "destructive" });
    },
  });

  // Update ad mutation
  const updateAdMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AdFormData> }) =>
      fetch(`/api/admin/ads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ads'] });
      setEditingAd(null);
      form.reset();
      toast({ title: "تم تحديث الإعلان بنجاح" });
    },
    onError: () => {
      toast({ title: "فشل في تحديث الإعلان", variant: "destructive" });
    },
  });

  // Delete ad mutation
  const deleteAdMutation = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/admin/ads/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ads'] });
      toast({ title: "تم حذف الإعلان بنجاح" });
    },
    onError: () => {
      toast({ title: "فشل في حذف الإعلان", variant: "destructive" });
    },
  });

  const onSubmit = (data: AdFormData) => {
    if (editingAd) {
      updateAdMutation.mutate({ id: editingAd.id, data });
    } else {
      createAdMutation.mutate(data);
    }
  };

  const handleEdit = (ad: AdBanner) => {
    setEditingAd(ad);
    form.reset({
      adType: ad.adType as any,
      imageUrl: ad.imageUrl || '',
      title: ad.title || '',
      headline: ad.headline || 'المحتوى المدعوم',
      url: ad.url || '',
      youtubeVideoUrl: ad.youtubeVideoUrl || '',
      tweetUrl: ad.tweetUrl || '',
      categoryId: ad.categoryId || undefined,
      countryId: ad.countryId || undefined,
      targetPages: ad.targetPages || undefined,
      startDate: ad.startDate ? new Date(ad.startDate).toISOString().split('T')[0] : '',
      endDate: ad.endDate ? new Date(ad.endDate).toISOString().split('T')[0] : '',
      sponsorLogo: ad.sponsorLogo || '',
      sponsorLinkUrl: ad.sponsorLinkUrl || '',
      backgroundContrast: ad.backgroundContrast || 85,
      isActive: ad.isActive || false,
      googleAdsense: ad.googleAdsense || false,
      adsenseCode: ad.adsenseCode || '',
    });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الإعلان؟')) {
      deleteAdMutation.mutate(id);
    }
  };

  const getAdTypeLabel = (type: string) => {
    const labels = {
      'top': 'إعلان علوي',
      'bottom': 'إعلان سفلي', 
      'background': 'إعلان خلفية',
      'native': 'إعلان مدعوم',
      'sponsored': 'إعلان مدعوم' // Keep for backward compatibility
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getStatusBadge = (ad: AdBanner) => {
    if (!ad.isActive) return <Badge variant="secondary">غير نشط</Badge>;
    
    const now = new Date();
    const startDate = ad.startDate ? new Date(ad.startDate) : null;
    const endDate = ad.endDate ? new Date(ad.endDate) : null;
    
    if (startDate && now < startDate) return <Badge variant="outline">مجدول</Badge>;
    if (endDate && now > endDate) return <Badge variant="destructive">منتهي</Badge>;
    
    return <Badge variant="default" className="bg-green-500">نشط</Badge>;
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">جاري التحميل...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة الإعلانات</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              إدارة شاملة للإعلانات والحملات الإعلانية
            </p>
          </div>
          
          <Dialog open={isCreateDialogOpen || !!editingAd} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingAd(null);
              form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-[#EC4E20] hover:bg-[#d63916]"
              >
                <Plus className="w-4 h-4 ml-2" />
                إعلان جديد
              </Button>
            </DialogTrigger>
            
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
              <DialogHeader>
                <DialogTitle>
                  {editingAd ? 'تعديل الإعلان' : 'إنشاء إعلان جديد'}
                </DialogTitle>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                  {/* Ad Type */}
                  <FormField
                    control={form.control}
                    name="adType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نوع الإعلان</FormLabel>
                        <Select onValueChange={(value) => {
                          console.log('Selection changed to:', value);
                          field.onChange(value);
                        }} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر نوع الإعلان" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="top">إعلان علوي</SelectItem>
                            <SelectItem value="bottom">إعلان سفلي</SelectItem>
                            <SelectItem value="background">إعلان خلفية</SelectItem>
                            <SelectItem value="native">إعلان مدعوم</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Background Ad Settings */}
                  {form.watch('adType') === 'background' && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">إعدادات الإعلان الخلفي</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Background Contrast */}
                        <FormField
                          control={form.control}
                          name="backgroundContrast"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex justify-between items-center">
                                <span>شفافية الخلفية</span>
                                <Badge variant="outline" className="font-mono">
                                  {field.value}%
                                </Badge>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    step="5"
                                    value={field.value}
                                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                                    style={{
                                      background: `linear-gradient(to right, #EC4E20 0%, #EC4E20 ${field.value}%, #e5e7eb ${field.value}%, #e5e7eb 100%)`
                                    }}
                                  />
                                  <div className="flex justify-between text-xs text-gray-500">
                                    <span>خلفية أوضح</span>
                                    <span>محتوى أوضح</span>
                                  </div>
                                  
                                  {/* Live Preview */}
                                  <div className="relative h-24 rounded-lg overflow-hidden border">
                                    <div 
                                      className="absolute inset-0"
                                      style={{
                                        background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)'
                                      }}
                                    />
                                    <div 
                                      className="absolute inset-0 bg-white flex items-center justify-center backdrop-blur-sm"
                                      style={{ opacity: field.value / 100 }}
                                    >
                                      <div className="text-center">
                                        <p className="text-sm font-medium">معاينة مباشرة</p>
                                        <p className="text-xs text-gray-600">شفافية المحتوى: {field.value}%</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Sponsor Logo URL */}
                        <FormField
                          control={form.control}
                          name="sponsorLogo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>شعار الراعي (اختياري)</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="https://example.com/logo.png" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Sponsor Link URL */}
                        <FormField
                          control={form.control}
                          name="sponsorLinkUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>رابط الراعي (اختياري)</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="https://sponsor-website.com" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {/* Native/Sponsored Ad Fields (text-based or YouTube/Twitter specific) */}
                  {form.watch('adType') === 'native' ? (
                    <div className="space-y-6" dir="rtl">
                      <div className="text-sm text-gray-600 dark:text-gray-400 text-right">
                        أضف محتوى مدعوم جديد (المحتوى المدعوم) لعرضه في الموقع
                      </div>
                      
                      <div className="space-y-4">
                        {/* YouTube Video URL field for YouTube page targeting */}
                        {form.watch('targetPages')?.includes('youtube') ? (
                          <FormField
                            control={form.control}
                            name="youtubeVideoUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-right block text-gray-700 dark:text-gray-300">رابط فيديو يوتيوب</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="text-left"
                                    dir="ltr"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        ) : form.watch('targetPages')?.includes('twitter') ? (
                          /* Tweet URL field for Twitter page targeting */
                          <FormField
                            control={form.control}
                            name="tweetUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-right block text-gray-700 dark:text-gray-300">رابط التغريدة</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="https://twitter.com/user/status/..."
                                    className="text-left"
                                    dir="ltr"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        ) : (
                          /* Default text-based native ad fields */
                          <>
                            <FormField
                              control={form.control}
                              name="title"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-right block text-gray-700 dark:text-gray-300">العنوان</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      placeholder="عنوان المحتوى المدعوم"
                                      className="text-right"
                                      dir="rtl"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="headline"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-right block text-gray-700 dark:text-gray-300">عنوان القسم</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      placeholder="المحتوى المدعوم"
                                      className="text-right"
                                      dir="rtl"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="url"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-right block text-gray-700 dark:text-gray-300">الرابط</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      placeholder="https://example.com"
                                      className="text-left"
                                      dir="ltr"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Google AdSense Toggle */}
                      <FormField
                        control={form.control}
                        name="googleAdsense"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Google AdSense</FormLabel>
                              <div className="text-sm text-muted-foreground">
                                استخدام كود Google AdSense بدلاً من الصورة
                              </div>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {/* AdSense Code or Image Upload */}
                      {form.watch('googleAdsense') ? (
                        <FormField
                          control={form.control}
                          name="adsenseCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>كود Google AdSense</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="ألصق كود Google AdSense هنا..."
                                  className="min-h-[100px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ) : (
                        <FormField
                          control={form.control}
                          name="imageUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>صورة أو فيديو الإعلان</FormLabel>
                              <FormControl>
                                <FileUpload
                                  onFileUpload={(url) => field.onChange(url)}
                                  onFileRemove={() => field.onChange('')}
                                  currentFile={field.value}
                                  className="w-full"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </>
                  )}

                  {/* Sponsor Logo (for background ads only) */}
                  {form.watch('adType') === 'background' && (
                    <FormField
                      control={form.control}
                      name="sponsorLogo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>شعار الراعي (للإعلانات الخلفية)</FormLabel>
                          <FormControl>
                            <FileUpload
                              onFileUpload={(url) => field.onChange(url)}
                              onFileRemove={() => field.onChange('')}
                              currentFile={field.value}
                              className="w-full"
                            />
                          </FormControl>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            سيظهر في بطاقة عائمة صغيرة في أسفل الصفحة مع نص "الصفحة برعاية"
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Link URL - only for visual ads (not native/sponsored) */}
                  {form.watch('adType') !== 'native' && (
                    <FormField
                      control={form.control}
                      name="linkUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط الإعلان (اختياري)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Exclusive Targeting */}
                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        <strong>ملاحظة:</strong> يمكن استهداف فئة واحدة أو دولة واحدة فقط، وليس كلاهما معاً
                      </p>
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>استهداف (اختياري) - اختر الصفحة أو الفئة</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              if (value === 'all') {
                                field.onChange(undefined);
                                form.setValue('targetPages', undefined);
                              } else if (value === 'youtube' || value === 'twitter') {
                                field.onChange(undefined);
                                form.setValue('targetPages', [value]);
                                form.setValue('countryId', undefined);
                              } else {
                                const newValue = parseInt(value);
                                field.onChange(newValue);
                                form.setValue('targetPages', undefined);
                                form.setValue('countryId', undefined);
                              }
                            }} 
                            value={
                              form.watch('targetPages')?.includes('youtube') ? 'youtube' :
                              form.watch('targetPages')?.includes('twitter') ? 'twitter' :
                              field.value?.toString() || 'all'
                            }
                            disabled={!!form.watch('countryId')}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر فئة" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all">الصفحة الرئيسية</SelectItem>
                              <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50 dark:bg-gray-800">صفحات التواصل الاجتماعي</div>
                              <SelectItem value="youtube">📺 يوتيوب</SelectItem>
                              <SelectItem value="twitter">🐦 تويتر</SelectItem>
                              <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50 dark:bg-gray-800">فئات الأخبار</div>
                              {categories.map((category: any) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.nameAr}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="countryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>استهداف دولة (اختياري)</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              const newValue = parseInt(value);
                              field.onChange(newValue);
                              // Clear category selection when country is selected
                              if (newValue) {
                                form.setValue('categoryId', undefined);
                              }
                            }} 
                            value={field.value?.toString() || ''}
                            disabled={!!form.watch('categoryId')}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر دولة" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {countries.map((country: any) => (
                                <SelectItem key={country.id} value={country.id.toString()}>
                                  {country.nameAr || country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Scheduling */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>تاريخ البدء (اختياري)</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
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
                          <FormLabel>تاريخ الانتهاء (اختياري)</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>



                  {/* Active Status */}
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">حالة الإعلان</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            تفعيل أو إلغاء تفعيل الإعلان
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-2">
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
                      className="bg-[#EC4E20] hover:bg-[#d63916]"
                      disabled={createAdMutation.isPending || updateAdMutation.isPending}
                    >
                      {editingAd ? 'تحديث الإعلان' : 'إنشاء الإعلان'}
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
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{ads.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الإعلانات النشطة</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {ads.filter((ad: AdBanner) => ad.isActive).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المشاهدات</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {ads.reduce((sum: number, ad: AdBanner) => sum + (ad.impressions || 0), 0).toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">معدل النقر (CTR)</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {ads.length > 0 
                  ? (ads.reduce((sum: number, ad: AdBanner) => sum + parseFloat(String(ad.ctr || 0)), 0) / ads.length * 100).toFixed(2) + '%'
                  : '0%'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ads Table */}
        <Card>
          <CardHeader>
            <CardTitle>جميع الإعلانات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ads.map((ad: AdBanner) => (
                <div key={ad.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-16 flex-shrink-0">
                      {ad.googleAdsense && ad.adsenseCode ? (
                        <div className="w-full h-full bg-blue-100 rounded flex items-center justify-center border-2 border-blue-200">
                          <div className="text-center">
                            <div className="text-xs font-bold text-blue-700">AdSense</div>
                            <div className="text-xs text-blue-600">Google</div>
                          </div>
                        </div>
                      ) : ad.imageUrl ? (
                        <img 
                          src={ad.imageUrl} 
                          alt="Ad preview" 
                          className="w-full h-full object-cover rounded border"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      {!ad.googleAdsense && !ad.imageUrl && (
                        <div 
                          className="w-full h-full rounded flex items-center justify-center text-white text-xs font-medium border"
                          style={{
                            background: ad.gradientStart && ad.gradientEnd 
                              ? `linear-gradient(135deg, ${ad.gradientStart}, ${ad.gradientEnd})`
                              : ad.backgroundColor || '#EC4E20'
                          }}
                        >
                          {getAdTypeLabel(ad.adType)}
                        </div>
                      )}
                      {/* Fallback for broken images */}
                      <div 
                        className="w-full h-full rounded flex items-center justify-center text-white text-xs font-medium border hidden"
                        style={{
                          background: ad.gradientStart && ad.gradientEnd 
                            ? `linear-gradient(135deg, ${ad.gradientStart}, ${ad.gradientEnd})`
                            : ad.backgroundColor || '#EC4E20'
                        }}
                      >
                        {getAdTypeLabel(ad.adType)}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{getAdTypeLabel(ad.adType)}</h3>
                        {getStatusBadge(ad)}
                      </div>
                      <p className="text-sm text-gray-500">
                        المشاهدات: {(ad.impressions || 0).toLocaleString()} | 
                        النقرات: {(ad.clicks || 0).toLocaleString()} | 
                        معدل النقر: {(parseFloat(String(ad.ctr || 0)) * 100).toFixed(2)}%
                      </p>
                      {ad.startDate && (
                        <p className="text-xs text-gray-400">
                          {new Date(ad.startDate).toLocaleDateString('en-GB')} - 
                          {ad.endDate ? new Date(ad.endDate).toLocaleDateString('en-GB') : 'مستمر'}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewAd(ad)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(ad)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(ad.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              
              {ads.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  لا توجد إعلانات بعد. انقر على "إعلان جديد" لإنشاء أول إعلان.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ad Preview Dialog */}
      <Dialog open={!!previewAd} onOpenChange={() => setPreviewAd(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>معاينة مفصلة للإعلان</DialogTitle>
          </DialogHeader>
          {previewAd && (
            <div className="py-4">
              <AdPreview 
                ad={previewAd} 
                categories={categories}
                countries={countries}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}