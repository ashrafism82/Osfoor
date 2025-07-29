import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  Users, 
  FileText,
  Tag,
  Folder,
  Beaker,
  Star,
  Activity,
  Settings
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  categoryId?: number;
  viewCount: number;
  readingTime: number;
  language: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number;
  postCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BlogTag {
  id: number;
  name: string;
  slug: string;
  postCount: number;
  createdAt: string;
}

interface Experiment {
  id: number;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  category: string;
  categoryAr: string;
  status: 'alpha' | 'beta' | 'stable';
  icon: string;
  route: string;
  isActive: boolean;
  requiresAuth: boolean;
  averageRating: string;
  totalRatings: number;
  userCount: number;
  features: string[];
  createdAt: string;
  updatedAt: string;
}

interface BlogAnalytics {
  summary: {
    totalPosts: number;
    publishedPosts: number;
    draftPosts: number;
    totalCategories: number;
    totalTags: number;
    totalViews: number;
  };
  topPosts: BlogPost[];
  recentPosts: BlogPost[];
}

const postFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().optional(),
  featuredImage: z.string().optional().or(z.literal("")),
  status: z.enum(["draft", "published", "archived"]).optional(),
  categoryId: z.number().optional(),
  tags: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional().or(z.literal(""))
});

const categoryFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  parentId: z.number().optional(),
  isActive: z.boolean()
});

const experimentFormSchema = z.object({
  name: z.string().min(1, "اسم التجربة مطلوب"),
  nameAr: z.string().min(1, "الاسم العربي مطلوب"),
  description: z.string().min(1, "الوصف مطلوب"),
  descriptionAr: z.string().min(1, "الوصف العربي مطلوب"),
  category: z.string().min(1, "التصنيف مطلوب"),
  categoryAr: z.string().min(1, "التصنيف العربي مطلوب"),
  status: z.enum(['alpha', 'beta', 'stable']).optional(),
  icon: z.string().min(1, "الأيقونة مطلوبة"),
  route: z.string().min(1, "المسار مطلوب"),
  isActive: z.boolean(),
  requiresAuth: z.boolean(),
  features: z.array(z.string()).default([])
});

