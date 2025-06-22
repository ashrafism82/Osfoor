import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Eye, 
  Clock, 
  Target, 
  BarChart3, 
  Mail,
  FileText,
  Globe,
  Tag,
  Settings,
  Users
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BlogPost {
  id: number;
  title: string;
  titleEn?: string;
  slug: string;
  excerpt: string;
  excerptEn?: string;
  content: string;
  contentEn?: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  viewCount: number;
  readingTime: number;
  seoScore: number;
  focusKeyword?: string;
  metaTitle?: string;
  metaDescription?: string;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  tags: string[];
  searchImpressions: number;
  clicks: number;
  ctr: number;
  avgPosition: number;
}

interface BlogCategory {
  id: number;
  name: string;
  nameEn?: string;
  slug: string;
  postCount: number;
}

interface EmailSubscription {
  id: number;
  email: string;
  isActive: boolean;
  subscribedAt: string;
  subscriptionType: string;
}

export default function ArabicBlogManagementPage() {
  const [activeTab, setActiveTab] = useState("posts");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state for new/edit post
  const [formData, setFormData] = useState({
    title: "",
    titleEn: "",
    excerpt: "",
    excerptEn: "",
    content: "",
    contentEn: "",
    featuredImage: "",
    status: "draft" as const,
    categoryId: "",
    focusKeyword: "",
    metaTitle: "",
    metaDescription: "",
    tags: [] as string[],
  });

  const { data: posts, isLoading: postsLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/arabic-blog/posts"],
  });

  const { data: categories } = useQuery<BlogCategory[]>({
    queryKey: ["/api/arabic-blog/categories"],
  });

  const { data: subscribers } = useQuery<EmailSubscription[]>({
    queryKey: ["/api/arabic-blog/subscribers"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: any) => {
      const response = await fetch("/api/arabic-blog/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/arabic-blog/posts"] });
      toast({ title: "تم إنشاء المقال بنجاح" });
      resetForm();
    },
    onError: () => {
      toast({ title: "خطأ في إنشاء المقال", variant: "destructive" });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, ...postData }: any) => {
      const response = await fetch(`/api/arabic-blog/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!response.ok) throw new Error("Failed to update post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/arabic-blog/posts"] });
      toast({ title: "تم تحديث المقال بنجاح" });
      setIsEditing(false);
      setSelectedPost(null);
    },
    onError: () => {
      toast({ title: "خطأ في تحديث المقال", variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/arabic-blog/posts/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete post");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/arabic-blog/posts"] });
      toast({ title: "تم حذف المقال بنجاح" });
    },
    onError: () => {
      toast({ title: "خطأ في حذف المقال", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      titleEn: "",
      excerpt: "",
      excerptEn: "",
      content: "",
      contentEn: "",
      featuredImage: "",
      status: "draft",
      categoryId: "",
      focusKeyword: "",
      metaTitle: "",
      metaDescription: "",
      tags: [],
    });
    setIsEditing(false);
    setSelectedPost(null);
  };

  const handleEditPost = (post: BlogPost) => {
    setSelectedPost(post);
    setFormData({
      title: post.title,
      titleEn: post.titleEn || "",
      excerpt: post.excerpt,
      excerptEn: post.excerptEn || "",
      content: post.content,
      contentEn: post.contentEn || "",
      featuredImage: post.featuredImage || "",
      status: post.status,
      categoryId: post.category?.id.toString() || "",
      focusKeyword: post.focusKeyword || "",
      metaTitle: post.metaTitle || "",
      metaDescription: post.metaDescription || "",
      tags: post.tags,
    });
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && selectedPost) {
      updatePostMutation.mutate({ id: selectedPost.id, ...formData });
    } else {
      createPostMutation.mutate(formData);
    }
  };

  const filteredPosts = posts?.filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStats = {
    posts: posts?.length || 0,
    published: posts?.filter(p => p.status === 'published').length || 0,
    drafts: posts?.filter(p => p.status === 'draft').length || 0,
    subscribers: subscribers?.length || 0,
    avgSeoScore: posts?.length ? Math.round(posts.reduce((acc, post) => acc + post.seoScore, 0) / posts.length) : 0,
    totalViews: posts?.reduce((acc, post) => acc + post.viewCount, 0) || 0,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            إدارة المدونة العربية
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            إدارة المحتوى والمقالات مع أدوات SEO متقدمة
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي المقالات</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalStats.posts}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">المقالات المنشورة</p>
                  <p className="text-2xl font-bold text-green-600">{totalStats.published}</p>
                </div>
                <Globe className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">المشتركون</p>
                  <p className="text-2xl font-bold text-purple-600">{totalStats.subscribers}</p>
                </div>
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">متوسط SEO</p>
                  <p className="text-2xl font-bold text-orange-600">{totalStats.avgSeoScore}%</p>
                </div>
                <BarChart3 className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="posts">المقالات</TabsTrigger>
            <TabsTrigger value="create">إنشاء مقال</TabsTrigger>
            <TabsTrigger value="subscribers">المشتركون</TabsTrigger>
            <TabsTrigger value="seo">تحليل SEO</TabsTrigger>
          </TabsList>

          {/* Posts Management */}
          <TabsContent value="posts" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="relative w-96">
                <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="البحث في المقالات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
              <Button onClick={() => setActiveTab("create")}>
                <Plus className="w-4 h-4 ml-2" />
                مقال جديد
              </Button>
            </div>

            <div className="grid gap-6">
              {filteredPosts?.map((post) => (
                <Card key={post.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold">{post.title}</h3>
                          <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                            {post.status === 'published' ? 'منشور' : 'مسودة'}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={`${post.seoScore >= 80 ? 'border-green-500 text-green-700' : 
                              post.seoScore >= 60 ? 'border-yellow-500 text-yellow-700' : 
                              'border-red-500 text-red-700'}`}
                          >
                            SEO: {post.seoScore}%
                          </Badge>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-3">{post.excerpt}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {post.viewCount} مشاهدة
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {post.readingTime} دقائق
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="w-4 h-4" />
                            CTR: {post.ctr.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditPost(post)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => deletePostMutation.mutate(post.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Create/Edit Post */}
          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{isEditing ? 'تحرير المقال' : 'إنشاء مقال جديد'}</CardTitle>
                <CardDescription>
                  املأ التفاصيل أدناه لإنشاء مقال جديد مع تحسين SEO
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">العنوان (العربية)</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="عنوان المقال..."
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="titleEn">العنوان (الإنجليزية)</Label>
                        <Input
                          id="titleEn"
                          value={formData.titleEn}
                          onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                          placeholder="Article title..."
                        />
                      </div>

                      <div>
                        <Label htmlFor="excerpt">المقدمة</Label>
                        <Textarea
                          id="excerpt"
                          value={formData.excerpt}
                          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                          placeholder="مقدمة المقال..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label htmlFor="featuredImage">الصورة المميزة</Label>
                        <Input
                          id="featuredImage"
                          value={formData.featuredImage}
                          onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                          placeholder="رابط الصورة..."
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="status">الحالة</Label>
                        <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">مسودة</SelectItem>
                            <SelectItem value="published">منشور</SelectItem>
                            <SelectItem value="archived">مؤرشف</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="focusKeyword">الكلمة المفتاحية الرئيسية</Label>
                        <Input
                          id="focusKeyword"
                          value={formData.focusKeyword}
                          onChange={(e) => setFormData({ ...formData, focusKeyword: e.target.value })}
                          placeholder="الكلمة المفتاحية..."
                        />
                      </div>

                      <div>
                        <Label htmlFor="metaTitle">عنوان Meta</Label>
                        <Input
                          id="metaTitle"
                          value={formData.metaTitle}
                          onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                          placeholder="عنوان محرك البحث..."
                        />
                      </div>

                      <div>
                        <Label htmlFor="metaDescription">وصف Meta</Label>
                        <Textarea
                          id="metaDescription"
                          value={formData.metaDescription}
                          onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                          placeholder="وصف محرك البحث..."
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="content">المحتوى</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="محتوى المقال..."
                      rows={10}
                      required
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button type="submit" disabled={createPostMutation.isPending || updatePostMutation.isPending}>
                      {isEditing ? 'تحديث المقال' : 'إنشاء المقال'}
                    </Button>
                    {isEditing && (
                      <Button type="button" variant="outline" onClick={resetForm}>
                        إلغاء
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Subscribers */}
          <TabsContent value="subscribers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>مشتركو النشرة الإخبارية</CardTitle>
                <CardDescription>
                  إدارة المشتركين في النشرة الإخبارية للمدونة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {subscribers?.map((subscriber) => (
                    <div key={subscriber.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{subscriber.email}</p>
                        <p className="text-sm text-gray-500">
                          اشترك في: {new Date(subscriber.subscribedAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={subscriber.isActive ? 'default' : 'secondary'}>
                          {subscriber.isActive ? 'نشط' : 'غير نشط'}
                        </Badge>
                        <Switch checked={subscriber.isActive} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SEO Analytics */}
          <TabsContent value="seo" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>أداء SEO</CardTitle>
                  <CardDescription>تحليل أداء المقالات في محركات البحث</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {posts?.slice(0, 5).map((post) => (
                      <div key={post.id} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{post.title}</p>
                          <p className="text-xs text-gray-500">
                            {post.searchImpressions} انطباع • {post.clicks} نقرة
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium">الموقع: {post.avgPosition.toFixed(1)}</p>
                          <p className="text-xs text-gray-500">CTR: {post.ctr.toFixed(2)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>نصائح تحسين SEO</CardTitle>
                  <CardDescription>اقتراحات لتحسين ترتيب المقالات</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                        استخدم عناوين جذابة بطول 30-60 حرف
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        أضف وصف Meta بطول 120-160 حرف
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                      <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                        استخدم الكلمات المفتاحية في العنوان والمحتوى
                      </p>
                    </div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
                      <p className="text-sm font-medium text-purple-900 dark:text-purple-100">
                        أضف روابط داخلية وخارجية ذات صلة
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}