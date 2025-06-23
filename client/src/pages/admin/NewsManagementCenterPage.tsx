import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, RotateCw, Globe, Rss, Eye, EyeOff, ArrowUp, ArrowDown, Settings } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { apiRequest } from "@/lib/queryClient";

interface Category {
  id: number;
  name: string;
  nameAr: string;
  subcategories: Subcategory[];
}

interface Subcategory {
  id: number;
  name: string;
  nameAr: string;
  nameEn: string;
  description: string;
  categoryId: number;
  keywords: string[];
  isActive: boolean;
  sortOrder: number;
  rssFeeds: RssFeed[];
}

interface RssFeed {
  id: number;
  name: string;
  url: string;
  subcategoryId: number;
  countryId?: number;
  language: 'ar' | 'en';
  keywords: string[];
  isActive: boolean;
  updateFrequency: number;
  articlesCount: number;
  feedWeight: number;
  lastServed?: Date;
}

interface Country {
  id: number;
  name: string;
  nameAr: string;
  code: string;
}

export default function NewsManagementCenterPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null);
  const [showAddSubcategory, setShowAddSubcategory] = useState(false);
  const [showAddFeed, setShowAddFeed] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [editingFeed, setEditingFeed] = useState<RssFeed | null>(null);
  
  // Form states
  const [subcategoryForm, setSubcategoryForm] = useState({
    name: '',
    nameAr: '',
    nameEn: '',
    description: '',
    categoryId: 0,
    keywords: [] as string[],
    isActive: true,
    sortOrder: 0
  });

  const [feedForm, setFeedForm] = useState({
    name: '',
    url: '',
    subcategoryId: 0,
    countryId: undefined as number | undefined,
    language: 'ar' as 'ar' | 'en',
    keywords: [] as string[],
    isActive: true,
    updateFrequency: 60,
    feedWeight: 1.0
  });

  const [keywordInput, setKeywordInput] = useState('');
  const [feedKeywordInput, setFeedKeywordInput] = useState('');

  // Queries
  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useQuery<Category[]>({
    queryKey: ['/api/admin/categories-with-subcategories'],
    retry: false,
  });

  // Debug logging for categories data
  useEffect(() => {
    console.log('Categories state changed:', { categories, isLoading: categoriesLoading, error: categoriesError });
    if (categories && Array.isArray(categories) && categories.length > 0) {
      console.log('Categories loaded successfully:', categories);
      const totalSubcats = categories.reduce((total: number, cat: Category) => total + (cat.subcategories?.length || 0), 0);
      console.log('Total subcategories calculated:', totalSubcats);
    }
    if (categoriesError) {
      console.error('Error loading categories:', categoriesError);
    }
  }, [categories, categoriesLoading, categoriesError]);

  const { data: countries = [], isLoading: countriesLoading } = useQuery({
    queryKey: ['/api/admin/countries'],
    retry: false,
  });

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: typeof subcategoryForm) => {
      return await apiRequest('/api/admin/subcategories', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "Subcategory created successfully" });
      resetSubcategoryForm();
      setShowAddSubcategory(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateSubcategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof subcategoryForm> }) => {
      return await apiRequest(`/api/admin/subcategories/${id}`, 'PATCH', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "Subcategory updated successfully" });
      setEditingSubcategory(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteSubcategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/admin/subcategories/${id}`, 'DELETE');
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "Subcategory deleted successfully" });
      if (selectedSubcategoryId && selectedSubcategoryId.toString() === deletedId.toString()) {
        setSelectedSubcategoryId(null);
      }
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const createFeedMutation = useMutation({
    mutationFn: async (data: typeof feedForm) => {
      return await apiRequest('/api/admin/rss-feeds', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "RSS feed created successfully" });
      resetFeedForm();
      setShowAddFeed(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateFeedMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof feedForm> }) => {
      return await apiRequest(`/api/admin/rss-feeds/${id}`, 'PATCH', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "RSS feed updated successfully" });
      setEditingFeed(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteFeedMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/admin/rss-feeds/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({ title: "Success", description: "RSS feed deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Helper functions
  const resetSubcategoryForm = useCallback(() => {
    setSubcategoryForm({
      name: '',
      nameAr: '',
      nameEn: '',
      description: '',
      categoryId: selectedCategoryId || 0,
      keywords: [],
      isActive: true,
      sortOrder: 0
    });
    setKeywordInput('');
  }, [selectedCategoryId]);

  const resetFeedForm = useCallback(() => {
    setFeedForm({
      name: '',
      url: '',
      subcategoryId: selectedSubcategoryId || 0,
      countryId: undefined,
      language: 'ar',
      keywords: [],
      isActive: true,
      updateFrequency: 60,
      feedWeight: 1.0
    });
    setFeedKeywordInput('');
  }, [selectedSubcategoryId]);

  const handleEditSubcategory = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory);
    setSubcategoryForm({
      name: subcategory.name,
      nameAr: subcategory.nameAr,
      nameEn: subcategory.nameEn,
      description: subcategory.description,
      categoryId: subcategory.categoryId,
      keywords: subcategory.keywords,
      isActive: subcategory.isActive,
      sortOrder: subcategory.sortOrder
    });
    setKeywordInput('');
  };

  const handleEditFeed = (feed: RssFeed) => {
    setEditingFeed(feed);
    setFeedForm({
      name: feed.name,
      url: feed.url,
      subcategoryId: feed.subcategoryId,
      countryId: feed.countryId,
      language: feed.language,
      keywords: feed.keywords,
      isActive: feed.isActive,
      updateFrequency: feed.updateFrequency,
      feedWeight: feed.feedWeight
    });
    setFeedKeywordInput('');
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !subcategoryForm.keywords.includes(keywordInput.trim())) {
      setSubcategoryForm(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }));
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setSubcategoryForm(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const addFeedKeyword = () => {
    if (feedKeywordInput.trim() && !feedForm.keywords.includes(feedKeywordInput.trim())) {
      setFeedForm(prev => ({
        ...prev,
        keywords: [...prev.keywords, feedKeywordInput.trim()]
      }));
      setFeedKeywordInput('');
    }
  };

  const removeFeedKeyword = (keyword: string) => {
    setFeedForm(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const selectedCategory = Array.isArray(categories) ? categories.find((c: Category) => c.id === selectedCategoryId) : undefined;
  const selectedSubcategory = selectedCategory?.subcategories?.find((s: Subcategory) => s.id === selectedSubcategoryId);

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <AdminHeader />
        <div className="flex items-center justify-center h-64">
          <RotateCw className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            News Management Center
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Single source of truth for subcategories and RSS feeds across the platform
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Categories</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Array.isArray(categories) ? categories.length : 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Subcategories</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(() => {
                  console.log('Categories in render:', categories);
                  console.log('Is array:', Array.isArray(categories));
                  if (Array.isArray(categories)) {
                    const total = categories.reduce((acc: number, cat: Category) => {
                      console.log(`Category ${cat.name}: ${cat.subcategories?.length || 0} subcategories`);
                      return acc + (cat.subcategories?.length || 0);
                    }, 0);
                    console.log('Total subcategories calculated:', total);
                    return total;
                  }
                  return 0;
                })()}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total RSS Feeds</CardTitle>
              <Rss className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Array.isArray(categories) ? categories.reduce((total: number, cat: Category) => 
                  total + (cat.subcategories?.reduce((subTotal: number, sub: Subcategory) => 
                    subTotal + (sub.rssFeeds?.length || 0), 0) || 0), 0) : 0}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Feeds</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Array.isArray(categories) ? categories.reduce((total: number, cat: Category) => 
                  total + (cat.subcategories?.reduce((subTotal: number, sub: Subcategory) => 
                    subTotal + (sub.rssFeeds?.filter(f => f.isActive).length || 0), 0) || 0), 0) : 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Categories Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Array.isArray(categories) && categories.map((category: Category) => (
                  <div
                    key={category.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedCategoryId === category.id
                        ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => {
                      setSelectedCategoryId(category.id);
                      setSelectedSubcategoryId(null);
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">{category.nameAr}</h3>
                        <p className="text-sm text-gray-500">{category.name}</p>
                      </div>
                      <Badge variant="secondary">
                        {category.subcategories?.length || 0}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Subcategories Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Subcategories
                {selectedCategory && (
                  <Dialog open={showAddSubcategory} onOpenChange={setShowAddSubcategory}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="ml-auto">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add New Subcategory</DialogTitle>
                        <DialogDescription>
                          Create a new subcategory for {selectedCategory.nameAr}
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="name">English Name</Label>
                            <Input
                              id="name"
                              value={subcategoryForm.name}
                              onChange={(e) => setSubcategoryForm(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Politics"
                            />
                          </div>
                          <div>
                            <Label htmlFor="nameAr">Arabic Name</Label>
                            <Input
                              id="nameAr"
                              value={subcategoryForm.nameAr}
                              onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                              placeholder="سياسة"
                              dir="rtl"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="nameEn">Display Name (English)</Label>
                          <Input
                            id="nameEn"
                            value={subcategoryForm.nameEn}
                            onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                            placeholder="Politics"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            value={subcategoryForm.description}
                            onChange={(e) => setSubcategoryForm(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="News related to politics and government"
                          />
                        </div>
                        
                        <div>
                          <Label>Keywords</Label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              value={keywordInput}
                              onChange={(e) => setKeywordInput(e.target.value)}
                              placeholder="Add keyword"
                              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                            />
                            <Button onClick={addKeyword} size="sm">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {subcategoryForm.keywords.map((keyword) => (
                              <Badge key={keyword} variant="secondary" className="cursor-pointer" onClick={() => removeKeyword(keyword)}>
                                {keyword} ×
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isActive"
                            checked={subcategoryForm.isActive}
                            onCheckedChange={(checked) => setSubcategoryForm(prev => ({ ...prev, isActive: checked }))}
                          />
                          <Label htmlFor="isActive">Active</Label>
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddSubcategory(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => createSubcategoryMutation.mutate({
                            ...subcategoryForm,
                            categoryId: selectedCategoryId!
                          })}
                          disabled={createSubcategoryMutation.isPending}
                        >
                          {createSubcategoryMutation.isPending ? 'Creating...' : 'Create Subcategory'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedCategory ? (
                <div className="space-y-2">
                  {selectedCategory?.subcategories?.map((subcategory: Subcategory) => (
                    <div
                      key={subcategory.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedSubcategoryId === subcategory.id
                          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => setSelectedSubcategoryId(subcategory.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{subcategory.nameAr}</h4>
                            {subcategory.isActive ? (
                              <Eye className="h-4 w-4 text-green-500" />
                            ) : (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{subcategory.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {subcategory.rssFeeds?.length || 0} feeds
                            </Badge>
                            {subcategory.keywords.length > 0 && (
                              <Badge variant="outline" className="text-xs">
                                {subcategory.keywords.length} keywords
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditSubcategory(subcategory);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSubcategoryMutation.mutate(subcategory.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  Select a category to view subcategories
                </p>
              )}
            </CardContent>
          </Card>

          {/* RSS Feeds Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rss className="h-5 w-5" />
                RSS Feeds
                {selectedSubcategory && (
                  <Dialog open={showAddFeed} onOpenChange={setShowAddFeed}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="ml-auto">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add New RSS Feed</DialogTitle>
                        <DialogDescription>
                          Add a new RSS feed to {selectedSubcategory.nameAr}
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="grid gap-4 py-4">
                        <div>
                          <Label htmlFor="feedName">Feed Name</Label>
                          <Input
                            id="feedName"
                            value={feedForm.name}
                            onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Al Jazeera Arabic"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="feedUrl">RSS URL</Label>
                          <Input
                            id="feedUrl"
                            value={feedForm.url}
                            onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                            placeholder="https://www.aljazeera.net/rss/all.xml"
                            type="url"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="language">Language</Label>
                            <Select 
                              value={feedForm.language} 
                              onValueChange={(value: 'ar' | 'en') => setFeedForm(prev => ({ ...prev, language: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ar">Arabic</SelectItem>
                                <SelectItem value="en">English</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div>
                            <Label htmlFor="country">Country (Optional)</Label>
                            <Select 
                              value={feedForm.countryId?.toString() || ""} 
                              onValueChange={(value) => setFeedForm(prev => ({ 
                                ...prev, 
                                countryId: value ? parseInt(value) : undefined 
                              }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select country" />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.isArray(countries) && countries.map((country: Country) => (
                                  <SelectItem key={country.id} value={country.id.toString()}>
                                    {country.nameAr}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="updateFrequency">Update Frequency (minutes)</Label>
                            <Input
                              id="updateFrequency"
                              type="number"
                              value={feedForm.updateFrequency}
                              onChange={(e) => setFeedForm(prev => ({ ...prev, updateFrequency: parseInt(e.target.value) || 60 }))}
                              min="5"
                              max="1440"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="feedWeight">Feed Weight</Label>
                            <Input
                              id="feedWeight"
                              type="number"
                              step="0.1"
                              value={feedForm.feedWeight}
                              onChange={(e) => setFeedForm(prev => ({ ...prev, feedWeight: parseFloat(e.target.value) || 1.0 }))}
                              min="0.1"
                              max="10"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label>Keywords</Label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              value={feedKeywordInput}
                              onChange={(e) => setFeedKeywordInput(e.target.value)}
                              placeholder="Add keyword"
                              onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                            />
                            <Button onClick={addFeedKeyword} size="sm">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {feedForm.keywords.map((keyword) => (
                              <Badge key={keyword} variant="secondary" className="cursor-pointer" onClick={() => removeFeedKeyword(keyword)}>
                                {keyword} ×
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="feedActive"
                            checked={feedForm.isActive}
                            onCheckedChange={(checked) => setFeedForm(prev => ({ ...prev, isActive: checked }))}
                          />
                          <Label htmlFor="feedActive">Active</Label>
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddFeed(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => createFeedMutation.mutate({
                            ...feedForm,
                            subcategoryId: selectedSubcategoryId!
                          })}
                          disabled={createFeedMutation.isPending}
                        >
                          {createFeedMutation.isPending ? 'Creating...' : 'Create Feed'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedSubcategory ? (
                <div className="space-y-3">
                  {selectedSubcategory?.rssFeeds?.map((feed: RssFeed) => (
                    <div
                      key={feed.id}
                      className="p-3 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium">{feed.name}</h5>
                            {feed.isActive ? (
                              <Eye className="h-4 w-4 text-green-500" />
                            ) : (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                            <Badge variant="outline" className="text-xs">
                              {feed.language.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500 truncate">{feed.url}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              Weight: {feed.feedWeight}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {feed.updateFrequency}min
                            </Badge>
                            {feed.articlesCount > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                {feed.articlesCount} articles
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditFeed(feed)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteFeedMutation.mutate(feed.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  Select a subcategory to view RSS feeds
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Edit Subcategory Dialog */}
        {editingSubcategory && (
          <Dialog open={!!editingSubcategory} onOpenChange={() => setEditingSubcategory(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Subcategory</DialogTitle>
                <DialogDescription>
                  Update subcategory information
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editName">English Name</Label>
                    <Input
                      id="editName"
                      value={subcategoryForm.name}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editNameAr">Arabic Name</Label>
                    <Input
                      id="editNameAr"
                      value={subcategoryForm.nameAr}
                      onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                      dir="rtl"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="editNameEn">Display Name (English)</Label>
                  <Input
                    id="editNameEn"
                    value={subcategoryForm.nameEn}
                    onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="editDescription">Description</Label>
                  <Textarea
                    id="editDescription"
                    value={subcategoryForm.description}
                    onChange={(e) => setSubcategoryForm(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label>Keywords</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      placeholder="Add keyword"
                      onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                    />
                    <Button onClick={addKeyword} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {subcategoryForm.keywords.map((keyword) => (
                      <Badge key={keyword} variant="secondary" className="cursor-pointer" onClick={() => removeKeyword(keyword)}>
                        {keyword} ×
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="editIsActive"
                    checked={subcategoryForm.isActive}
                    onCheckedChange={(checked) => setSubcategoryForm(prev => ({ ...prev, isActive: checked }))}
                  />
                  <Label htmlFor="editIsActive">Active</Label>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingSubcategory(null)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => updateSubcategoryMutation.mutate({
                    id: editingSubcategory.id,
                    data: subcategoryForm
                  })}
                  disabled={updateSubcategoryMutation.isPending}
                >
                  {updateSubcategoryMutation.isPending ? 'Updating...' : 'Update Subcategory'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Edit Feed Dialog */}
        {editingFeed && (
          <Dialog open={!!editingFeed} onOpenChange={() => setEditingFeed(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit RSS Feed</DialogTitle>
                <DialogDescription>
                  Update RSS feed information
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="editFeedName">Feed Name</Label>
                  <Input
                    id="editFeedName"
                    value={feedForm.name}
                    onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="editFeedUrl">RSS URL</Label>
                  <Input
                    id="editFeedUrl"
                    value={feedForm.url}
                    onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                    type="url"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editLanguage">Language</Label>
                    <Select 
                      value={feedForm.language} 
                      onValueChange={(value: 'ar' | 'en') => setFeedForm(prev => ({ ...prev, language: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ar">Arabic</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="editCountry">Country (Optional)</Label>
                    <Select 
                      value={feedForm.countryId?.toString() || ""} 
                      onValueChange={(value) => setFeedForm(prev => ({ 
                        ...prev, 
                        countryId: value ? parseInt(value) : undefined 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(countries) && countries.map((country: Country) => (
                          <SelectItem key={country.id} value={country.id.toString()}>
                            {country.nameAr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editUpdateFrequency">Update Frequency (minutes)</Label>
                    <Input
                      id="editUpdateFrequency"
                      type="number"
                      value={feedForm.updateFrequency}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, updateFrequency: parseInt(e.target.value) || 60 }))}
                      min="5"
                      max="1440"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="editFeedWeight">Feed Weight</Label>
                    <Input
                      id="editFeedWeight"
                      type="number"
                      step="0.1"
                      value={feedForm.feedWeight}
                      onChange={(e) => setFeedForm(prev => ({ ...prev, feedWeight: parseFloat(e.target.value) || 1.0 }))}
                      min="0.1"
                      max="10"
                    />
                  </div>
                </div>
                
                <div>
                  <Label>Keywords</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={feedKeywordInput}
                      onChange={(e) => setFeedKeywordInput(e.target.value)}
                      placeholder="Add keyword"
                      onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                    />
                    <Button onClick={addFeedKeyword} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {feedForm.keywords.map((keyword) => (
                      <Badge key={keyword} variant="secondary" className="cursor-pointer" onClick={() => removeFeedKeyword(keyword)}>
                        {keyword} ×
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="editFeedActive"
                    checked={feedForm.isActive}
                    onCheckedChange={(checked) => setFeedForm(prev => ({ ...prev, isActive: checked }))}
                  />
                  <Label htmlFor="editFeedActive">Active</Label>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingFeed(null)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => updateFeedMutation.mutate({
                    id: editingFeed.id,
                    data: feedForm
                  })}
                  disabled={updateFeedMutation.isPending}
                >
                  {updateFeedMutation.isPending ? 'Updating...' : 'Update Feed'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}