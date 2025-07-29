import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Beaker, 
  Star, 
  Users, 
  Eye,
  Settings,
  BarChart3
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const experimentSchema = z.object({
  name: z.string().min(1, "اسم التجربة مطلوب"),
  nameAr: z.string().min(1, "الاسم العربي مطلوب"),
  description: z.string().min(1, "الوصف مطلوب"),
  descriptionAr: z.string().min(1, "الوصف العربي مطلوب"),
  category: z.string().min(1, "الفئة مطلوبة"),
  categoryAr: z.string().min(1, "الفئة العربية مطلوبة"),
  status: z.enum(['alpha', 'beta', 'stable']),
  icon: z.string().min(1, "الأيقونة مطلوبة"),
  route: z.string().min(1, "المسار مطلوب"),
  isActive: z.boolean(),
  requiresAuth: z.boolean(),
  features: z.string()
});

type ExperimentFormData = z.infer<typeof experimentSchema>;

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

export function ExperimentsManagementPage() {
  const queryClient = useQueryClient();
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const form = useForm<ExperimentFormData>({
    resolver: zodResolver(experimentSchema),
    defaultValues: {
      name: "",
      nameAr: "",
      description: "",
      descriptionAr: "",
      category: "",
      categoryAr: "",
      status: "alpha",
      icon: "🧪",
      route: "",
      isActive: true,
      requiresAuth: false,
      features: ""
    }
  });

  // Fetch experiments
  const { data: experiments = [], isLoading } = useQuery({
    queryKey: ['/api/experiments'],
  });

  // Fetch experiment categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/experiments/categories'],
  });

  // Create experiment mutation
  const createExperimentMutation = useMutation({
    mutationFn: (data: ExperimentFormData) => {
      const payload = {
        ...data,
        features: data.features.split(',').map(f => f.trim()).filter(f => f)
      };
      return apiRequest('/api/admin/experiments', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/experiments'] });
      setShowDialog(false);
      form.reset();
      setSelectedExperiment(null);
    }
  });

  // Update experiment mutation
  const updateExperimentMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ExperimentFormData }) => {
      const payload = {
        ...data,
        features: data.features.split(',').map(f => f.trim()).filter(f => f)
      };
      return apiRequest(`/api/admin/experiments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/experiments'] });
      setShowDialog(false);
      form.reset();
      setSelectedExperiment(null);
    }
  });

  // Delete experiment mutation
  const deleteExperimentMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/experiments/${id}`, {
      method: 'DELETE'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/experiments'] });
    }
  });

  const openExperimentDialog = (experiment?: Experiment) => {
    if (experiment) {
      setSelectedExperiment(experiment);
      form.reset({
        name: experiment.name,
        nameAr: experiment.nameAr,
        description: experiment.description,
        descriptionAr: experiment.descriptionAr,
        category: experiment.category,
        categoryAr: experiment.categoryAr,
        status: experiment.status,
        icon: experiment.icon,
        route: experiment.route,
        isActive: experiment.isActive,
        requiresAuth: experiment.requiresAuth,
        features: experiment.features.join(', ')
      });
    } else {
      setSelectedExperiment(null);
      form.reset();
    }
    setShowDialog(true);
  };

  const onSubmit = (data: ExperimentFormData) => {
    if (selectedExperiment) {
      updateExperimentMutation.mutate({ id: selectedExperiment.id, data });
    } else {
      createExperimentMutation.mutate(data);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'alpha': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'beta': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'stable': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <AdminDashboard>
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EC4E20]"></div>
        </div>
      </AdminDashboard>
    );
  }

  return (
    <AdminDashboard>
      <div className="space-y-6" dir="rtl">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة التجارب</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              إدارة التجارب والميزات التجريبية للمنصة
            </p>
          </div>
          <Button 
            onClick={() => openExperimentDialog()} 
            className="bg-[#EC4E20] hover:bg-[#EC4E20]/90 text-white"
          >
            <Plus className="h-4 w-4 ml-2" />
            تجربة جديدة
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Beaker className="h-8 w-8 text-[#EC4E20]" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">إجمالي التجارب</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{experiments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-green-600" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">التجارب النشطة</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {experiments.filter((exp: Experiment) => exp.isActive).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">إجمالي المستخدمين</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {experiments.reduce((total: number, exp: Experiment) => total + exp.userCount, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-600" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">متوسط التقييم</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {experiments.length > 0 ? 
                      (experiments.reduce((total: number, exp: Experiment) => total + parseFloat(exp.averageRating), 0) / experiments.length).toFixed(1) 
                      : '0.0'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Experiments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {experiments.map((experiment: Experiment) => (
            <Card key={experiment.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-reverse space-x-2">
                    <div className="w-8 h-8 flex items-center justify-center text-lg">
                      {experiment.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg text-gray-900 dark:text-white">
                        {experiment.nameAr}
                      </CardTitle>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {experiment.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <Badge className={getStatusColor(experiment.status)}>
                      {experiment.status === 'alpha' ? 'ألفا' : 
                       experiment.status === 'beta' ? 'بيتا' : 'مستقر'}
                    </Badge>
                    <Badge variant={experiment.isActive ? "default" : "secondary"} className="text-xs">
                      {experiment.isActive ? 'نشط' : 'غير نشط'}
                    </Badge>
                    {experiment.requiresAuth && (
                      <Badge variant="outline" className="text-xs">
                        يتطلب تسجيل الدخول
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                  {experiment.descriptionAr}
                </p>
                
                {/* Statistics */}
                <div className="flex justify-between items-center mb-3 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <Star className="h-3 w-3 ml-1" />
                    {experiment.averageRating} ({experiment.totalRatings})
                  </div>
                  <div className="flex items-center">
                    <Users className="h-3 w-3 ml-1" />
                    {experiment.userCount.toLocaleString()}
                  </div>
                </div>

                {/* Features */}
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">الميزات:</p>
                  <div className="flex flex-wrap gap-1">
                    {experiment.features.slice(0, 3).map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {experiment.features.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{experiment.features.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center">
                  <div className="flex space-x-reverse space-x-2">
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
                      onClick={() => deleteExperimentMutation.mutate(experiment.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {experiment.categoryAr}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">
                {selectedExperiment ? 'تعديل التجربة' : 'إضافة تجربة جديدة'}
              </DialogTitle>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nameAr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الاسم العربي</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الاسم الإنجليزي</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="categoryAr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الفئة العربية</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الفئة الإنجليزية</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="descriptionAr"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-right">الوصف العربي</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="text-right min-h-[100px]" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-right">الوصف الإنجليزي</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="text-right min-h-[100px]" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الحالة</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="text-right">
                              <SelectValue placeholder="اختر الحالة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="alpha">ألفا</SelectItem>
                            <SelectItem value="beta">بيتا</SelectItem>
                            <SelectItem value="stable">مستقر</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="icon"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">الأيقونة</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" placeholder="🧪" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="route"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-right">المسار</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" placeholder="/experiments/example" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="features"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-right">الميزات (مفصولة بفواصل)</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="text-right" placeholder="ميزة 1, ميزة 2, ميزة 3" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center space-x-reverse space-x-4">
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-reverse space-x-2">
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="text-right">نشط</FormLabel>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="requiresAuth"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-reverse space-x-2">
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="text-right">يتطلب تسجيل الدخول</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end space-x-reverse space-x-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowDialog(false)}
                  >
                    إلغاء
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#EC4E20] hover:bg-[#EC4E20]/90"
                    disabled={createExperimentMutation.isPending || updateExperimentMutation.isPending}
                  >
                    {selectedExperiment ? 'تحديث' : 'إنشاء'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminDashboard>
  );
}