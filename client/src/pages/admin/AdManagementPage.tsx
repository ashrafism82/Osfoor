import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Switch } from "../../components/ui/switch";
import { Edit, Trash2, Plus, Eye, MousePointer, BarChart3, Monitor, CreditCard, Layers, GripVertical } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { FileUpload } from "../../components/FileUpload";
import { insertAdBannerSchema, type AdBanner, type InsertAdBanner } from "@shared/schema";
import { z } from "zod";

const adTypeOptions = [
  { value: "top", label: "بانر علوي", icon: Monitor },
  { value: "bottom", label: "بانر سفلي", icon: Monitor },
  { value: "background", label: "إعلان خلفية", icon: Layers },
  { value: "sponsored", label: "إعلان مدعوم", icon: CreditCard }
];

// Simplified form schema
const adFormSchema = z.object({
  adType: z.string().min(1, "نوع الإعلان مطلوب"),  
  categoryId: z.number().optional().nullable(),
  countryId: z.number().optional().nullable(),
  linkUrl: z.string().optional(), // This will map to 'url' field in database
  sponsorLinkUrl: z.string().optional(),
  title: z.string().optional(),
  headline: z.string().default("المحتوى المدعوم"),
  backgroundColor: z.string().default("#EC4E20"),
  textColor: z.string().default("#FFFFFF"),
  gradientStart: z.string().default("#EC4E20"),
  gradientEnd: z.string().default("#FF9505"),
  backgroundContrast: z.coerce.number().min(10).max(100).default(85),
  sponsorLogo: z.string().optional(),
  isActive: z.boolean().default(true),
  googleAdSense: z.boolean().default(false),
  adSenseCode: z.string().optional(),
  adSenseSlot: z.string().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  adminNotes: z.string().optional(),
});

type AdFormData = z.infer<typeof adFormSchema>;

