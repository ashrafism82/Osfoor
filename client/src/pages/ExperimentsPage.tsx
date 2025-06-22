import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Search, 
  Star, 
  Users, 
  ChevronRight, 
  Filter,
  Lightbulb,
  Zap,
  Brain,
  Eye,
  BarChart3,
  UserPlus,
  MessageSquare,
  ThumbsUp,
  AlertTriangle,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

interface Experiment {
  id: number;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  category: string;
  categoryAr: string;
  status: "alpha" | "beta" | "stable";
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

interface ExperimentCategory {
  id: string;
  name: string;
  nameAr: string;
  count: number;
}

interface RatingFormData {
  rating: number;
  comment: string;
}

interface FeedbackFormData {
  feedbackType: string;
  title: string;
  description: string;
  priority: string;
}

export default function ExperimentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [ratingForm, setRatingForm] = useState<RatingFormData>({ rating: 5, comment: "" });
  const [feedbackForm, setFeedbackForm] = useState<FeedbackFormData>({
    feedbackType: "general",
    title: "",
    description: "",
    priority: "medium"
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: experiments, isLoading: experimentsLoading } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments", { category: selectedCategory, status: selectedStatus }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      if (selectedStatus !== "all") params.append("status", selectedStatus);
      
      const response = await fetch(`/api/experiments?${params}`);
      if (!response.ok) throw new Error("Failed to fetch experiments");
      return response.json();
    },
  });

  const { data: categories } = useQuery<ExperimentCategory[]>({
    queryKey: ["/api/experiments/categories"],
    queryFn: async () => {
      const response = await fetch("/api/experiments/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const ratingMutation = useMutation({
    mutationFn: async ({ experimentId, ...data }: { experimentId: number } & RatingFormData) => {
      const response = await fetch(`/api/experiments/${experimentId}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit rating");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم إرسال التقييم",
        description: "شكراً لك على تقييمك، سيساعدنا في تحسين التجربة",
      });
      setShowRatingForm(false);
      setRatingForm({ rating: 5, comment: "" });
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إرسال التقييم",
        variant: "destructive",
      });
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ experimentId, ...data }: { experimentId: number } & FeedbackFormData) => {
      const response = await fetch(`/api/experiments/${experimentId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit feedback");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم إرسال الملاحظات",
        description: "شكراً لك على ملاحظاتك، سنأخذها في الاعتبار",
      });
      setShowFeedbackForm(false);
      setFeedbackForm({
        feedbackType: "general",
        title: "",
        description: "",
        priority: "medium"
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إرسال الملاحظات",
        variant: "destructive",
      });
    },
  });

  const filteredExperiments = experiments?.filter(exp => {
    const matchesSearch = !searchQuery || 
      exp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.nameAr.includes(searchQuery) ||
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.descriptionAr.includes(searchQuery);
    
    return matchesSearch;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "alpha": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "beta": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "stable": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "ai tools": return <Brain className="w-5 h-5" />;
      case "reading experience": return <Eye className="w-5 h-5" />;
      case "data visualization": return <BarChart3 className="w-5 h-5" />;
      case "personalization": return <UserPlus className="w-5 h-5" />;
      case "collaboration": return <Users className="w-5 h-5" />;
      default: return <Lightbulb className="w-5 h-5" />;
    }
  };

  const handleTryExperiment = (experiment: Experiment) => {
    if (experiment.requiresAuth) {
      toast({
        title: "يتطلب تسجيل الدخول",
        description: "يرجى تسجيل الدخول لتجربة هذه الميزة",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "قريباً",
      description: "هذه الميزة ستكون متاحة قريباً",
    });
  };

  const handleRatingSubmit = () => {
    if (!selectedExperiment) return;
    
    ratingMutation.mutate({
      experimentId: selectedExperiment.id,
      ...ratingForm
    });
  };

  const handleFeedbackSubmit = () => {
    if (!selectedExperiment) return;
    
    feedbackMutation.mutate({
      experimentId: selectedExperiment.id,
      ...feedbackForm
    });
  };

  if (experimentsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-8">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900" dir="rtl">
      <Header onOpenAuth={() => {}} />
      
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
              <Lightbulb className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            مختبر أسفور للتجارب
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            اكتشف أحدث الميزات التجريبية في مجال الصحافة والأخبار. جرب تقنيات الذكاء الاصطناعي المتطورة وأدوات القراءة المبتكرة قبل إطلاقها رسمياً.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>تجارب حية</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>مجتمع المطورين</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span>ملاحظاتك مهمة</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              تصفية التجارب
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="ابحث عن تجربة..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الفئات</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.nameAr} ({category.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-full md:w-32">
                  <SelectValue placeholder="الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="alpha">ألفا</SelectItem>
                  <SelectItem value="beta">بيتا</SelectItem>
                  <SelectItem value="stable">مستقر</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Experiments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredExperiments?.map((experiment) => (
            <Card key={experiment.id} className="hover:shadow-lg transition-shadow duration-200 cursor-pointer group">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{experiment.icon}</div>
                    <div>
                      <CardTitle className="text-lg">{experiment.nameAr}</CardTitle>
                      <CardDescription className="text-sm text-gray-500">
                        {experiment.name}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={getStatusBadgeColor(experiment.status)}>
                    {experiment.status === "alpha" ? "ألفا" : 
                     experiment.status === "beta" ? "بيتا" : "مستقر"}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm leading-relaxed">
                  {experiment.descriptionAr}
                </p>
                
                <div className="flex items-center gap-2 mb-4">
                  {getCategoryIcon(experiment.category)}
                  <span className="text-sm text-gray-500">{experiment.categoryAr}</span>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{experiment.averageRating}</span>
                    <span className="text-xs text-gray-500">({experiment.totalRatings})</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">{experiment.userCount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {experiment.features.slice(0, 3).map((feature, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                  {experiment.features.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{experiment.features.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleTryExperiment(experiment)}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    جرب الآن
                    <ChevronRight className="w-4 h-4 mr-2" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setSelectedExperiment(experiment);
                      setShowRatingForm(true);
                    }}
                  >
                    <Star className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setSelectedExperiment(experiment);
                      setShowFeedbackForm(true);
                    }}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>

                {experiment.requiresAuth && (
                  <div className="flex items-center gap-2 mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-md">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-xs text-amber-700 dark:text-amber-400">
                      يتطلب تسجيل الدخول
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
                <Info className="w-5 h-5" />
                كيف تعمل التجارب؟
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-700 dark:text-blue-300 text-sm">
                التجارب هي ميزات جديدة نعمل على تطويرها. يمكنك تجربتها وإعطائنا ملاحظاتك لمساعدتنا في تحسينها قبل الإطلاق الرسمي.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-300">
                <ThumbsUp className="w-5 h-5" />
                ملاحظاتك مهمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-700 dark:text-green-300 text-sm">
                تقييماتك وملاحظاتك تساعدنا في تحسين الميزات وتطوير تجربة أفضل للمستخدمين. كل رأي له أهميته.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800 dark:text-purple-300">
                <Zap className="w-5 h-5" />
                كن جزءاً من المستقبل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-700 dark:text-purple-300 text-sm">
                انضم إلى مجتمع المبتكرين واكتشف مستقبل الصحافة الرقمية. جرب التقنيات الحديثة قبل الجميع.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Rating Modal */}
        {showRatingForm && selectedExperiment && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>تقييم التجربة</CardTitle>
                <CardDescription>{selectedExperiment.nameAr}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>التقييم</Label>
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRatingForm(prev => ({ ...prev, rating: star }))}
                        className="text-2xl transition-colors"
                      >
                        <Star 
                          className={`w-6 h-6 ${
                            star <= ratingForm.rating 
                              ? "text-yellow-500 fill-current" 
                              : "text-gray-300"
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <Label>تعليق (اختياري)</Label>
                  <Textarea
                    value={ratingForm.comment}
                    onChange={(e) => setRatingForm(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="شاركنا تجربتك..."
                    className="mt-2"
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={handleRatingSubmit}
                    disabled={ratingMutation.isPending}
                    className="flex-1"
                  >
                    {ratingMutation.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowRatingForm(false)}
                    className="flex-1"
                  >
                    إلغاء
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Feedback Modal */}
        {showFeedbackForm && selectedExperiment && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>إرسال ملاحظات</CardTitle>
                <CardDescription>{selectedExperiment.nameAr}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>نوع الملاحظة</Label>
                  <Select 
                    value={feedbackForm.feedbackType} 
                    onValueChange={(value) => setFeedbackForm(prev => ({ ...prev, feedbackType: value }))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bug">خطأ</SelectItem>
                      <SelectItem value="suggestion">اقتراح</SelectItem>
                      <SelectItem value="general">عام</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>العنوان</Label>
                  <Input
                    value={feedbackForm.title}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="عنوان موجز للملاحظة"
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label>التفاصيل</Label>
                  <Textarea
                    value={feedbackForm.description}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="اشرح ملاحظتك بالتفصيل..."
                    className="mt-2"
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={handleFeedbackSubmit}
                    disabled={feedbackMutation.isPending || !feedbackForm.title || !feedbackForm.description}
                    className="flex-1"
                  >
                    {feedbackMutation.isPending ? "جاري الإرسال..." : "إرسال الملاحظات"}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowFeedbackForm(false)}
                    className="flex-1"
                  >
                    إلغاء
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      </div>
      
      <Footer />
    </div>
  );
}