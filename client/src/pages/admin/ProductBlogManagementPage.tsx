import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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
  Folder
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
  seoScore: number;
  readabilityScore: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  searchImpressions: number;
  clicks: number;
  ctr: number;
  avgPosition: number;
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

interface BlogAnalytics {
  summary: {
    totalPosts: number;
    publishedPosts: number;
    draftPosts: number;
    totalCategories: number;
    totalTags: number;
    totalViews: number;
    totalImpressions: number;
    totalClicks: number;
    avgCTR: number;
  };
  topPosts: BlogPost[];
  recentPosts: BlogPost[];
}

const postFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().optional(),
  featuredImage: z.string().url().optional().or(z.literal("")),
  status: z.enum(["draft", "published", "archived"]),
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

export const ProductBlogManagementPage = () => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | null>(null);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'post' | 'category', id: number} | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  // Dialog handlers
  const openPostDialog = (post?: BlogPost) => {
    setSelectedPost(post || null);
    if (post) {
      postForm.reset({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt,
        featuredImage: post.featuredImage || "",
        status: post.status,
        categoryId: post.categoryId,
        tags: post.tags.join(', '),
        metaTitle: post.metaTitle || "",
        metaDescription: post.metaDescription || "",
        metaKeywords: post.metaKeywords || "",
        ogTitle: post.ogTitle || "",
        ogDescription: post.ogDescription || "",
        ogImage: post.ogImage || ""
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
        parentId: category.parentId,
        isActive: category.isActive
      });
    } else {
      categoryForm.reset();
    }
    setIsCategoryDialogOpen(true);
  };

  const openDeleteDialog = (type: 'post' | 'category', id: number) => {
    setDeleteTarget({ type, id });
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      if (deleteTarget.type === 'post') {
        deletePostMutation.mutate(deleteTarget.id);
      } else {
        deleteCategoryMutation.mutate(deleteTarget.id);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: "secondary",
      published: "default",
      archived: "outline"
    } as const;
    
    return <Badge variant={variants[status as keyof typeof variants]}>{status}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminDashboard>
      <div className="space-y-6 p-6 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة مدونة المنتج</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">إدارة مقالات المدونة والتصنيفات والتحليلات</p>
        </div>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          <TabsTrigger value="posts">المقالات</TabsTrigger>
          <TabsTrigger value="categories">التصنيفات</TabsTrigger>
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
                      {analytics.summary.publishedPosts} published, {analytics.summary.draftPosts} drafts
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Total Views</CardTitle>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.totalViews.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      Across all published posts
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Search Performance</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.avgCTR}%</div>
                    <p className="text-xs text-muted-foreground">
                      {analytics.summary.totalClicks} clicks from {analytics.summary.totalImpressions} impressions
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Categories & Tags</CardTitle>
                    <Folder className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.summary.totalCategories}</div>
                    <p className="text-xs text-muted-foreground">
                      Categories, {analytics.summary.totalTags} tags
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Top Posts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white">Top Performing Posts</CardTitle>
                    <CardDescription>Posts with highest view counts</CardDescription>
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
                            <p className="font-medium text-gray-900 dark:text-white">{post.viewCount} views</p>
                            <p className="text-sm text-muted-foreground">{post.readingTime} min read</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white">Recent Posts</CardTitle>
                    <CardDescription>Latest blog posts</CardDescription>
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Blog Posts</h2>
            <Button onClick={() => openPostDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {postsLoading ? (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">Loading posts...</div>
              ) : posts.length === 0 ? (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">No posts found</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b dark:border-gray-700">
                      <tr>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Title</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Status</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Category</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Views</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">SEO Score</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Published</th>
                        <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.map((post: BlogPost) => {
                        const category = categories.find((c: BlogCategory) => c.id === post.categoryId);
                        return (
                          <tr key={post.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                            <td className="p-4">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{post.title}</p>
                                <p className="text-sm text-muted-foreground truncate max-w-xs">{post.excerpt}</p>
                              </div>
                            </td>
                            <td className="p-4">{getStatusBadge(post.status)}</td>
                            <td className="p-4 text-gray-900 dark:text-white">{category?.name || 'Uncategorized'}</td>
                            <td className="p-4 text-gray-900 dark:text-white">{post.viewCount}</td>
                            <td className="p-4">
                              <div className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                  post.seoScore >= 80 ? 'bg-green-500' : 
                                  post.seoScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`} />
                                <span className="text-gray-900 dark:text-white">{post.seoScore}%</span>
                              </div>
                            </td>
                            <td className="p-4 text-gray-600 dark:text-gray-300">
                              {post.publishedAt ? formatDate(post.publishedAt) : 'Not published'}
                            </td>
                            <td className="p-4">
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h2>
            <Button onClick={() => openCategoryDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              New Category
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category: BlogCategory) => (
              <Card key={category.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900 dark:text-white">{category.name}</CardTitle>
                    <Badge variant={category.isActive ? "default" : "secondary"}>
                      {category.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  {category.description && (
                    <CardDescription>{category.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {category.postCount} posts
                    </span>
                    <div className="flex items-center space-x-2">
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

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Blog Settings</CardTitle>
              <CardDescription>Configure blog-wide settings and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">RSS Feed</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your blog RSS feed is available at:
                  </p>
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md">
                    <code className="text-sm text-gray-900 dark:text-white">/api/product-blog/rss</code>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">SEO Settings</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Average SEO Score: <span className="font-medium text-gray-900 dark:text-white">
                        {analytics?.summary ? Math.round(posts.reduce((sum: number, post: BlogPost) => sum + post.seoScore, 0) / posts.length) : 0}%
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Posts needing SEO improvement: <span className="font-medium text-gray-900 dark:text-white">
                        {posts.filter((post: BlogPost) => post.seoScore < 70).length}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Post Dialog */}
      <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {selectedPost ? 'Edit Post' : 'Create New Post'}
            </DialogTitle>
            <DialogDescription>
              {selectedPost ? 'Update the blog post details below.' : 'Fill in the details to create a new blog post.'}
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
                      <FormLabel className="text-gray-900 dark:text-white">Title *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Enter post title" />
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
                      <FormLabel className="text-gray-900 dark:text-white">Status</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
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
                    <FormLabel className="text-gray-900 dark:text-white">Excerpt</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Brief description of the post" rows={3} />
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
                    <FormLabel className="text-gray-900 dark:text-white">Content *</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Write your post content here (HTML supported)" 
                        rows={10}
                      />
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
                      <FormLabel className="text-gray-900 dark:text-white">Featured Image URL</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="https://example.com/image.jpg" />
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
                      <FormLabel className="text-gray-900 dark:text-white">Category</FormLabel>
                      <FormControl>
                        <Select 
                          value={field.value?.toString()} 
                          onValueChange={(value) => field.onChange(parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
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
                    <FormLabel className="text-gray-900 dark:text-white">Tags</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter tags separated by commas" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* SEO Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">SEO Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={postForm.control}
                    name="metaTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-900 dark:text-white">Meta Title</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="SEO title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={postForm.control}
                    name="metaKeywords"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-900 dark:text-white">Meta Keywords</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="keyword1, keyword2, keyword3" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={postForm.control}
                  name="metaDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">Meta Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="SEO description" rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={postForm.control}
                    name="ogTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-900 dark:text-white">Open Graph Title</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Social media title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={postForm.control}
                    name="ogImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-900 dark:text-white">Open Graph Image</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="https://example.com/og-image.jpg" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={postForm.control}
                  name="ogDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">Open Graph Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Social media description" rows={2} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsPostDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createPostMutation.isPending || updatePostMutation.isPending}
                >
                  {createPostMutation.isPending || updatePostMutation.isPending ? 'Saving...' : 
                   selectedPost ? 'Update Post' : 'Create Post'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {selectedCategory ? 'Edit Category' : 'Create New Category'}
            </DialogTitle>
            <DialogDescription>
              {selectedCategory ? 'Update the category details below.' : 'Fill in the details to create a new category.'}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...categoryForm}>
            <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
              <FormField
                control={categoryForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Name *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter category name" />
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
                    <FormLabel className="text-gray-900 dark:text-white">Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Category description" rows={3} />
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
                      <FormLabel className="text-base text-gray-900 dark:text-white">Active</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Whether this category is active and visible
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
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                >
                  {createCategoryMutation.isPending || updateCategoryMutation.isPending ? 'Saving...' : 
                   selectedCategory ? 'Update Category' : 'Create Category'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this {deleteTarget?.type}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deletePostMutation.isPending || deleteCategoryMutation.isPending}
            >
              {deletePostMutation.isPending || deleteCategoryMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </AdminDashboard>
  );
};