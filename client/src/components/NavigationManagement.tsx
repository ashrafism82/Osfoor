import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Plus, 
  Edit, 
  Trash2, 
  GripVertical, 
  ChevronDown, 
  ChevronRight, 
  Globe,
  Settings,
  Save,
  X,
  Eye,
  EyeOff,
  Link,
  Folder,
  FolderOpen
} from "lucide-react";
import { DndContext, DragEndEvent, closestCenter } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Define local types since schema might not be available yet
interface NavigationItem {
  id: number;
  name: string;
  nameAr: string;
  nameEn?: string | null;
  type: string;
  slug: string;
  path?: string | null;
  parentId?: number | null;
  sortOrder: number;
  isActive: boolean;
  isCollapsible: boolean;
  icon?: string | null;
  description?: string | null;
  categoryId?: number | null;
  countryId?: number | null;
  showInHeader: boolean;
  showInMobile: boolean;
  openInNewTab: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InsertNavigationItem {
  name: string;
  nameAr: string;
  nameEn?: string | null;
  type: string;
  slug: string;
  path?: string | null;
  parentId?: number | null;
  sortOrder?: number;
  isActive?: boolean;
  isCollapsible?: boolean;
  icon?: string | null;
  description?: string | null;
  categoryId?: number | null;
  countryId?: number | null;
  showInHeader?: boolean;
  showInMobile?: boolean;
  openInNewTab?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

interface NavigationItemWithChildren extends NavigationItem {
  children?: NavigationItemWithChildren[];
}

interface SortableItemProps {
  item: NavigationItemWithChildren;
  depth: number;
  onEdit: (item: NavigationItem) => void;
  onDelete: (id: number) => void;
  onToggleCollapse: (id: number) => void;
  collapsed: Set<number>;
}

function SortableItem({ item, depth, onEdit, onDelete, onToggleCollapse, collapsed }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id.toString(),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasChildren = item.children && item.children.length > 0;
  const isCollapsed = collapsed.has(item.id);

  return (
    <div ref={setNodeRef} style={style} className="w-full">
      <div 
        className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow"
        style={{ marginLeft: `${depth * 24}px` }}
      >
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab hover:cursor-grabbing p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
        >
          <GripVertical className="h-4 w-4" />
        </div>

        {/* Collapse/Expand Button */}
        {hasChildren && (
          <button
            onClick={() => onToggleCollapse(item.id)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        )}

        {/* Icon */}
        <div className="flex-shrink-0">
          {item.type === 'dropdown' ? (
            <Folder className="h-5 w-5 text-[#EC4E20]" />
          ) : item.type === 'page' ? (
            <Link className="h-5 w-5 text-blue-500" />
          ) : item.type === 'country' ? (
            <Globe className="h-5 w-5 text-green-500" />
          ) : (
            <Settings className="h-5 w-5 text-gray-500" />
          )}
        </div>

        {/* Item Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {item.nameAr}
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              ({item.name})
            </span>
            {!item.isActive && (
              <EyeOff className="h-4 w-4 text-gray-400" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
              {item.type}
            </span>
            {item.path && (
              <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {item.path}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(item)}
            className="p-2 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="تعديل"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-2 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="حذف"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Children */}
      {hasChildren && !isCollapsed && (
        <div className="mt-2 space-y-2">
          {item.children!.map((child) => (
            <SortableItem
              key={child.id}
              item={child}
              depth={depth + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleCollapse={onToggleCollapse}
              collapsed={collapsed}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface NavigationFormProps {
  item?: NavigationItem;
  onSave: (data: Partial<InsertNavigationItem>) => void;
  onCancel: () => void;
  categories: any[];
  countries: any[];
  parentItems: NavigationItem[];
}

function NavigationForm({ item, onSave, onCancel, categories, countries, parentItems }: NavigationFormProps) {
  const [formData, setFormData] = useState<Partial<InsertNavigationItem>>({
    name: item?.name || "",
    nameAr: item?.nameAr || "",
    nameEn: item?.nameEn || "",
    type: item?.type || "page",
    slug: item?.slug || "",
    path: item?.path || "",
    parentId: item?.parentId || null,
    sortOrder: item?.sortOrder || 0,
    isActive: item?.isActive ?? true,
    isCollapsible: item?.isCollapsible || false,
    icon: item?.icon || "",
    description: item?.description || "",
    categoryId: item?.categoryId || null,
    countryId: item?.countryId || null,
    showInHeader: item?.showInHeader ?? true,
    showInMobile: item?.showInMobile ?? true,
    openInNewTab: item?.openInNewTab || false,
    metaTitle: item?.metaTitle || "",
    metaDescription: item?.metaDescription || "",
  });

  // Auto-generate slug from nameEn
  useEffect(() => {
    if (formData.nameEn && !item) {
      const slug = formData.nameEn.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim();
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.nameEn, item]);

  // Auto-generate path based on type and slug
  useEffect(() => {
    if (formData.slug && formData.type && !item) {
      let path = '';
      switch (formData.type) {
        case 'category':
          path = `/category/${formData.slug}`;
          break;
        case 'country':
          path = `/country/${formData.slug}`;
          break;
        case 'page':
          path = `/${formData.slug}`;
          break;
        case 'dropdown':
          path = '#'; // Dropdown doesn't need a path
          break;
        default:
          path = `/${formData.slug}`;
      }
      setFormData(prev => ({ ...prev, path }));
    }
  }, [formData.slug, formData.type, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {item ? "تعديل عنصر التنقل" : "إضافة عنصر تنقل جديد"}
            </h2>
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الاسم بالعربية *
                </label>
                <input
                  type="text"
                  value={formData.nameAr}
                  onChange={(e) => setFormData(prev => ({ ...prev, nameAr: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الاسم بالإنجليزية *
                </label>
                <input
                  type="text"
                  value={formData.nameEn || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, nameEn: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الاسم التقني *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>

            {/* Type and Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  نوع العنصر *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                >
                  <option value="page">صفحة</option>
                  <option value="category">تصنيف</option>
                  <option value="country">دولة</option>
                  <option value="dropdown">قائمة منسدلة</option>
                  <option value="separator">فاصل</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  العنصر الأب
                </label>
                <select
                  value={formData.parentId || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentId: e.target.value ? parseInt(e.target.value) : null }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">بدون أب (عنصر رئيسي)</option>
                  {parentItems.filter(p => p.type === 'dropdown').map(parent => (
                    <option key={parent.id} value={parent.id}>
                      {parent.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* URL Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  الرابط المختصر (Slug)
                </label>
                <input
                  type="text"
                  value={formData.slug || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="my-page"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  المسار الكامل
                </label>
                <input
                  type="text"
                  value={formData.path || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, path: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="/my-page"
                />
              </div>
            </div>

            {/* Category/Country Links */}
            {formData.type === 'category' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ربط بتصنيف
                </label>
                <select
                  value={formData.categoryId || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value ? parseInt(e.target.value) : null }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">اختر تصنيف</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {formData.type === 'country' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ربط بدولة
                </label>
                <select
                  value={formData.countryId || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, countryId: e.target.value ? parseInt(e.target.value) : null }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">اختر دولة</option>
                  {countries.map(country => (
                    <option key={country.id} value={country.id}>
                      {country.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Settings */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isActive || false}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20] mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">نشط</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.showInHeader || false}
                  onChange={(e) => setFormData(prev => ({ ...prev, showInHeader: e.target.checked }))}
                  className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20] mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">في الهيدر</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.showInMobile || false}
                  onChange={(e) => setFormData(prev => ({ ...prev, showInMobile: e.target.checked }))}
                  className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20] mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">في الجوال</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.openInNewTab || false}
                  onChange={(e) => setFormData(prev => ({ ...prev, openInNewTab: e.target.checked }))}
                  className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20] mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">تبويب جديد</span>
              </label>
            </div>

            {/* Additional Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  أيقونة (Lucide)
                </label>
                <input
                  type="text"
                  value={formData.icon || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="home, user, settings"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ترتيب العرض
                </label>
                <input
                  type="number"
                  value={formData.sortOrder || 0}
                  onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                وصف مختصر
              </label>
              <textarea
                value={formData.description || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* SEO Fields */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">إعدادات SEO</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  عنوان الصفحة (Meta Title)
                </label>
                <input
                  type="text"
                  value={formData.metaTitle || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  maxLength={60}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  وصف الصفحة (Meta Description)
                </label>
                <textarea
                  value={formData.metaDescription || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, metaDescription: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  maxLength={160}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-[#EC4E20] hover:bg-[#FF9505] text-white rounded-lg transition-colors"
              >
                <Save className="h-4 w-4" />
                {item ? "حفظ التغييرات" : "إضافة عنصر"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function PagesManagement() {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const queryClient = useQueryClient();

  // Fetch navigation hierarchy for admin interface
  const { data: navigationItems = [], isLoading } = useQuery<NavigationItemWithChildren[]>({
    queryKey: ['/api/admin/navigation/hierarchy'],
    staleTime: 30000,
  });

  // Fetch categories and countries for form
  const { data: categories = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/categories'],
    staleTime: 300000,
  });

  const { data: countries = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/countries'],
    staleTime: 300000,
  });

  const { data: allNavigationItems = [] } = useQuery<NavigationItem[]>({
    queryKey: ['/api/admin/navigation'],
    staleTime: 30000,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: Partial<InsertNavigationItem>) => {
      const response = await fetch('/api/admin/navigation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create navigation item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation/hierarchy'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation'] });
      queryClient.invalidateQueries({ queryKey: ['/api/navigation/tree'] });
      setShowForm(false);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertNavigationItem> }) => {
      const response = await fetch(`/api/admin/navigation/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update navigation item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation/hierarchy'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation'] });
      queryClient.invalidateQueries({ queryKey: ['/api/navigation/tree'] });
      setShowForm(false);
      setEditingItem(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/navigation/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete navigation item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation/hierarchy'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation'] });
      queryClient.invalidateQueries({ queryKey: ['/api/navigation/tree'] });
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async (updates: { id: number; sortOrder: number; parentId?: number | null }[]) => {
      const response = await fetch('/api/admin/navigation/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });
      if (!response.ok) throw new Error('Failed to reorder navigation items');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation/hierarchy'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/navigation'] });
      queryClient.invalidateQueries({ queryKey: ['/api/navigation/tree'] });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    // For now, we'll implement simple reordering
    // In a full implementation, you'd need to handle the complex hierarchical reordering
    console.log('Drag end:', active.id, '->', over.id);
  };

  const handleEdit = (item: NavigationItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSave = (data: Partial<InsertNavigationItem>) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleToggleCollapse = (id: number) => {
    setCollapsed(prev => {
      const newCollapsed = new Set(prev);
      if (newCollapsed.has(id)) {
        newCollapsed.delete(id);
      } else {
        newCollapsed.add(id);
      }
      return newCollapsed;
    });
  };

  const getAllItemIds = (items: NavigationItemWithChildren[]): string[] => {
    const ids: string[] = [];
    const traverse = (items: NavigationItemWithChildren[]) => {
      items.forEach(item => {
        ids.push(item.id.toString());
        if (item.children) {
          traverse(item.children);
        }
      });
    };
    traverse(items);
    return ids;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">إدارة الصفحات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            إدارة شاملة لصفحات الموقع وعناصر التنقل في الهيدر والقوائم
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#EC4E20] hover:bg-[#FF9505] text-white rounded-lg transition-colors"
        >
          <Plus className="h-5 w-5" />
          إضافة عنصر جديد
        </button>
      </div>

      {navigationItems.length === 0 ? (
        <div className="text-center py-12">
          <Settings className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            لا توجد عناصر تنقل
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            ابدأ بإنشاء عناصر التنقل لهيكلة موقعك
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#EC4E20] hover:bg-[#FF9505] text-white rounded-lg transition-colors mx-auto"
          >
            <Plus className="h-5 w-5" />
            إضافة عنصر أول
          </button>
        </div>
      ) : (
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={getAllItemIds(navigationItems)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {navigationItems.map((item) => (
                <SortableItem
                  key={item.id}
                  item={item}
                  depth={0}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleCollapse={handleToggleCollapse}
                  collapsed={collapsed}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {showForm && (
        <NavigationForm
          item={editingItem || undefined}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
          categories={categories}
          countries={countries}
          parentItems={allNavigationItems}
        />
      )}
    </div>
  );
}