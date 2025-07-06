import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Calendar, Eye, Tag, ArrowRight, Mail, User, Clock } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useState } from "react";

interface BlogPost {
  id: number;
  title: string;
  titleEn?: string;
  slug: string;
  excerpt: string;
  excerptEn?: string;
  featuredImage?: string;
  publishedAt: string;
  viewCount: number;
  readingTime: number;
  seoScore: number;
  category?: {
    name: string;
    nameEn?: string;
    slug: string;
  };
  tags: string[];
  author: {
    name: string;
    avatar?: string;
  };
}

interface BlogCategory {
  id: number;
  name: string;
  nameEn?: string;
  slug: string;
  postCount: number;
}

export default function ArabicBlogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [emailSubscription, setEmailSubscription] = useState("");

  const { data: posts, isLoading: postsLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/product-blog/posts"],
    retry: false,
  });

  const { data: categories } = useQuery<BlogCategory[]>({
    queryKey: ["/api/product-blog/categories"],
    retry: false,
  });

  const filteredPosts = posts?.filter(post => {
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || 
      post.category?.slug === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleEmailSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubscription.trim()) return;

    try {
      const response = await fetch("/api/blog/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: emailSubscription,
          subscriptionType: "newsletter",
          preferences: { language: "ar", topics: ["product-updates", "news"] }
        }),
      });

      if (response.ok) {
        setEmailSubscription("");
        alert("تم الاشتراك بنجاح! سنرسل لك آخر التحديثات.");
      } else {
        alert("حدث خطأ في الاشتراك. يرجى المحاولة مرة أخرى.");
      }
    } catch (error) {
      alert("حدث خطأ في الاشتراك. يرجى المحاولة مرة أخرى.");
    }
  };

  if (postsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800" dir="rtl">
      <Header />
      
      {/* Header Section */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              مدونة عصفور
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              آخر الأخبار والتحديثات من منصة عصفور لتجميع الأخبار العربية
            </p>
            
            {/* Email Subscription */}
            <div className="max-w-md mx-auto">
              <form onSubmit={handleEmailSubscription} className="flex gap-2">
                <Input
                  type="email"
                  placeholder="اشترك في النشرة الإخبارية"
                  value={emailSubscription}
                  onChange={(e) => setEmailSubscription(e.target.value)}
                  className="flex-1"
                  required
                />
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  <Mail className="w-4 h-4 ml-2" />
                  اشتراك
                </Button>
              </form>
              <p className="text-sm text-gray-500 mt-2">
                احصل على آخر التحديثات والمقالات مباشرة في بريدك الإلكتروني
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  البحث
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="ابحث في المقالات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  التصنيفات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button
                    variant={selectedCategory === "" ? "default" : "ghost"}
                    className="w-full justify-between"
                    onClick={() => setSelectedCategory("")}
                  >
                    جميع المقالات
                    <Badge variant="secondary">{posts?.length || 0}</Badge>
                  </Button>
                  {categories?.map((category) => (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.slug ? "default" : "ghost"}
                      className="w-full justify-between"
                      onClick={() => setSelectedCategory(category.slug)}
                    >
                      {category.name}
                      <Badge variant="secondary">{category.postCount}</Badge>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* SEO Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">إحصائيات SEO</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">إجمالي المقالات</span>
                    <span className="font-semibold">{posts?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">المقالات المنشورة</span>
                    <span className="font-semibold">{posts?.filter(p => p.publishedAt).length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">متوسط درجة SEO</span>
                    <span className="font-semibold">
                      {posts?.length ? Math.round(posts.reduce((acc, post) => acc + post.seoScore, 0) / posts.length) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {filteredPosts?.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    لا توجد مقالات
                  </h3>
                  <p className="text-gray-500">
                    لم يتم العثور على مقالات تطابق معايير البحث الخاصة بك.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPosts?.map((post) => (
                  <Card key={post.id} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
                    <div className="relative overflow-hidden">
                      {post.featuredImage ? (
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                          onError={(e) => {
                            console.error('Image failed to load:', post.featuredImage);
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                          <div className="text-center text-gray-500 dark:text-gray-400">
                            <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 dark:bg-gray-600 rounded-lg flex items-center justify-center">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="text-sm">صورة المقال</p>
                          </div>
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <Badge 
                          variant="secondary" 
                          className={`${post.seoScore >= 80 ? 'bg-green-500' : post.seoScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'} text-white`}
                        >
                          SEO: {post.seoScore}%
                        </Badge>
                      </div>
                    </div>
                    
                    <CardHeader>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(post.publishedAt).toLocaleDateString('en-GB')}</span>
                        <Clock className="w-4 h-4 mr-2" />
                        <span>{post.readingTime} دقائق قراءة</span>
                      </div>
                      
                      <CardTitle className="text-xl leading-tight hover:text-blue-600 transition-colors">
                        <Link href={`/blog/${post.slug}`}>
                          {post.title}
                        </Link>
                      </CardTitle>
                      
                      {post.category && (
                        <Badge variant="outline" className="w-fit">
                          {post.category.name}
                        </Badge>
                      )}
                    </CardHeader>
                    
                    <CardContent>
                      <CardDescription className="text-base mb-4 leading-relaxed">
                        {post.excerpt}
                      </CardDescription>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            <span>{post.viewCount}</span>
                          </div>
                          {post.author && (
                            <div className="flex items-center gap-1">
                              <User className="w-4 h-4" />
                              <span>{post.author.name}</span>
                            </div>
                          )}
                        </div>
                        
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/blog/${post.slug}`}>
                            اقرأ المزيد
                            <ArrowRight className="w-4 h-4 mr-2" />
                          </Link>
                        </Button>
                      </div>
                      
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {post.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}