export default function AdManagementPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdBanner | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  // Fetch ads
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["/api/admin/ads"],
    queryFn: () => fetch("/api/admin/ads").then(res => res.json())
  });

  // Fetch categories and countries
  const { data: categoriesAndCountries = [] } = useQuery({
    queryKey: ["/api/admin/all-categories"],
    queryFn: () => fetch("/api/admin/all-categories").then(res => res.json())
  });

  // Form setup
  const form = useForm<AdFormData>({
    resolver: zodResolver(adFormSchema),
    defaultValues: {
      adType: "",
      isActive: true,
      title: "",
      headline: "المحتوى المدعوم",
      backgroundColor: "#EC4E20",
      textColor: "#FFFFFF",
      backgroundContrast: 85,
      sponsorLogo: "",
      gradientStart: "#EC4E20",
      gradientEnd: "#FF9505",
      googleAdSense: false,
    },
    mode: "onChange"
  });

  // Watch adType for conditional rendering
  const selectedAdType = form.watch('adType');
  
  // Debug log to console
  console.log('AdManagement - selectedAdType:', selectedAdType);

  // Create ad mutation
  const createAdMutation = useMutation({
    mutationFn: async (data: AdFormData) => {
      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, typeof value === 'boolean' ? String(value) : String(value));
        }
      });
      
      // Add file if selected
      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const response = await fetch("/api/admin/ads", {
        method: "POST",
        body: formData
      });
      if (!response.ok) throw new Error("Failed to create ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
      setIsCreateDialogOpen(false);
      setSelectedFile(null);
      form.reset();
    }
  });

  // Update ad mutation
  const updateAdMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<AdFormData> }) => {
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

  // Toggle active state
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number, isActive: boolean }) => {
      const response = await fetch(`/api/admin/ads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive })
      });
      if (!response.ok) throw new Error("Failed to toggle ad");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    }
  });

  const handleSubmit = (data: AdFormData) => {
    // Map form data to database schema
    const submitData = {
      ...data,
      url: data.linkUrl, // Map linkUrl to url field
      linkUrl: undefined // Remove linkUrl since it doesn't exist in schema
    };
    
    if (editingAd) {
      updateAdMutation.mutate({ id: editingAd.id, data: submitData });
    } else {
      createAdMutation.mutate(submitData);
    }
  };

  const openEditDialog = (ad: AdBanner) => {
    setEditingAd(ad);
    form.reset({
      adType: ad.adType,
      categoryId: ad.categoryId,
      countryId: ad.countryId,
      linkUrl: ad.url || "",
      title: ad.title || "",
      headline: ad.headline || "المحتوى المدعوم",
      backgroundColor: ad.backgroundColor || "#EC4E20",
      textColor: ad.textColor || "#FFFFFF",
      gradientStart: ad.gradientStart || "#EC4E20",
      gradientEnd: ad.gradientEnd || "#FF9505",
      backgroundContrast: ad.backgroundContrast || 85,
      sponsorLogo: ad.sponsorLogo || "",
      sponsorLinkUrl: ad.sponsorLinkUrl || "",
      isActive: ad.isActive || false,
      googleAdSense: ad.googleAdsense || false,
      adSenseCode: ad.adsenseCode || "",
      adSenseSlot: "",
      startDate: ad.startDate ? new Date(ad.startDate) : undefined,
      endDate: ad.endDate ? new Date(ad.endDate) : undefined,
      adminNotes: ad.adminNotes || "",
    });
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "غير محدد";
    return new Date(date).toLocaleDateString('ar-AE');
  };

  const getStatusBadge = (ad: AdBanner) => {
    if (!ad.isActive) {
      return <Badge variant="secondary">متوقف</Badge>;
    }
    
    const now = new Date();
    if (ad.startDate && new Date(ad.startDate) > now) {
      return <Badge variant="outline">مجدول</Badge>;
    }
    if (ad.endDate && new Date(ad.endDate) < now) {
      return <Badge variant="destructive">منتهي</Badge>;
    }
    
    return <Badge variant="default" className="bg-green-600">نشط</Badge>;
  };

  // Calculate analytics
  const totalImpressions = ads.reduce((sum: number, ad: AdBanner) => sum + (ad.impressions || 0), 0);
  const totalClicks = ads.reduce((sum: number, ad: AdBanner) => sum + (ad.clicks || 0), 0);
  const avgCTR = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  return (
    <AdminDashboard>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة الإعلانات</h1>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#EC4E20] hover:bg-[#d63b15]">
                <Plus className="h-4 w-4 ml-2" />
                إعلان جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" dir="rtl">
              <DialogHeader>
                <DialogTitle>
                  {editingAd ? "تعديل الإعلان" : "إنشاء إعلان جديد"}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  {editingAd ? "نموذج تعديل إعلان موجود" : "نموذج إنشاء إعلان جديد للنظام"}
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">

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
                        }} value={field.value}>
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



                  {/* BACKGROUND TRANSPARENCY SECTION */}
                  {selectedAdType === 'background' && (
                    <div style={{
                      backgroundColor: '#e6ffe6',
                      border: '4px solid #00aa00',
                      padding: '20px',
                      borderRadius: '8px',
                      marginTop: '20px'
                    }}>
                      <h3 style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        marginBottom: '15px',
                        color: '#006600'
                      }}>
                        🎯 إعدادات شفافية الخلفية
                      </h3>
                      
                      <FormField
                        control={form.control}
                        name="backgroundContrast"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>شفافية الخلفية</span>
                              <span style={{
                                fontSize: '14px',
                                fontFamily: 'monospace',
                                backgroundColor: '#f0f0f0',
                                padding: '4px 8px',
                                borderRadius: '4px'
                              }}>
                                {field.value}%
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div>
                                <input
                                  type="range"
                                  min="10"
                                  max="100"
                                  step="5"
                                  {...field}
                                  style={{
                                    width: '100%',
                                    height: '8px',
                                    borderRadius: '4px',
                                    background: `linear-gradient(to right, #EC4E20 0%, #EC4E20 ${field.value}%, #e5e7eb ${field.value}%, #e5e7eb 100%)`,
                                    outline: 'none',
                                    cursor: 'pointer'
                                  }}
                                />
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  fontSize: '12px',
                                  color: '#666',
                                  marginTop: '8px'
                                }}>
                                  <span>خلفية أكثر وضوحاً</span>
                                  <span>محتوى أكثر وضوحاً</span>
                                </div>
                                
                                {/* Live Preview */}
                                <div style={{
                                  marginTop: '16px',
                                  padding: '16px',
                                  border: '1px solid #ddd',
                                  borderRadius: '8px',
                                  background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  minHeight: '100px'
                                }}>
                                  <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    backgroundColor: '#ffffff',
                                    opacity: field.value / 100,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backdropFilter: 'blur(2px)'
                                  }}>
                                    <div style={{ textAlign: 'center' }}>
                                      <h4 style={{ fontWeight: 'bold', marginBottom: '8px' }}>معاينة مباشرة</h4>
                                      <p style={{ fontSize: '14px', color: '#666' }}>
                                        هذا مثال على كيفية ظهور المحتوى فوق الإعلان الخلفي
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                  


                  {/* Sponsored Ads Fields */}
                  {selectedAdType === 'sponsored' && (
                    <div className="space-y-4 p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-900">
                      <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">إعدادات الإعلان المدعوم</h3>
                      
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>عنوان الإعلان</FormLabel>
                            <FormControl>
                              <Input placeholder="أدخل عنوان الإعلان" {...field} />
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
                            <FormLabel>عنوان القسم</FormLabel>
                            <FormControl>
                              <Input placeholder="المحتوى المدعوم" {...field} />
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
                              <Input placeholder="https://example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* File Upload or Google AdSense Toggle */}
                  {selectedAdType !== 'sponsored' && (
                    <FormField
                      control={form.control}
                      name="googleAdSense"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Google AdSense</FormLabel>
                            <div className="text-sm text-muted-foreground">
                              استخدام إعلانات جوجل بدلاً من رفع صورة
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
                  )}

                  {/* Google AdSense Fields */}
                  {form.watch("googleAdSense") ? (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="adSenseCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>كود Google AdSense</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="ألصق كود Google AdSense HTML هنا..."
                                className="min-h-24"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="adSenseSlot"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>معرف Slot</FormLabel>
                            <FormControl>
                              <Input placeholder="ca-pub-xxxxxxxxxx/yyyyyyyyyy" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ) : (
                    <FileUpload
                      onFileUpload={(url) => console.log('File uploaded:', url)}
                      onFileRemove={() => console.log('File removed')}
                      currentFile={editingAd?.imageUrl || undefined}
                    />
                  )}

                  {/* Targeting */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الفئة المستهدفة</FormLabel>
                          <Select 
                            onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
                            value={field.value ? String(field.value) : ""}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر فئة" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">جميع الفئات</SelectItem>
                              {categoriesAndCountries
                                .filter((item: any) => item.type === 'category')
                                .map((category: any) => (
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
                          <FormLabel>الدولة المستهدفة</FormLabel>
                          <Select 
                            onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
                            value={field.value ? String(field.value) : ""}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر دولة" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">جميع الدول</SelectItem>
                              {categoriesAndCountries
                                .filter((item: any) => item.type === 'country')
                                .map((country: any) => (
                                  <SelectItem key={country.id} value={country.id.toString()}>
                                    {country.nameAr}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Link URLs - Different for background vs other ad types */}
                  {selectedAdType === 'background' ? (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="linkUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>رابط النقر على الخلفية (اختياري)</FormLabel>
                            <FormControl>
                              <Input placeholder="https://example.com/background" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="sponsorLinkUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>رابط النقر على بطاقة الراعي (اختياري)</FormLabel>
                            <FormControl>
                              <Input placeholder="https://sponsor.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ) : (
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

                  {/* Colors */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="backgroundColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>لون الخلفية</FormLabel>
                          <FormControl>
                            <Input type="color" {...field} />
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
                            <Input type="color" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Gradient Colors */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="gradientStart"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>بداية التدرج</FormLabel>
                          <FormControl>
                            <Input type="color" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="gradientEnd"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>نهاية التدرج</FormLabel>
                          <FormControl>
                            <Input type="color" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>



                  {/* Background Contrast Control (for background ads only) */}
                  {selectedAdType === 'background' && (
                    <div className="space-y-4 border-4 border-green-500 p-6 rounded-lg bg-green-100 dark:bg-green-900">
                      <h3 className="text-lg font-bold text-green-800 dark:text-green-200">🎯 إعدادات الخلفية</h3>
                      <FormField
                        control={form.control}
                        name="backgroundContrast"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex justify-between items-center">
                              <span>شفافية الخلفية</span>
                              <span className="text-sm font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                {field.value}%
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <input
                                  type="range"
                                  min="10"
                                  max="100" 
                                  step="5"
                                  {...field}
                                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                                  style={{
                                    background: `linear-gradient(to right, #EC4E20 0%, #EC4E20 ${field.value}%, #e5e7eb ${field.value}%, #e5e7eb 100%)`
                                  }}
                                />
                                <div className="flex justify-between text-xs text-gray-500">
                                  <span>خلفية أكثر وضوحاً</span>
                                  <span>محتوى أكثر وضوحاً</span>
                                </div>
                                {/* Live Preview */}
                                <div className="mt-4 p-4 border rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 relative overflow-hidden min-h-[100px]">
                                  <div 
                                    className="absolute inset-0 bg-white dark:bg-gray-900 backdrop-blur-[2px] flex items-center justify-center"
                                    style={{ opacity: field.value / 100 }}
                                  >
                                    <div className="text-center">
                                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">معاينة مباشرة</h3>
                                      <p className="text-sm text-gray-600 dark:text-gray-300">هذا مثال على كيفية ظهور المحتوى فوق الإعلان الخلفي</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Sponsor Logo (for background ads only) */}
                  {selectedAdType === 'background' && (
                    <FormField
                      control={form.control}
                      name="sponsorLogo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>شعار الراعي (اختياري)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com/logo.png" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Scheduling */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>تاريخ البداية (اختياري)</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              value={field.value ? field.value.toISOString().split('T')[0] : ''}
                              onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : undefined)}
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
                          <FormLabel>تاريخ النهاية (اختياري)</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              value={field.value ? field.value.toISOString().split('T')[0] : ''}
                              onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Admin Notes */}
                  <FormField
                    control={form.control}
                    name="adminNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ملاحظات إدارية (اختياري)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="ملاحظات خاصة بهذا الإعلان..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Active Toggle */}
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">حالة الإعلان</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            {field.value ? "الإعلان نشط" : "الإعلان متوقف"}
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

                  <div className="flex justify-end space-x-2 space-x-reverse">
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
                      className="bg-[#EC4E20] hover:bg-[#d63b15]"
                      disabled={createAdMutation.isPending || updateAdMutation.isPending}
                    >
                      {editingAd ? "تحديث الإعلان" : "إنشاء الإعلان"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="ads">الإعلانات</TabsTrigger>
            <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">إجمالي الإعلانات</CardTitle>
                  <Monitor className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{ads.length}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">الإعلانات النشطة</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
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
                  <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">معدل النقر</CardTitle>
                  <MousePointer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{avgCTR}%</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ads">
            <div className="space-y-4">
              <div className="grid gap-4">
                {ads.map((ad: AdBanner) => (
                  <Card key={ad.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 space-x-reverse">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <GripVertical className="h-4 w-4 text-gray-400" />
                            {ad.adType === 'top' && <Monitor className="h-8 w-8 text-blue-500" />}
                            {ad.adType === 'bottom' && <Monitor className="h-8 w-8 text-green-500" />}
                            {ad.adType === 'card' && <CreditCard className="h-8 w-8 text-orange-500" />}
                            {ad.adType === 'background' && <Layers className="h-8 w-8 text-purple-500" />}
                          </div>
                          
                          <div>
                            <h3 className="font-semibold">
                              {adTypeOptions.find(opt => opt.value === ad.adType)?.label}
                            </h3>
                            <p className="text-sm text-gray-500">
                              معرف الإعلان: {ad.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          {getStatusBadge(ad)}
                          
                          <Switch
                            checked={ad.isActive || false}
                            onCheckedChange={(checked) => 
                              toggleActiveMutation.mutate({ id: ad.id, isActive: checked })
                            }
                          />
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(ad)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteAdMutation.mutate(ad.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium">المشاهدات:</span>
                          <span className="mr-1">{ad.impressions || 0}</span>
                        </div>
                        <div>
                          <span className="font-medium">النقرات:</span>
                          <span className="mr-1">{ad.clicks || 0}</span>
                        </div>
                        <div>
                          <span className="font-medium">معدل النقر:</span>
                          <span className="mr-1">
                            {ad.impressions && ad.impressions > 0 
                              ? ((ad.clicks || 0) / ad.impressions * 100).toFixed(2) 
                              : "0.00"}%
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">تم الإنشاء:</span>
                          <span className="mr-1">{formatDate(ad.createdAt)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {ads.map((ad: AdBanner) => (
                <Card key={ad.id}>
                  <CardHeader>
                    <CardTitle className="text-base">
                      {adTypeOptions.find(opt => opt.value === ad.adType)?.label} - #{ad.id}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>المشاهدات:</span>
                        <span className="font-bold">{ad.impressions || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>النقرات:</span>
                        <span className="font-bold">{ad.clicks || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>معدل النقر:</span>
                        <span className="font-bold">
                          {ad.impressions && ad.impressions > 0 
                            ? ((ad.clicks || 0) / ad.impressions * 100).toFixed(2) 
                            : "0.00"}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminDashboard>
  );
}