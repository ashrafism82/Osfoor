import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Network,
  Folder,
  FileText,
  Rss,
  Globe,
  Plus,
  Edit,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Settings,
  RotateCw
} from 'lucide-react';

interface TreeNode {
  id: string;
  type: 'category' | 'country' | 'subcategory' | 'feed';
  name: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  url?: string;
  isActive?: boolean;
  children?: TreeNode[];
  sortOrder?: number;
  parentId?: string | number;
  originalId?: number;
}

interface EditForm {
  type: 'subcategory' | 'feed';
  data: any;
}

export default function HierarchyTreePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [draggedNode, setDraggedNode] = useState<TreeNode | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  // Fetch data
  const { data: allCategories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/admin/all-categories'],
  });

  const { data: subcategories } = useQuery({
    queryKey: ['/api/subcategories'],
  });

  const { data: feeds } = useQuery({
    queryKey: ['/api/rss-feeds'],
  });

  // Build tree structure with topics first, then countries
  const buildTree = (): TreeNode[] => {
    if (!allCategories || !Array.isArray(allCategories)) return [];

    const tree: TreeNode[] = [];
    const topics: TreeNode[] = [];
    const countries: TreeNode[] = [];

    // Separate categories and countries
    allCategories.forEach((item: any) => {
      const node: TreeNode = {
        id: item.id,
        type: item.type,
        name: item.nameAr || item.name,
        nameAr: item.nameAr,
        nameEn: item.nameEn || item.name,
        originalId: item.originalId,
        children: []
      };

      // Add subcategories for this category/country
      if (Array.isArray(subcategories)) {
        const categorySubcategories = subcategories.filter((sub: any) => {
          if (item.type === 'category') {
            return sub.categoryId === item.originalId;
          } else if (item.type === 'country') {
            // Countries are now independent categories, check if categoryId matches country originalId
            return sub.categoryId === item.originalId;
          }
          return false;
        });

        // Sort subcategories by sortOrder
        categorySubcategories.sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));

        categorySubcategories.forEach((sub: any) => {
          const subNode: TreeNode = {
            id: `sub-${sub.id}`,
            type: 'subcategory',
            name: sub.nameAr || sub.name,
            nameAr: sub.nameAr,
            nameEn: sub.nameEn,
            description: sub.description,
            isActive: sub.isActive,
            sortOrder: sub.sortOrder,
            originalId: sub.id,
            parentId: item.originalId,
            children: []
          };

          // Add RSS feeds for this subcategory
          if (Array.isArray(feeds)) {
            const subcategoryFeeds = feeds.filter((feed: any) => feed.subcategoryId === sub.id);
            subcategoryFeeds.forEach((feed: any) => {
              const feedNode: TreeNode = {
                id: `feed-${feed.id}`,
                type: 'feed',
                name: feed.name,
                url: feed.url,
                isActive: feed.isActive,
                originalId: feed.id,
                parentId: sub.id
              };
              subNode.children!.push(feedNode);
            });
          }

          node.children!.push(subNode);
        });
      }

      // Separate into topics and countries
      if (item.type === 'category') {
        topics.push(node);
      } else if (item.type === 'country') {
        countries.push(node);
      }
    });

    // Sort topics and countries alphabetically in Arabic
    topics.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));
    countries.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));

    // Add topics first, then countries
    return [...topics, ...countries];
  };

  const treeData = buildTree();

  // Toggle node expansion
  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  // Toggle section collapse
  const toggleSection = (sectionId: string) => {
    const newCollapsed = new Set(collapsedSections);
    if (newCollapsed.has(sectionId)) {
      newCollapsed.delete(sectionId);
    } else {
      newCollapsed.add(sectionId);
    }
    setCollapsedSections(newCollapsed);
  };

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      setEditForm(null);
      toast({
        title: "تم إنشاء التصنيف الفرعي",
        description: "تم إضافة التصنيف الفرعي بنجاح",
      });
    }
  });

  const createFeedMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/rss-feeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create feed');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setEditForm(null);
      toast({
        title: "تم إنشاء مصدر RSS",
        description: "تم إضافة مصدر RSS بنجاح",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في إنشاء مصدر RSS",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const testUrlMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await fetch('/api/admin/test-rss-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'فشل في اختبار الرابط');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "الرابط صحيح",
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في الرابط",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const reorderMutation = useMutation({
    mutationFn: async (data: { subcategoryId: number; newSortOrder: number; categoryId?: number }) => {
      const response = await fetch('/api/admin/subcategories/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to reorder');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      toast({
        title: "تم إعادة الترتيب",
        description: "تم تحديث ترتيب العناصر بنجاح",
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (data: { type: 'subcategory' | 'feed'; id: number }) => {
      const endpoint = data.type === 'subcategory' 
        ? `/api/admin/subcategories/${data.id}`
        : `/api/rss-feeds/${data.id}`;
      
      const response = await fetch(endpoint, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
      return response.json();
    },
    onSuccess: (_, variables) => {
      if (variables.type === 'subcategory') {
        queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      }
      toast({
        title: "تم الحذف",
        description: "تم حذف العنصر بنجاح",
      });
    }
  });

  // Handle form submission
  const handleFormSubmit = () => {
    if (!editForm) return;

    if (editForm.type === 'subcategory') {
      createSubcategoryMutation.mutate(editForm.data);
    } else if (editForm.type === 'feed') {
      createFeedMutation.mutate(editForm.data);
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, node: TreeNode) => {
    setDraggedNode(node);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetNode: TreeNode) => {
    e.preventDefault();
    if (!draggedNode || draggedNode.id === targetNode.id) return;

    // Only allow reordering subcategories for now
    if (draggedNode.type === 'subcategory') {
      // Calculate new sort order based on target position
      const siblings = treeData.find(cat => cat.originalId === targetNode.parentId)?.children || [];
      const targetIndex = siblings.findIndex(s => s.id === targetNode.id);
      const newSortOrder = targetIndex + 1;

      reorderMutation.mutate({
        subcategoryId: draggedNode.originalId!,
        newSortOrder,
        categoryId: targetNode.parentId as number
      });
    }

    setDraggedNode(null);
  };

  // Render tree node
  const renderTreeNode = (node: TreeNode, level: number = 0): React.ReactNode => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const paddingLeft = level * 24;

    return (
      <div key={node.id} className="w-full">
        <Card 
          className={`mb-2 cursor-pointer transition-all hover:shadow-md ${
            selectedNode?.id === node.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''
          }`}
          draggable={node.type === 'subcategory' || node.type === 'feed'}
          onDragStart={(e) => handleDragStart(e, node)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, node)}
          onClick={() => setSelectedNode(node)}
        >
          <CardContent className="p-3">
            <div className="flex items-center gap-3" style={{ paddingLeft }}>
              {/* Drag handle */}
              {(node.type === 'subcategory' || node.type === 'feed') && (
                <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
              )}

              {/* Expand/collapse button */}
              {hasChildren && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNode(node.id);
                  }}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
              )}

              {/* Icon */}
              <div className="flex-shrink-0">
                {node.type === 'category' && <Folder className="h-5 w-5 text-blue-500" />}
                {node.type === 'country' && <Globe className="h-5 w-5 text-green-500" />}
                {node.type === 'subcategory' && <Network className="h-5 w-5 text-orange-500" />}
                {node.type === 'feed' && <Rss className="h-5 w-5 text-purple-500" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white truncate">
                    {node.name}
                  </span>
                  {node.type === 'subcategory' && (
                    <Badge variant="outline" className="text-xs">
                      {node.nameEn}
                    </Badge>
                  )}
                  {node.isActive !== undefined && (
                    <Badge variant={node.isActive ? "default" : "secondary"} className="text-xs">
                      {node.isActive ? "نشط" : "معطل"}
                    </Badge>
                  )}
                </div>
                {node.description && (
                  <p className="text-sm text-gray-500 mt-1 truncate">{node.description}</p>
                )}
                {node.url && (
                  <p className="text-xs text-blue-600 mt-1 truncate">{node.url}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {(node.type === 'category' || node.type === 'country') && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditForm({
                        type: 'subcategory',
                        data: {
                          nameAr: '',
                          nameEn: '',
                          description: '',
                          categoryId: node.originalId,
                          keywords: [],
                          isActive: true,
                          sortOrder: 0
                        }
                      });
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
                {node.type === 'subcategory' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditForm({
                        type: 'feed',
                        data: {
                          name: '',
                          url: '',
                          subcategoryId: node.originalId,
                          language: 'ar',
                          keywords: [],
                          isActive: true,
                          updateFrequency: 30,
                          feedWeight: 1.0
                        }
                      });
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
                <Button size="sm" variant="ghost">
                  <Edit className="h-4 w-4" />
                </Button>
                {(node.type === 'subcategory' || node.type === 'feed') && (
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-red-500 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`هل أنت متأكد من حذف ${node.name}؟`)) {
                        deleteMutation.mutate({
                          type: node.type as 'subcategory' | 'feed',
                          id: node.originalId!
                        });
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Render children */}
        {hasChildren && isExpanded && (
          <div className="ml-6 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
            {node.children!.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (categoriesLoading) {
    return (
      <AdminDashboard>
        <div className="flex items-center justify-center h-64">
          <Settings className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </AdminDashboard>
    );
  }

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            شجرة التسلسل الهرمي
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            إدارة التصنيفات والبلدان والتصنيفات الفرعية ومصادر RSS في شكل شجرة قابلة للسحب والإفلات
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Folder className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">التصنيفات</p>
                  <p className="text-xl font-bold">
                    {treeData.filter(n => n.type === 'category').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-600">البلدان</p>
                  <p className="text-xl font-bold">
                    {treeData.filter(n => n.type === 'country').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Network className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="text-sm text-gray-600">التصنيفات الفرعية</p>
                  <p className="text-xl font-bold">
                    {Array.isArray(subcategories) ? subcategories.length : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Rss className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-600">مصادر RSS</p>
                  <p className="text-xl font-bold">
                    {Array.isArray(feeds) ? feeds.length : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tree */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5" />
              الشجرة التفاعلية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Topics Section */}
              {treeData.filter(node => node.type === 'category').length > 0 && (
                <div>
                  <div 
                    className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded"
                    onClick={() => toggleSection('topics')}
                  >
                    <button className="p-1">
                      {collapsedSections.has('topics') ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    <Folder className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      المواضيع ({treeData.filter(node => node.type === 'category').length})
                    </h3>
                  </div>
                  {!collapsedSections.has('topics') && (
                    <div className="space-y-2">
                      {treeData
                        .filter(node => node.type === 'category')
                        .map(node => renderTreeNode(node))
                      }
                    </div>
                  )}
                </div>
              )}

              {/* Countries Section */}
              {treeData.filter(node => node.type === 'country').length > 0 && (
                <div>
                  <div 
                    className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded"
                    onClick={() => toggleSection('countries')}
                  >
                    <button className="p-1">
                      {collapsedSections.has('countries') ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    <Globe className="h-5 w-5 text-green-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      البلدان ({treeData.filter(node => node.type === 'country').length})
                    </h3>
                  </div>
                  {!collapsedSections.has('countries') && (
                    <div className="space-y-2">
                      {treeData
                        .filter(node => node.type === 'country')
                        .map(node => renderTreeNode(node))
                      }
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Edit Form Dialog */}
        {editForm && (
          <Dialog open={!!editForm} onOpenChange={() => setEditForm(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editForm.type === 'subcategory' ? 'إضافة تصنيف فرعي' : 'إضافة مصدر RSS'}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {editForm.type === 'subcategory' ? (
                  <>
                    <div>
                      <Label>الاسم بالعربية</Label>
                      <Input
                        value={editForm.data.nameAr}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          data: { ...editForm.data, nameAr: e.target.value }
                        })}
                        placeholder="اسم التصنيف الفرعي بالعربية"
                      />
                    </div>
                    <div>
                      <Label>الاسم بالإنجليزية</Label>
                      <Input
                        value={editForm.data.nameEn}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          data: { ...editForm.data, nameEn: e.target.value }
                        })}
                        placeholder="اسم التصنيف الفرعي بالإنجليزية"
                      />
                    </div>
                    <div>
                      <Label>الوصف</Label>
                      <Textarea
                        value={editForm.data.description}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          data: { ...editForm.data, description: e.target.value }
                        })}
                        placeholder="وصف التصنيف الفرعي"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <Label>اسم المصدر</Label>
                      <Input
                        value={editForm.data.name}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          data: { ...editForm.data, name: e.target.value }
                        })}
                        placeholder="اسم مصدر RSS"
                      />
                    </div>
                    <div>
                      <Label>رابط RSS</Label>
                      <div className="flex gap-2">
                        <Input
                          value={editForm.data.url}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            data: { ...editForm.data, url: e.target.value }
                          })}
                          placeholder="https://example.com/feed.xml"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => editForm.data.url && testUrlMutation.mutate(editForm.data.url)}
                          disabled={!editForm.data.url || testUrlMutation.isPending}
                        >
                          {testUrlMutation.isPending ? (
                            <>
                              <RotateCw className="h-4 w-4 animate-spin ml-2" />
                              جاري الاختبار
                            </>
                          ) : (
                            <>
                              <Globe className="h-4 w-4 ml-2" />
                              اختبار الرابط
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label>اللغة</Label>
                      <Select 
                        value={editForm.data.language}
                        onValueChange={(value) => setEditForm({
                          ...editForm,
                          data: { ...editForm.data, language: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ar">العربية</SelectItem>
                          <SelectItem value="en">الإنجليزية</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setEditForm(null)}>
                  إلغاء
                </Button>
                <Button 
                  onClick={handleFormSubmit}
                  disabled={createSubcategoryMutation.isPending || createFeedMutation.isPending}
                >
                  {createSubcategoryMutation.isPending || createFeedMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </AdminDashboard>
  );
}