export const ProductBlogManagementPage = () => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | null>(null);
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isExperimentDialogOpen, setIsExperimentDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'post' | 'category' | 'experiment', id: number} | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ReactQuill configuration with Arabic-friendly toolbar
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      [{ 'direction': 'rtl' }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['blockquote', 'code-block'],
      ['clean']
    ],
  };

  const quillFormats = [
    'header', 'direction',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet', 'indent',
    'align', 'link', 'image',
    'blockquote', 'code-block'
  ];

  // Image upload handler
  const handleImageUpload = async (file: File, onChange: (value: string) => void) => {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/product-blog/upload-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      const result = await response.json();
      onChange(result.imageUrl);
      toast({ title: "تم رفع الصورة بنجاح" });
    } catch (error) {
      console.error('Image upload error:', error);
      const errorMessage = error instanceof Error ? error.message : "حاول مرة أخرى";
      toast({ 
        title: "خطأ في رفع الصورة", 
        description: errorMessage.includes('File too large') ? "الملف كبير جداً. الحد الأقصى 20MB" : errorMessage,
        variant: "destructive" 
      });
    }
  };

  // Queries
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["/api/product-blog/posts"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/product-blog/posts");
      return response.json();
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/product-blog/categories"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/product-blog/categories");
      return response.json();
    }
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["/api/product-blog/tags"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/product-blog/tags");
      return response.json();
    }
  });

  const { data: analytics } = useQuery<BlogAnalytics>({
    queryKey: ["/api/product-blog/analytics"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/product-blog/analytics");
      return response.json();
    }
  });

  const { data: experiments = [], isLoading: experimentsLoading } = useQuery({
    queryKey: ["/api/experiments"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/experiments");
      return response.json();
    }
  });

  // Mutations
  const createPostMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/product-blog/posts", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/analytics"] });
      setIsPostDialogOpen(false);
      toast({ title: "تم إنشاء المقال بنجاح" });
    }
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PUT", `/api/product-blog/posts/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/analytics"] });
      setIsPostDialogOpen(false);
      toast({ title: "تم تحديث المقال بنجاح" });
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/product-blog/posts/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/analytics"] });
      setIsDeleteDialogOpen(false);
      toast({ title: "تم حذف المقال بنجاح" });
    }
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/product-blog/categories", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/categories"] });
      setIsCategoryDialogOpen(false);
      toast({ title: "تم إنشاء التصنيف بنجاح" });
    }
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PUT", `/api/product-blog/categories/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/categories"] });
      setIsCategoryDialogOpen(false);
      toast({ title: "تم تحديث التصنيف بنجاح" });
    }
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/product-blog/categories/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-blog/categories"] });
      setIsDeleteDialogOpen(false);
      toast({ title: "تم حذف التصنيف بنجاح" });
    }
  });

  // Experiments mutations
  const createExperimentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/experiments", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
      setIsExperimentDialogOpen(false);
      toast({ title: "تم إنشاء التجربة بنجاح" });
    }
  });

  const updateExperimentMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PUT", `/api/admin/experiments/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
      setIsExperimentDialogOpen(false);
      toast({ title: "تم تحديث التجربة بنجاح" });
    }
  });

  const deleteExperimentMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/admin/experiments/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
      setIsDeleteDialogOpen(false);
      toast({ title: "تم حذف التجربة بنجاح" });
    }
  });

  // Forms
  const postForm = useForm({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: "",
      content: "",
      excerpt: "",
      featuredImage: "",
      status: "draft" as const,
      categoryId: undefined,
      tags: "",
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: ""
    }
  });

  const categoryForm = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      description: "",
      parentId: undefined,
      isActive: true
    }
  });

  const experimentForm = useForm({
    resolver: zodResolver(experimentFormSchema),
    defaultValues: {
      name: "",
      nameAr: "",
      description: "",
      descriptionAr: "",
      category: "",
      categoryAr: "",
      status: "beta" as const,
      icon: "",
      route: "",
      isActive: true,
      requiresAuth: false,
      features: []
    }
  });

  // Handle form submissions
  const onPostSubmit = (data: any) => {
    const formattedData = {
      ...data,
      tags: data.tags ? data.tags.split(',').map((tag: string) => tag.trim()) : [],
      featuredImage: data.featuredImage || undefined,
      ogImage: data.ogImage || undefined
    };

    if (selectedPost) {
      updatePostMutation.mutate({ id: selectedPost.id, ...formattedData });
    } else {
      createPostMutation.mutate(formattedData);
    }
  };

  const onCategorySubmit = (data: any) => {
    if (selectedCategory) {
      updateCategoryMutation.mutate({ id: selectedCategory.id, ...data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  const onExperimentSubmit = (data: any) => {
    if (selectedExperiment) {
      updateExperimentMutation.mutate({ id: selectedExperiment.id, ...data });
    } else {
      createExperimentMutation.mutate(data);
    }
  };

  // Dialog handlers
  const openPostDialog = (post?: BlogPost) => {
    setSelectedPost(post || null);
    if (post) {
      postForm.reset({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt || "",
        featuredImage: post.featuredImage || "",
        status: post.status as "draft" | "published" | "archived",
        categoryId: post.categoryId || undefined,
        tags: post.tags.join(', ')
      });
    } else {
      postForm.reset();
    }
    setIsPostDialogOpen(true);
  };

  const openCategoryDialog = (category?: BlogCategory) => {
    setSelectedCategory(category || null);
    if (category) {
      categoryForm.reset({
        name: category.name,
        description: category.description || "",
        parentId: category.parentId || undefined,
        isActive: category.isActive
      });
    } else {
      categoryForm.reset();
    }
    setIsCategoryDialogOpen(true);
  };

  const openDeleteDialog = (type: 'post' | 'category' | 'experiment', id: number) => {
    setDeleteTarget({ type, id });
    setIsDeleteDialogOpen(true);
  };

  const openExperimentDialog = (experiment?: Experiment) => {
    if (experiment) {
      setSelectedExperiment(experiment);
      experimentForm.reset({
        name: experiment.name,
        nameAr: experiment.nameAr,
        description: experiment.description,
        descriptionAr: experiment.descriptionAr,
        category: experiment.category,
        categoryAr: experiment.categoryAr,
        status: experiment.status as 'alpha' | 'beta' | 'stable',
        icon: experiment.icon,
        route: experiment.route,
        isActive: experiment.isActive,
        requiresAuth: experiment.requiresAuth,
        features: experiment.features || []
      });
    } else {
      setSelectedExperiment(null);
      experimentForm.reset({
        name: "",
        nameAr: "",
        description: "",
        descriptionAr: "",
        category: "",
        categoryAr: "",
        status: "beta" as const,
        icon: "",
        route: "",
        isActive: true,
        requiresAuth: false,
        features: []
      });
    }
    setIsExperimentDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      if (deleteTarget.type === 'post') {
        deletePostMutation.mutate(deleteTarget.id);
      } else if (deleteTarget.type === 'category') {
        deleteCategoryMutation.mutate(deleteTarget.id);
      } else if (deleteTarget.type === 'experiment') {
        deleteExperimentMutation.mutate(deleteTarget.id);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: "secondary",
      published: "default",
      archived: "outline"
    } as const;
    
    const statusLabels = {
      draft: "مسودة",
      published: "منشور",
      archived: "مؤرشف"
    };
    
    return <Badge variant={variants[status as keyof typeof variants]}>{statusLabels[status as keyof typeof statusLabels] || status}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-AE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminDashboard>
      <div className="space-y-6 p-6 bg-white dark:bg-gray-900" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة مدونة المنتج</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">إدارة مقالات المدونة والتصنيفات والتحليلات</p>
        </div>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          <TabsTrigger value="posts">المقالات</TabsTrigger>
          <TabsTrigger value="categories">التصنيفات</TabsTrigger>
          <TabsTrigger value="experiments">التجارب</TabsTrigger>
          <TabsTrigger value="settings">الإعدادات</TabsTrigger>
        </TabsList>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          {analytics && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">إجمالي المقالات</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.totalPosts}</div>
                    <p className="text-xs text-muted-foreground">
                      {analytics.summary.publishedPosts} منشور، {analytics.summary.draftPosts} مسودة
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">إجمالي المشاهدات</CardTitle>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.totalViews.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      عبر جميع المقالات المنشورة
                    </p>
                  </CardContent>
                </Card>



                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">التصنيفات والعلامات</CardTitle>
                    <Folder className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.totalCategories}</div>
                    <p className="text-xs text-muted-foreground">
                      تصنيف، {analytics.summary.totalTags} علامة
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Top Posts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white">أفضل المنشورات أداءً</CardTitle>
                    <CardDescription>المنشورات ذات أعلى عدد مشاهدات</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.topPosts.map((post) => (
                        <div key={post.id} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white truncate">{post.title}</p>
                            <p className="text-sm text-muted-foreground">{getStatusBadge(post.status)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900 dark:text-white">{post.viewCount} مشاهدة</p>
                            <p className="text-sm text-muted-foreground">{post.readingTime} دقيقة قراءة</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white">المنشورات الأخيرة</CardTitle>
                    <CardDescription>أحدث منشورات المدونة</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.recentPosts.map((post) => (
                        <div key={post.id} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white truncate">{post.title}</p>
                            <p className="text-sm text-muted-foreground">{getStatusBadge(post.status)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">{formatDate(post.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Posts Tab */}
        <TabsContent value="posts" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">مقالات المدونة</h2>
            <Button onClick={() => openPostDialog()} className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white">
              <Plus className="h-4 w-4 ml-2" />
              مقال جديد
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {postsLoading ? (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">جاري تحميل المقالات...</div>
              ) : posts.length === 0 ? (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">لم يتم العثور على مقالات</div>
              ) : (
                <div className="overflow-x-auto" dir="rtl">
                  <table className="w-full">
                    <thead className="border-b dark:border-gray-700">
                      <tr>
                        <th className="text-right p-4 font-medium text-gray-900 dark:text-white">العنوان</th>
                        <th className="text-center p-4 font-medium text-gray-900 dark:text-white">الحالة</th>
                        <th className="text-center p-4 font-medium text-gray-900 dark:text-white">التصنيف</th>
                        <th className="text-center p-4 font-medium text-gray-900 dark:text-white">المشاهدات</th>
                        <th className="text-center p-4 font-medium text-gray-900 dark:text-white">تاريخ النشر</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.map((post: BlogPost) => {
                        const category = categories.find((c: BlogCategory) => c.id === post.categoryId);
                        return (
                          <tr key={post.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                            <td className="p-4 text-right">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{post.title}</p>
                                <p className="text-sm text-muted-foreground truncate max-w-xs">{post.excerpt}</p>
                              </div>
                            </td>
                            <td className="p-4 text-center">{getStatusBadge(post.status)}</td>
                            <td className="p-4 text-gray-900 dark:text-white text-center">{category?.name || 'غير مصنف'}</td>
                            <td className="p-4 text-gray-900 dark:text-white text-center">{post.viewCount}</td>
                            <td className="p-4 text-gray-600 dark:text-gray-300 text-center">
                              {post.publishedAt ? formatDate(post.publishedAt) : 'غير منشور'}
                            </td>
                            <td className="p-4 text-left">
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => openPostDialog(post)}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => openDeleteDialog('post', post.id)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">التصنيفات</h2>
            <Button onClick={() => openCategoryDialog()} className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white">
              <Plus className="h-4 w-4 ml-2" />
              تصنيف جديد
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category: BlogCategory) => (
              <Card key={category.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900 dark:text-white">{category.name}</CardTitle>
                    <Badge variant={category.isActive ? "default" : "secondary"}>
                      {category.isActive ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </div>
                  {category.description && (
                    <CardDescription>{category.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {category.postCount} مقال
                    </span>
                    <div className="flex items-center space-x-reverse space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openCategoryDialog(category)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openDeleteDialog('category', category.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Experiments Tab */}
        <TabsContent value="experiments" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">إدارة التجارب</h2>
            <Button 
              onClick={() => openExperimentDialog()} 
              className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white"
            >
              <Plus className="h-4 w-4 ml-2" />
              تجربة جديدة
            </Button>
          </div>

          {experimentsLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EC4E20]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {experiments.map((experiment: any) => (
                <Card key={experiment.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-reverse space-x-2">
                        <div className="w-8 h-8 bg-[#EC4E20] text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {experiment.icon || "🧪"}
                        </div>
                        <div>
                          <CardTitle className="text-lg text-gray-900 dark:text-white">{experiment.nameAr}</CardTitle>
                          <CardDescription className="text-sm text-gray-600 dark:text-gray-300">
                            {experiment.categoryAr}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge 
                        variant={experiment.status === 'stable' ? 'default' : experiment.status === 'beta' ? 'secondary' : 'outline'}
                        className="text-xs"
                      >
                        {experiment.status === 'stable' ? 'مستقر' : experiment.status === 'beta' ? 'تجريبي' : 'تطوير'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                      {experiment.descriptionAr}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-reverse space-x-2">
                        <Badge variant={experiment.isActive ? 'default' : 'secondary'} className="text-xs">
                          {experiment.isActive ? 'نشط' : 'غير نشط'}
                        </Badge>
                        {experiment.requiresAuth && (
                          <Badge variant="outline" className="text-xs">
                            يتطلب تسجيل الدخول
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-reverse space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => openExperimentDialog(experiment)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => openDeleteDialog('experiment', experiment.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">إعدادات المدونة</CardTitle>
              <CardDescription>تكوين إعدادات المدونة والتفضيلات العامة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">خدمة RSS</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    خدمة RSS للمدونة متاحة على:
                  </p>
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md">
                    <code className="text-sm text-gray-900 dark:text-white">/api/product-blog/rss</code>
                  </div>
                </div>
                

              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Post Dialog */}
      <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {selectedPost ? 'تعديل المقال' : 'إنشاء مقال جديد'}
            </DialogTitle>
            <DialogDescription>
              {selectedPost ? 'تحديث تفاصيل المقال أدناه.' : 'أدخل التفاصيل لإنشاء مقال جديد.'}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...postForm}>
            <form onSubmit={postForm.handleSubmit(onPostSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={postForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">العنوان *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="أدخل عنوان المقال" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={postForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الحالة</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">مسودة</SelectItem>
                            <SelectItem value="published">منشور</SelectItem>
                            <SelectItem value="archived">مؤرشف</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={postForm.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">الملخص</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="وصف مختصر للمقال" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={postForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">المحتوى *</FormLabel>
                    <FormControl>
                      <div className="border rounded-lg overflow-hidden">
                        <ReactQuill
                          theme="snow"
                          value={field.value}
                          onChange={field.onChange}
                          modules={quillModules}
                          formats={quillFormats}
                          placeholder="اكتب محتوى المقال هنا..."
                          style={{
                            minHeight: '300px',
                            direction: 'rtl'
                          }}
                          className="bg-white dark:bg-gray-800"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={postForm.control}
                  name="featuredImage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">تحديث الصورة</FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          <div 
                            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors cursor-pointer"
                            onClick={() => document.getElementById('photo-upload')?.click()}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.currentTarget.classList.add('border-[#EC4E20]', 'bg-orange-50', 'dark:bg-orange-900/20');
                            }}
                            onDragLeave={(e) => {
                              e.currentTarget.classList.remove('border-[#EC4E20]', 'bg-orange-50', 'dark:bg-orange-900/20');
                            }}
                            onDrop={async (e) => {
                              e.preventDefault();
                              e.currentTarget.classList.remove('border-[#EC4E20]', 'bg-orange-50', 'dark:bg-orange-900/20');
                              const file = e.dataTransfer.files[0];
                              if (file && file.type.startsWith('image/')) {
                                await handleImageUpload(file, field.onChange);
                              }
                            }}
                          >
                            <div className="flex flex-col items-center space-y-2">
                              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-300">
                                <span className="font-medium text-[#EC4E20] dark:text-[#EC4E20]">اضغط لاختيار صورة</span>
                                <span className="mx-2">أو</span>
                                <span>اسحب وأفلت هنا</span>
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                PNG, JPG, GIF حتى 20MB
                              </p>
                            </div>
                          </div>
                          
                          <input
                            id="photo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                await handleImageUpload(file, field.onChange);
                              }
                            }}
                          />
                          
                          {field.value && (
                            <div className="relative">
                              <img 
                                src={field.value} 
                                alt="معاينة الصورة" 
                                className="w-full max-w-xs h-48 object-cover rounded-lg border shadow-sm"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  field.onChange("");
                                  const input = document.getElementById('photo-upload') as HTMLInputElement;
                                  if (input) input.value = "";
                                }}
                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                              >
                                ×
                              </button>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={postForm.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">التصنيف</FormLabel>
                      <FormControl>
                        <Select 
                          value={field.value?.toString()} 
                          onValueChange={(value) => field.onChange(parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="اختر التصنيف" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category: BlogCategory) => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={postForm.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">العلامات</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="أدخل العلامات مفصولة بفواصل" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsPostDialogOpen(false)}
                >
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={createPostMutation.isPending || updatePostMutation.isPending}
                  className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white"
                >
                  {createPostMutation.isPending || updatePostMutation.isPending ? 'جاري الحفظ...' : 
                   selectedPost ? 'تحديث المقال' : 'إنشاء المقال'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {selectedCategory ? 'تعديل التصنيف' : 'إنشاء تصنيف جديد'}
            </DialogTitle>
            <DialogDescription>
              {selectedCategory ? 'تحديث تفاصيل التصنيف أدناه.' : 'أدخل التفاصيل لإنشاء تصنيف جديد.'}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...categoryForm}>
            <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
              <FormField
                control={categoryForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">الاسم *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="أدخل اسم التصنيف" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={categoryForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">الوصف</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="وصف التصنيف" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={categoryForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base text-gray-900 dark:text-white">نشط</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        ما إذا كان هذا التصنيف نشطاً ومرئياً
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

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCategoryDialogOpen(false)}
                >
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                  className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white"
                >
                  {createCategoryMutation.isPending || updateCategoryMutation.isPending ? 'جاري الحفظ...' : 
                   selectedCategory ? 'تحديث التصنيف' : 'إنشاء التصنيف'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Experiment Dialog */}
      <Dialog open={isExperimentDialogOpen} onOpenChange={setIsExperimentDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {selectedExperiment ? 'تعديل التجربة' : 'إنشاء تجربة جديدة'}
            </DialogTitle>
          </DialogHeader>
          <Form {...experimentForm}>
            <form onSubmit={experimentForm.handleSubmit(onExperimentSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={experimentForm.control}
                  name="nameAr"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الاسم بالعربية</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="اسم التجربة بالعربية" className="text-right" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={experimentForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الاسم بالإنجليزية</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Experiment name in English" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={experimentForm.control}
                  name="categoryAr"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الفئة بالعربية</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="فئة التجربة بالعربية" className="text-right" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={experimentForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الفئة بالإنجليزية</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Category in English" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={experimentForm.control}
                name="descriptionAr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">الوصف بالعربية</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="وصف التجربة بالعربية" rows={3} className="text-right" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={experimentForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">الوصف بالإنجليزية</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Description in English" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={experimentForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الحالة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الحالة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="development">تطوير</SelectItem>
                          <SelectItem value="beta">تجريبي</SelectItem>
                          <SelectItem value="stable">مستقر</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={experimentForm.control}
                  name="icon"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">الرمز</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="🧪" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={experimentForm.control}
                  name="route"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">المسار</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="/experiments/example" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={experimentForm.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base text-gray-900 dark:text-white">
                          تفعيل التجربة
                        </FormLabel>
                        <FormDescription>
                          تفعيل أو إلغاء تفعيل التجربة للمستخدمين
                        </FormDescription>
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

                <FormField
                  control={experimentForm.control}
                  name="requiresAuth"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base text-gray-900 dark:text-white">
                          يتطلب تسجيل الدخول
                        </FormLabel>
                        <FormDescription>
                          التجربة تتطلب تسجيل دخول المستخدم
                        </FormDescription>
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
              </div>

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsExperimentDialogOpen(false)}
                >
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={createExperimentMutation.isPending || updateExperimentMutation.isPending}
                  className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white"
                >
                  {createExperimentMutation.isPending || updateExperimentMutation.isPending ? 'جاري الحفظ...' : 
                   selectedExperiment ? 'تحديث التجربة' : 'إنشاء التجربة'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">تأكيد الحذف</DialogTitle>
            <DialogDescription>
              هل أنت متأكد من أنك تريد حذف هذا {deleteTarget?.type === 'post' ? 'المقال' : 'التصنيف'}؟ لا يمكن التراجع عن هذا الإجراء.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              إلغاء
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deletePostMutation.isPending || deleteCategoryMutation.isPending}
            >
              {deletePostMutation.isPending || deleteCategoryMutation.isPending ? 'جاري الحذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </AdminDashboard>
  );
};