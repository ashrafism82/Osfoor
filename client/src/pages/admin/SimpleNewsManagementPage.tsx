import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, RotateCw, Globe, Rss, Eye, EyeOff, Settings } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { apiRequest } from "@/lib/queryClient";

export default function SimpleNewsManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null);
  const [showAddSubcategory, setShowAddSubcategory] = useState(false);
  const [showAddFeed, setShowAddFeed] = useState(false);
  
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

  // Queries
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/categories'],
    retry: false,
  });

  const { data: countries = [], isLoading: countriesLoading } = useQuery({
    queryKey: ['/api/countries'],
    retry: false,
  });

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: typeof subcategoryForm) => {
      return await apiRequest('/api/subcategories', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Success", description: "Subcategory created successfully" });
      resetSubcategoryForm();
      setShowAddSubcategory(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const createFeedMutation = useMutation({
    mutationFn: async (data: typeof feedForm) => {
      return await apiRequest('/api/rss-feeds', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Success", description: "RSS feed created successfully" });
      resetFeedForm();
      setShowAddFeed(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Helper functions
  const resetSubcategoryForm = () => {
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
  };

  const resetFeedForm = () => {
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
            Admin panel controls all subcategories and RSS feeds across the platform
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
              <CardTitle className="text-sm font-medium">Admin Controlled</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">100%</div>
              <p className="text-xs text-muted-foreground">Single source of truth</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RSS Management</CardTitle>
              <Rss className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">Active</div>
              <p className="text-xs text-muted-foreground">Dynamic feed control</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Live</div>
              <p className="text-xs text-muted-foreground">Real-time updates</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Categories Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-8 text-gray-500">
                  <Globe className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">Admin Control Center</h3>
                  <p className="text-sm mb-4">
                    This admin panel serves as the single source of truth for all subcategories and RSS feeds across the platform. 
                    All content is dynamically managed from here.
                  </p>
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                      <span>Dynamic Subcategories</span>
                      <Badge variant="secondary">Admin Controlled</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                      <span>RSS Feed Management</span>
                      <Badge variant="secondary">Weighted Distribution</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-purple-50 rounded">
                      <span>Real-time Updates</span>
                      <Badge variant="secondary">Live Sync</Badge>
                    </div>
                  </div>
                </div>

                {Array.isArray(categories) && categories.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">Available Categories</h4>
                    {categories.map((category: any) => (
                      <div
                        key={category.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedCategoryId === category.id
                            ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setSelectedCategoryId(category.id)}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-medium">{category.nameAr}</h3>
                            <p className="text-sm text-gray-500">{category.name}</p>
                          </div>
                          <Badge variant="outline">
                            ID: {category.id}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Management Actions Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Management Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Add Subcategory */}
                <Dialog open={showAddSubcategory} onOpenChange={setShowAddSubcategory}>
                  <DialogTrigger asChild>
                    <Button className="w-full justify-start" variant="outline">
                      <Globe className="h-4 w-4 mr-2" />
                      Add New Subcategory
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Subcategory</DialogTitle>
                      <DialogDescription>
                        Create a new subcategory for the selected category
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
                        <Label>Category</Label>
                        <Select 
                          value={subcategoryForm.categoryId.toString()} 
                          onValueChange={(value) => setSubcategoryForm(prev => ({ ...prev, categoryId: parseInt(value) }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.isArray(categories) && categories.map((category: any) => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {category.nameAr} ({category.name})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                        onClick={() => createSubcategoryMutation.mutate(subcategoryForm)}
                        disabled={createSubcategoryMutation.isPending}
                      >
                        {createSubcategoryMutation.isPending ? 'Creating...' : 'Create Subcategory'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Add RSS Feed */}
                <Dialog open={showAddFeed} onOpenChange={setShowAddFeed}>
                  <DialogTrigger asChild>
                    <Button className="w-full justify-start" variant="outline">
                      <Rss className="h-4 w-4 mr-2" />
                      Add New RSS Feed
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New RSS Feed</DialogTitle>
                      <DialogDescription>
                        Add a new RSS feed to the selected subcategory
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
                        onClick={() => createFeedMutation.mutate(feedForm)}
                        disabled={createFeedMutation.isPending}
                      >
                        {createFeedMutation.isPending ? 'Creating...' : 'Create Feed'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h4 className="font-medium text-amber-800 mb-2">Admin Panel Authority</h4>
                  <p className="text-sm text-amber-700">
                    This admin panel serves as the single source of truth for the entire platform. 
                    All subcategories and RSS feeds are managed exclusively through this interface, 
                    ensuring centralized control and consistency across all pages.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}