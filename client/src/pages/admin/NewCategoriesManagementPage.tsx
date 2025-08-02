import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { 
  Plus, Edit, Trash2, Eye, EyeOff, Settings, FolderOpen, 
  Search, ChevronDown, Globe 
} from "lucide-react";

export default function NewCategoriesManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showEditCategoryModal, setShowEditCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  
  const [categoryForm, setCategoryForm] = useState({
    name: '',           // English name
    nameAr: '',         // Arabic name
    description: '',
    icon: 'FolderOpen',
    color: '#3B82F6'
  });

  // Fetch all categories
  const { data: allCategories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ["/api/admin/all-categories"],
    queryFn: () => fetch("/api/admin/all-categories").then(res => res.json())
  });

  // Filter only categories (not countries)
  const categories = Array.isArray(allCategories) ? 
    allCategories.filter((item: any) => item.type === 'category') : [];

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData: any) => {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData)
      });
      if (!response.ok) throw new Error('Failed to create category');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-categories"] });
      setShowAddCategoryModal(false);
      setCategoryForm({ name: '', nameAr: '', description: '', icon: 'FolderOpen', color: '#3B82F6' });
      toast({ title: "تم إنشاء التصنيف بنجاح", variant: "default" });
    },
    onError: (error) => {
      toast({ title: "خطأ في إنشاء التصنيف", description: error.message, variant: "destructive" });
    }
  });

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update category');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-categories"] });
      setShowEditCategoryModal(false);
      setEditingCategory(null);
      toast({ title: "تم تحديث التصنيف بنجاح", variant: "default" });
    },
    onError: (error) => {
      toast({ title: "خطأ في تحديث التصنيف", description: error.message, variant: "destructive" });
    }
  });

  // Delete category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (categoryId: string) => {
      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete category');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-categories"] });
      toast({ title: "تم حذف التصنيف بنجاح", variant: "default" });
    },
    onError: (error) => {
      toast({ title: "خطأ في حذف التصنيف", description: error.message, variant: "destructive" });
    }
  });

  const handleAddCategory = () => {
    if (!categoryForm.name.trim() || !categoryForm.nameAr.trim()) {
      toast({ title: "يرجى إدخال اسم التصنيف بالإنجليزية والعربية", variant: "destructive" });
      return;
    }
    createCategoryMutation.mutate(categoryForm);
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      nameAr: category.nameAr || '',
      description: category.description || '',
      icon: category.icon || 'FolderOpen',
      color: category.color || '#3B82F6'
    });
    setShowEditCategoryModal(true);
  };

  const handleUpdateCategory = () => {
    if (!editingCategory || !categoryForm.name.trim() || !categoryForm.nameAr.trim()) {
      toast({ title: "يرجى إدخال اسم التصنيف بالإنجليزية والعربية", variant: "destructive" });
      return;
    }
    updateCategoryMutation.mutate({ id: editingCategory.id, data: categoryForm });
  };

  const handleDeleteCategory = (categoryId: string, categoryName: string) => {
    if (confirm(`هل أنت متأكد من حذف التصنيف "${categoryName}"؟`)) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FolderOpen className="h-8 w-8 text-[#EC4E20]" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">إدارة التصنيفات</h1>
              <p className="text-gray-600 dark:text-gray-400">إدارة تصنيفات الأخبار والمحتوى</p>
            </div>
          </div>
          
          <Dialog open={showAddCategoryModal} onOpenChange={setShowAddCategoryModal}>
            <DialogTrigger asChild>
              <Button className="bg-[#EC4E20] hover:bg-[#d63d15] text-white">
                <Plus className="h-4 w-4 ml-2" />
                إضافة تصنيف جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة تصنيف جديد</DialogTitle>
                <DialogDescription>
                  إنشاء تصنيف جديد لتنظيم المحتوى
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">الاسم بالإنجليزية *</Label>
                  <Input
                    id="name"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Example: Business"
                  />
                </div>
                <div>
                  <Label htmlFor="nameAr">الاسم بالعربية *</Label>
                  <Input
                    id="nameAr"
                    value={categoryForm.nameAr}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                    placeholder="مثال: أعمال"
                  />
                </div>
                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Input
                    id="description"
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="وصف التصنيف (اختياري)"
                  />
                </div>
                <div>
                  <Label htmlFor="color">اللون</Label>
                  <Input
                    id="color"
                    type="color"
                    value={categoryForm.color}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, color: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddCategoryModal(false)}>
                  إلغاء
                </Button>
                <Button 
                  onClick={handleAddCategory}
                  disabled={createCategoryMutation.isPending}
                  className="bg-[#EC4E20] hover:bg-[#d63d15]"
                >
                  {createCategoryMutation.isPending ? "جاري الإنشاء..." : "إنشاء التصنيف"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي التصنيفات</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#EC4E20]">{categories.length}</div>
              <p className="text-xs text-muted-foreground">تصنيف نشط</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات النشطة</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {categories.filter((cat: any) => cat.isActive !== false).length}
              </div>
              <p className="text-xs text-muted-foreground">تصنيف مفعل</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات المعطلة</CardTitle>
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {categories.filter((cat: any) => cat.isActive === false).length}
              </div>
              <p className="text-xs text-muted-foreground">تصنيف معطل</p>
            </CardContent>
          </Card>
        </div>

        {/* Categories List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              جميع التصنيفات
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingCategories ? (
              <div className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-4 border-[#EC4E20] border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-600 mt-2">جاري التحميل...</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="text-center py-8">
                <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">لا توجد تصنيفات. قم بإضافة التصنيف الأول!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {categories.map((category: any) => (
                  <div key={category.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category.color || '#3B82F6' }}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {category.name}
                          </span>
                          {category.nameAr && (
                            <span className="text-sm text-gray-500">({category.nameAr})</span>
                          )}
                          <Badge variant="secondary" className="text-xs">تصنيف</Badge>
                        </div>
                        {category.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCategory(category)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const previewUrl = `/category/${category.nameEn?.toLowerCase() || category.name}`;
                          window.open(previewUrl, '_blank');
                        }}
                        className="text-green-600 hover:text-green-800"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCategory(category.id, category.name)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Category Dialog */}
        <Dialog open={showEditCategoryModal} onOpenChange={setShowEditCategoryModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل التصنيف</DialogTitle>
              <DialogDescription>
                تحديث بيانات التصنيف "{editingCategory?.name}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">الاسم بالإنجليزية *</Label>
                <Input
                  id="edit-name"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Example: Business"
                />
              </div>
              <div>
                <Label htmlFor="edit-nameAr">الاسم بالعربية *</Label>
                <Input
                  id="edit-nameAr"
                  value={categoryForm.nameAr}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                  placeholder="مثال: أعمال"
                />
              </div>
              <div>
                <Label htmlFor="edit-description">الوصف</Label>
                <Input
                  id="edit-description"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="وصف التصنيف (اختياري)"
                />
              </div>
              <div>
                <Label htmlFor="edit-color">اللون</Label>
                <Input
                  id="edit-color"
                  type="color"
                  value={categoryForm.color}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, color: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditCategoryModal(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleUpdateCategory}
                disabled={updateCategoryMutation.isPending}
                className="bg-[#EC4E20] hover:bg-[#d63d15]"
              >
                {updateCategoryMutation.isPending ? "جاري التحديث..." : "تحديث التصنيف"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminDashboard>
  );
}