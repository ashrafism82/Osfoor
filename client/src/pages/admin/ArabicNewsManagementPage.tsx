import React, { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Plus, Edit, Trash2, RotateCw, Globe, Rss, Eye, EyeOff, Settings, RefreshCw,
  Newspaper, BookOpen, Trophy, Heart, Car, Plane, Building2, 
  Briefcase, GraduationCap, Users, Map, Camera, Music, Film,
  ShoppingBag, Utensils, Home, Smartphone, Laptop, Gamepad2,
  Stethoscope, Scale, Gavel, Shield, Flag, Zap, Lightbulb, Palette,
  // News & Media
  Mic, Radio, Tv, Megaphone, FileText, PenTool, Quote, MessageSquare,
  // Geography & Places
  MapPin, Mountain, Trees, Building, Factory, Store, Church, University,
  Landmark, Globe2, Compass, Navigation,
  // Technology & Science
  Cpu, Database, Wifi, Bluetooth, Battery, Monitor, Tablet, Watch,
  Microscope, Telescope, Atom, Dna, Rocket, Satellite,
  // Business & Finance
  TrendingUp, DollarSign, CreditCard, Calculator, PieChart, BarChart,
  Coins, Banknote, Wallet, HandCoins, Receipt,
  // Sports & Entertainment
  Target, Medal, Crown, Star, Dice1, Puzzle,
  PartyPopper, Gift, Cake, Sparkles,
  // Health & Medical
  Pill, Syringe, Thermometer, Bandage, Cross, Activity, HeartPulse,
  Brain, Ear,
  // Transportation
  Train, Ship, Truck, Bus, Fuel,
  // Food & Lifestyle
  Coffee, Pizza, Wine, Apple, Carrot, ChefHat, UtensilsCrossed,
  // Weather & Nature
  Sun, Cloud, CloudRain, Snowflake, Wind, Leaf, Flower, Bug,
  // Security & Safety
  Lock, Key, ShieldCheck, AlertTriangle, Siren,
  // Communication
  Phone, Mail, Send, Bell, Headphones, Speaker,
  // Tools & Objects
  Wrench, Hammer, Scissors, Paperclip, Pin, Tag, Archive, GripVertical
} from "lucide-react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function ArabicNewsManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null);
  const [showAddSubcategory, setShowAddSubcategory] = useState(false);
  const [showAddFeed, setShowAddFeed] = useState(false);
  const [showEditSubcategory, setShowEditSubcategory] = useState(false);
  const [showEditFeed, setShowEditFeed] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<any>(null);
  const [editingFeed, setEditingFeed] = useState<any>(null);
  
  // Form states
  const [subcategoryForm, setSubcategoryForm] = useState({
    nameAr: '',
    nameEn: '',
    icon: 'Newspaper',
    isActive: true,
    sortOrder: 0
  });

  const [feedForm, setFeedForm] = useState({
    name: '',
    url: '',
    language: 'ar' as 'ar' | 'en',
    keywords: [] as string[],
    isActive: true,
    updateFrequency: 60,
    feedWeight: 1.0
  });

  // Comprehensive icon categories with 100+ organized icons
  const iconCategories = {
    'الأخبار والإعلام': [
      'Newspaper', 'Rss', 'Mic', 'Radio', 'Tv', 'Megaphone', 'FileText', 'PenTool', 'Quote', 'MessageSquare'
    ],
    'الجغرافيا والأماكن': [
      'Globe', 'Map', 'MapPin', 'Mountain', 'Trees', 'Building', 'Factory', 'Store', 'Church', 'University', 'Landmark', 'Globe2', 'Compass', 'Navigation'
    ],
    'التكنولوجيا والعلوم': [
      'Smartphone', 'Laptop', 'Cpu', 'Database', 'Wifi', 'Bluetooth', 'Battery', 'Monitor', 'Tablet', 'Watch', 'Microscope', 'Telescope', 'Atom', 'Dna', 'Rocket', 'Satellite', 'Zap', 'Lightbulb'
    ],
    'الأعمال والمالية': [
      'Briefcase', 'TrendingUp', 'DollarSign', 'CreditCard', 'Calculator', 'PieChart', 'BarChart', 'Coins', 'Banknote', 'Wallet', 'HandCoins', 'Receipt'
    ],
    'الرياضة والترفيه': [
      'Trophy', 'Target', 'Medal', 'Crown', 'Star', 'Dice1', 'Puzzle', 'PartyPopper', 'Gift', 'Cake', 'Sparkles', 'Music', 'Film', 'Gamepad2'
    ],
    'الصحة والطب': [
      'Stethoscope', 'Pill', 'Syringe', 'Thermometer', 'Bandage', 'Cross', 'Activity', 'HeartPulse', 'Brain', 'Ear', 'Heart'
    ],
    'النقل والمواصلات': [
      'Car', 'Plane', 'Train', 'Ship', 'Truck', 'Bus', 'Fuel'
    ],
    'الطعام ونمط الحياة': [
      'Utensils', 'Coffee', 'Pizza', 'Wine', 'Apple', 'Carrot', 'ChefHat', 'UtensilsCrossed', 'ShoppingBag', 'Home'
    ],
    'الطقس والطبيعة': [
      'Sun', 'Cloud', 'CloudRain', 'Snowflake', 'Wind', 'Leaf', 'Flower', 'Bug'
    ],
    'الأمن والسلامة': [
      'Shield', 'Lock', 'Key', 'ShieldCheck', 'AlertTriangle', 'Siren'
    ],
    'الاتصالات': [
      'Phone', 'Mail', 'Send', 'Bell', 'Headphones', 'Speaker'
    ],
    'الأدوات والكائنات': [
      'Wrench', 'Hammer', 'Scissors', 'Paperclip', 'Pin', 'Tag', 'Archive'
    ],
    'متنوعة': [
      'Settings', 'Flag', 'Palette', 'Scale', 'Gavel', 'Users', 'Building2', 'GraduationCap', 'Camera'
    ]
  };

  // Create icon component mapping
  const iconComponents: any = {
    Globe, Newspaper, Rss, Plus, Edit, Trash2, RotateCw, Eye, EyeOff, Settings, RefreshCw,
    BookOpen, Trophy, Heart, Car, Plane, Building2, Briefcase, GraduationCap, Users, Map, Camera, Music, Film,
    ShoppingBag, Utensils, Home, Smartphone, Laptop, Gamepad2, Stethoscope, Scale, Gavel, Shield, Flag, Zap, Lightbulb, Palette,
    Mic, Radio, Tv, Megaphone, FileText, PenTool, Quote, MessageSquare, MapPin, Mountain, Trees, Building, Factory, Store, Church, University,
    Landmark, Globe2, Compass, Navigation, Cpu, Database, Wifi, Bluetooth, Battery, Monitor, Tablet, Watch, Microscope, Telescope, Atom, Dna, Rocket, Satellite,
    TrendingUp, DollarSign, CreditCard, Calculator, PieChart, BarChart, Coins, Banknote, Wallet, HandCoins, Receipt, Target, Medal, Crown, Star, Dice1, Puzzle,
    PartyPopper, Gift, Cake, Sparkles, Pill, Syringe, Thermometer, Bandage, Cross, Activity, HeartPulse, Brain, Ear, Train, Ship, Truck, Bus, Fuel,
    Coffee, Pizza, Wine, Apple, Carrot, ChefHat, UtensilsCrossed, Sun, Cloud, CloudRain, Snowflake, Wind, Leaf, Flower, Bug, Lock, Key, ShieldCheck, AlertTriangle, Siren,
    Phone, Mail, Send, Bell, Headphones, Speaker, Wrench, Hammer, Scissors, Paperclip, Pin, Tag, Archive
  };

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Add state for selected icon category
  const [selectedIconCategory, setSelectedIconCategory] = useState('الأخبار والإعلام');

  // Drag and drop handlers
  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;
    
    const activeSubcategory = getFilteredSubcategories().find((sub: any) => sub.id.toString() === active.id);
    const overSubcategory = getFilteredSubcategories().find((sub: any) => sub.id.toString() === over.id);
    
    if (!activeSubcategory || !overSubcategory) return;
    
    const subcategories = getFilteredSubcategories();
    const oldIndex = subcategories.findIndex((sub: any) => sub.id === activeSubcategory.id);
    const newIndex = subcategories.findIndex((sub: any) => sub.id === overSubcategory.id);
    
    const reorderedSubcategories = arrayMove(subcategories, oldIndex, newIndex);
    
    // Create updates array with new sort orders
    const updates = reorderedSubcategories.map((sub: any, index: number) => ({
      id: sub.id,
      sortOrder: index
    }));
    
    reorderSubcategoriesMutation.mutate(updates);
  };

  // Sortable Item Component for subcategories
  function SortableSubcategoryItem({ id, subcategory, onEdit, onDelete }: { 
    id: string, 
    subcategory: any, 
    onEdit: () => void, 
    onDelete: () => void 
  }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
    } = useSortable({ id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    const IconComponent = iconComponents[subcategory.icon] || Newspaper;

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex items-center justify-between p-3 border rounded-lg bg-white"
      >
        <div className="flex items-center gap-3">
          <div {...attributes} {...listeners} className="cursor-grab">
            <GripVertical className="h-4 w-4 text-gray-400" />
          </div>
          <IconComponent className="h-5 w-5 text-[#EC4E20]" />
          <div>
            <div className="font-medium">{subcategory.nameAr}</div>
            <div className="text-sm text-gray-500">{subcategory.nameEn}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={subcategory.isActive ? "default" : "secondary"}>
            {subcategory.isActive ? 'نشط' : 'معطل'}
          </Badge>
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  // Fetch all categories and countries
  const { data: allCategories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ['/api/admin/all-categories'],
  });

  // Fetch categories with subcategories
  const { data: categoriesWithSubcategories, isLoading: isLoadingData } = useQuery({
    queryKey: ['/api/admin/categories-with-subcategories'],
  });

  // Fetch RSS feeds
  const { data: rssFeeds, isLoading: isLoadingFeeds } = useQuery({
    queryKey: ['/api/rss-feeds'],
  });

  // Helper function to get filtered subcategories for selected category
  const getFilteredSubcategories = () => {
    if (!selectedCategory || !categoriesWithSubcategories) return [];
    
    if (selectedCategory.type === 'category') {
      const category = categoriesWithSubcategories.find((cat: any) => cat.id === selectedCategory.categoryId);
      return category?.subcategories || [];
    } else {
      // For countries, get subcategories where countryId matches
      return categoriesWithSubcategories
        .flatMap((cat: any) => cat.subcategories || [])
        .filter((sub: any) => sub.countryId === selectedCategory.countryId);
    }
  };

  const getIconComponent = (iconName: string) => {
    return iconComponents[iconName] || Newspaper;
  };

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        categoryId: selectedCategory?.type === 'category' ? selectedCategory.categoryId : null,
        countryId: selectedCategory?.type === 'country' ? selectedCategory.countryId : null,
      };
      
      const response = await fetch('/api/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Failed to create subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      setShowAddSubcategory(false);
      setSubcategoryForm({
        nameAr: '',
        nameEn: '',
        icon: 'Newspaper',
        isActive: true,
        sortOrder: 0
      });
      toast({
        title: "تم إنشاء التصنيف الفرعي",
        description: "تم إضافة التصنيف الفرعي بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في إنشاء التصنيف الفرعي",
        description: error.message || "حدث خطأ أثناء إنشاء التصنيف الفرعي",
        variant: "destructive",
      });
    }
  });

  // Reorder subcategories mutation
  const reorderSubcategoriesMutation = useMutation({
    mutationFn: async (updates: { id: number; sortOrder: number }[]) => {
      const response = await fetch('/api/admin/subcategories/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates })
      });
      if (!response.ok) throw new Error('Failed to reorder subcategories');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({
        title: "تم إعادة ترتيب التصنيفات الفرعية بنجاح",
        variant: "default"
      });
    },
    onError: () => {
      toast({
        title: "فشل في إعادة ترتيب التصنيفات الفرعية",
        variant: "destructive"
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
      if (!response.ok) throw new Error('Failed to create feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setShowAddFeed(false);
      setFeedForm({
        name: '',
        url: '',
        language: 'ar',
        keywords: [],
        isActive: true,
        updateFrequency: 60,
        feedWeight: 1.0
      });
      toast({
        title: "تم إنشاء مصدر RSS",
        description: "تم إضافة مصدر RSS بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في إنشاء مصدر RSS",
        description: error.message || "حدث خطأ أثناء إنشاء مصدر RSS",
        variant: "destructive",
      });
    }
  });

  const updateSubcategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/subcategories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      setShowEditSubcategory(false);
      setEditingSubcategory(null);
      toast({
        title: "تم تحديث التصنيف الفرعي",
        description: "تم حفظ التغييرات بنجاح",
      });
    }
  });

  const deleteSubcategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/subcategories/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({
        title: "تم حذف التصنيف الفرعي",
        description: "تم حذف التصنيف الفرعي بنجاح",
      });
    }
  });

  const handleCreateSubcategory = async () => {
    if (!selectedCategory) {
      toast({
        title: "يرجى اختيار تصنيف أو دولة أولاً",
        variant: "destructive",
      });
      return;
    }

    createSubcategoryMutation.mutate(subcategoryForm);
  };

  const handleEditSubcategory = (subcategory: any) => {
    setEditingSubcategory(subcategory);
    setSubcategoryForm({
      nameAr: subcategory.nameAr,
      nameEn: subcategory.nameEn,
      icon: subcategory.icon,
      isActive: subcategory.isActive,
      sortOrder: subcategory.sortOrder
    });
    setShowEditSubcategory(true);
  };

  const handleUpdateSubcategory = () => {
    if (!editingSubcategory) return;
    updateSubcategoryMutation.mutate({
      id: editingSubcategory.id,
      data: subcategoryForm
    });
  };

  const handleDeleteSubcategory = (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا التصنيف الفرعي؟')) {
      deleteSubcategoryMutation.mutate(id);
    }
  };

  const handleToggleSubcategoryStatus = (subcategory: any) => {
    updateSubcategoryMutation.mutate({
      id: subcategory.id,
      data: { isActive: !subcategory.isActive }
    });
  };

  if (isLoadingCategories || isLoadingData || isLoadingFeeds) {
    return (
      <AdminDashboard>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </AdminDashboard>
    );
  }

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة الأخبار العربية</h1>
            <p className="text-gray-600">إدارة التصنيفات والتصنيفات الفرعية ومصادر RSS</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Category Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                إدارة التصنيفات والدول
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Select onValueChange={(value) => {
                  const selected = Array.isArray(allCategories) ? allCategories.find((item: any) => item.id === value) : null;
                  setSelectedCategory(selected);
                  setSelectedSubcategoryId(null); // Reset subcategory selection when category changes
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف أو البلد (31 عنصر)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(allCategories) && allCategories.map((item: any) => (
                      <SelectItem key={item.id} value={item.id}>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${item.type === 'category' ? 'bg-blue-500' : 'bg-green-500'}`}></span>
                          {item.name}
                          <span className="text-xs text-gray-500">
                            ({item.type === 'category' ? 'تصنيف' : 'دولة'})
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Content Management - Only show when category is selected */}
          {selectedCategory && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Subcategories Panel */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    التصنيفات الفرعية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">

                {selectedCategory && (
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${selectedCategory.type === 'category' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                        <div>
                          <h3 className="font-medium text-blue-900">{selectedCategory.name}</h3>
                          <p className="text-sm text-blue-700">
                            {selectedCategory.type === 'category' ? 'تصنيف أساسي' : 'دولة'} - 
                            مُحدد للتصنيفات الفرعية
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Subcategories Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">التصنيفات الفرعية</h3>
                        <Dialog open={showAddSubcategory} onOpenChange={setShowAddSubcategory}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Plus className="h-4 w-4 ml-2" />
                              إضافة تصنيف فرعي
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>إضافة تصنيف فرعي جديد</DialogTitle>
                              <DialogDescription>
                                أضف تصنيف فرعي لـ {selectedCategory.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="nameAr">الاسم بالعربية</Label>
                                <Input
                                  id="nameAr"
                                  value={subcategoryForm.nameAr}
                                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                                  placeholder="اسم التصنيف الفرعي بالعربية"
                                />
                              </div>
                              <div>
                                <Label htmlFor="nameEn">الاسم بالإنجليزية</Label>
                                <Input
                                  id="nameEn"
                                  value={subcategoryForm.nameEn}
                                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                                  placeholder="اسم التصنيف الفرعي بالإنجليزية"
                                />
                              </div>
                              <div>
                                <Label>الأيقونة</Label>
                                <Tabs value={selectedIconCategory} onValueChange={setSelectedIconCategory} className="mt-2">
                                  <div className="mt-2">
                                    <select 
                                      value={selectedIconCategory} 
                                      onChange={(e) => setSelectedIconCategory(e.target.value)}
                                      className="w-full p-2 border rounded-md text-sm"
                                    >
                                      {Object.keys(iconCategories).map((category) => (
                                        <option key={category} value={category}>{category}</option>
                                      ))}
                                    </select>
                                  </div>
                                  {Object.entries(iconCategories).map(([category, icons]) => (
                                    <TabsContent key={category} value={category} className="mt-2">
                                      <div className="grid grid-cols-6 gap-2 p-3 border rounded-lg max-h-32 overflow-y-auto">
                                        {icons.map((iconName) => {
                                          const IconComponent = iconComponents[iconName] || Newspaper;
                                          return (
                                            <button
                                              key={iconName}
                                              type="button"
                                              onClick={() => setSubcategoryForm(prev => ({ ...prev, icon: iconName }))}
                                              className={`p-2 rounded-md border transition-colors ${
                                                subcategoryForm.icon === iconName 
                                                  ? 'bg-blue-100 border-blue-500' 
                                                  : 'hover:bg-gray-100'
                                              }`}
                                              title={iconName}
                                            >
                                              <IconComponent className="h-4 w-4 mx-auto" />
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </TabsContent>
                                  ))}
                                </Tabs>
                                <div className="mt-2 flex items-center gap-2">
                                  {(() => {
                                    const IconComponent = iconComponents[subcategoryForm.icon] || Newspaper;
                                    return <IconComponent className="h-4 w-4 text-blue-600" />;
                                  })()}
                                  <span className="text-sm text-gray-600">الأيقونة المحددة: {subcategoryForm.icon}</span>
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button
                                onClick={handleCreateSubcategory}
                                disabled={createSubcategoryMutation.isPending}
                              >
                                {createSubcategoryMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>

                      <DndContext 
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                      >
                        <SortableContext 
                          items={getFilteredSubcategories().map((sub: any) => sub.id.toString())}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="space-y-2">
                            {getFilteredSubcategories().map((subcategory: any) => (
                              <SortableSubcategoryItem
                                key={subcategory.id}
                                id={subcategory.id.toString()}
                                subcategory={subcategory}
                                onEdit={() => handleEditSubcategory(subcategory)}
                                onDelete={() => handleDeleteSubcategory(subcategory.id)}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                      {getFilteredSubcategories().length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Globe className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>لا توجد تصنيفات فرعية لهذا العنصر</p>
                          <p className="text-sm">أضف تصنيف فرعي للبدء</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* RSS Feeds Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Rss className="h-5 w-5" />
                  إدارة مصادر RSS
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  إجمالي المصادر: {Array.isArray(rssFeeds) ? rssFeeds.length : 0}
                </div>
                
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {Array.isArray(rssFeeds) && rssFeeds.map((feed: any) => (
                    <div key={feed.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium">{feed.name}</div>
                          <div className="text-sm text-gray-500">{feed.url}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={feed.status === 'active' ? 'default' : 'destructive'} className="text-xs">
                              {feed.status || 'غير محدد'}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {feed.language === 'ar' ? 'عربي' : 'إنجليزي'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch checked={feed.isActive} />
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!Array.isArray(rssFeeds) || rssFeeds.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      <Rss className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>لا توجد مصادر RSS</p>
                      <p className="text-sm">أضف مصدر RSS للبدء</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Edit Subcategory Dialog */}
        <Dialog open={showEditSubcategory} onOpenChange={setShowEditSubcategory}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل التصنيف الفرعي</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editNameAr">الاسم بالعربية</Label>
                <Input
                  id="editNameAr"
                  value={subcategoryForm.nameAr}
                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="editNameEn">الاسم بالإنجليزية</Label>
                <Input
                  id="editNameEn"
                  value={subcategoryForm.nameEn}
                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                />
              </div>
              <div>
                <Label>الأيقونة</Label>
                <Tabs value={selectedIconCategory} onValueChange={setSelectedIconCategory} className="mt-2">
                  <div className="mt-2">
                    <select 
                      value={selectedIconCategory} 
                      onChange={(e) => setSelectedIconCategory(e.target.value)}
                      className="w-full p-2 border rounded-md text-sm"
                    >
                      {Object.keys(iconCategories).map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  {Object.entries(iconCategories).map(([category, icons]) => (
                    <TabsContent key={category} value={category} className="mt-2">
                      <div className="grid grid-cols-6 gap-2 p-3 border rounded-lg max-h-32 overflow-y-auto">
                        {icons.map((iconName) => {
                          const IconComponent = iconComponents[iconName] || Newspaper;
                          return (
                            <button
                              key={iconName}
                              type="button"
                              onClick={() => setSubcategoryForm(prev => ({ ...prev, icon: iconName }))}
                              className={`p-2 rounded-md border transition-colors ${
                                subcategoryForm.icon === iconName 
                                  ? 'bg-blue-100 border-blue-500' 
                                  : 'hover:bg-gray-100'
                              }`}
                              title={iconName}
                            >
                              <IconComponent className="h-4 w-4 mx-auto" />
                            </button>
                          );
                        })}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
                <div className="mt-2 flex items-center gap-2">
                  {(() => {
                    const IconComponent = iconComponents[subcategoryForm.icon] || Newspaper;
                    return <IconComponent className="h-4 w-4 text-blue-600" />;
                  })()}
                  <span className="text-sm text-gray-600">الأيقونة المحددة: {subcategoryForm.icon}</span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleUpdateSubcategory}
                disabled={updateSubcategoryMutation.isPending}
              >
                {updateSubcategoryMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminDashboard>
  );
}