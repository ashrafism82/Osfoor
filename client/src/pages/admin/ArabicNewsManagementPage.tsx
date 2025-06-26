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

  // Icon categories for better organization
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
      'Shield', 'Lock', 'Key', 'ShieldCheck', 'AlertTriangle', 'Siren', 'Scale', 'Gavel'
    ],
    'التواصل': [
      'Phone', 'Mail', 'Send', 'Bell', 'Headphones', 'Speaker'
    ],
    'التعليم والثقافة': [
      'BookOpen', 'GraduationCap', 'Users', 'Palette', 'Camera', 'Flag'
    ],
    'الأدوات والكائنات': [
      'Settings', 'Wrench', 'Hammer', 'Scissors', 'Paperclip', 'Pin', 'Tag', 'Archive'
    ]
  };

  // Icon component mapping
  const iconComponents: { [key: string]: any } = {
    Newspaper, Rss, Mic, Radio, Tv, Megaphone, FileText, PenTool, Quote, MessageSquare,
    Globe, Map, MapPin, Mountain, Trees, Building, Factory, Store, Church, University, Landmark, Globe2, Compass, Navigation,
    Smartphone, Laptop, Cpu, Database, Wifi, Bluetooth, Battery, Monitor, Tablet, Watch, Microscope, Telescope, Atom, Dna, Rocket, Satellite, Zap, Lightbulb,
    Briefcase, TrendingUp, DollarSign, CreditCard, Calculator, PieChart, BarChart, Coins, Banknote, Wallet, HandCoins, Receipt,
    Trophy, Target, Medal, Crown, Star, Dice1, Puzzle, PartyPopper, Gift, Cake, Sparkles, Music, Film, Gamepad2,
    Stethoscope, Pill, Syringe, Thermometer, Bandage, Cross, Activity, HeartPulse, Brain, Ear, Heart,
    Car, Plane, Train, Ship, Truck, Bus, Fuel,
    Utensils, Coffee, Pizza, Wine, Apple, Carrot, ChefHat, UtensilsCrossed, ShoppingBag, Home,
    Sun, Cloud, CloudRain, Snowflake, Wind, Leaf, Flower, Bug,
    Shield, Lock, Key, ShieldCheck, AlertTriangle, Siren, Scale, Gavel,
    Phone, Mail, Send, Bell, Headphones, Speaker,
    BookOpen, GraduationCap, Users, Palette, Camera, Flag,
    Settings, Wrench, Hammer, Scissors, Paperclip, Pin, Tag, Archive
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

  // Icon Selector Component
  function IconSelector({ selectedIcon, onIconSelect }: { selectedIcon: string, onIconSelect: (icon: string) => void }) {
    const [selectedCategory, setSelectedCategory] = useState<string>(Object.keys(iconCategories)[0]);

    return (
      <div className="space-y-4">
        <Label>اختر الأيقونة</Label>
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="grid grid-cols-4 gap-1 h-auto p-1">
            {Object.keys(iconCategories).slice(0, 4).map((category) => (
              <TabsTrigger key={category} value={category} className="text-xs p-2">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsList className="grid grid-cols-4 gap-1 h-auto p-1 mt-1">
            {Object.keys(iconCategories).slice(4, 8).map((category) => (
              <TabsTrigger key={category} value={category} className="text-xs p-2">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsList className="grid grid-cols-4 gap-1 h-auto p-1 mt-1">
            {Object.keys(iconCategories).slice(8).map((category) => (
              <TabsTrigger key={category} value={category} className="text-xs p-2">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {Object.entries(iconCategories).map(([category, icons]) => (
            <TabsContent key={category} value={category} className="mt-4">
              <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto">
                {icons.map((iconName) => {
                  const IconComponent = iconComponents[iconName];
                  if (!IconComponent) return null;
                  
                  return (
                    <Button
                      key={iconName}
                      variant={selectedIcon === iconName ? "default" : "outline"}
                      size="sm"
                      className="h-12 w-12 p-2"
                      onClick={() => onIconSelect(iconName)}
                    >
                      <IconComponent className="h-5 w-5" />
                    </Button>
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
        
        {selectedIcon && iconComponents[selectedIcon] && (
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
            <span className="text-sm">الأيقونة المحددة:</span>
            {React.createElement(iconComponents[selectedIcon], { className: "h-5 w-5" })}
            <span className="text-sm font-medium">{selectedIcon}</span>
          </div>
        )}
      </div>
    );
  }

  const [feedKeywordInput, setFeedKeywordInput] = useState('');

  // Available icons for subcategories
  const availableIcons = [
    { name: 'Newspaper', icon: Newspaper, label: 'أخبار عامة' },
    { name: 'Globe', icon: Globe, label: 'عالمي' },
    { name: 'Trophy', icon: Trophy, label: 'رياضة' },
    { name: 'Briefcase', icon: Briefcase, label: 'أعمال' },
    { name: 'GraduationCap', icon: GraduationCap, label: 'تعليم' },
    { name: 'Stethoscope', icon: Stethoscope, label: 'صحة' },
    { name: 'Smartphone', icon: Smartphone, label: 'تكنولوجيا' },
    { name: 'Camera', icon: Camera, label: 'تصوير' },
    { name: 'Music', icon: Music, label: 'موسيقى' },
    { name: 'Film', icon: Film, label: 'سينما' },
    { name: 'Car', icon: Car, label: 'سيارات' },
    { name: 'Plane', icon: Plane, label: 'طيران' },
    { name: 'Building2', icon: Building2, label: 'عقارات' },
    { name: 'ShoppingBag', icon: ShoppingBag, label: 'تسوق' },
    { name: 'Utensils', icon: Utensils, label: 'طعام' },
    { name: 'Home', icon: Home, label: 'منزل' },
    { name: 'Users', icon: Users, label: 'مجتمع' },
    { name: 'Map', icon: Map, label: 'سفر' },
    { name: 'BookOpen', icon: BookOpen, label: 'كتب' },
    { name: 'Heart', icon: Heart, label: 'صحة ولياقة' },
    { name: 'Laptop', icon: Laptop, label: 'حاسوب' },
    { name: 'Gamepad2', icon: Gamepad2, label: 'ألعاب' },
    { name: 'Scale', icon: Scale, label: 'قانون' },
    { name: 'Gavel', icon: Gavel, label: 'محكمة' },
    { name: 'Shield', icon: Shield, label: 'أمان' },
    { name: 'Flag', icon: Flag, label: 'سياسة' },
    { name: 'Zap', icon: Zap, label: 'طاقة' },
    { name: 'Lightbulb', icon: Lightbulb, label: 'إبداع' },
    { name: 'Palette', icon: Palette, label: 'فن' }
  ];

  const getIconComponent = (iconName: string) => {
    const iconData = availableIcons.find(icon => icon.name === iconName);
    return iconData ? iconData.icon : Newspaper;
  };

  // Fetch data
  const { data: allCategories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/admin/all-categories'],
  });

  const { data: subcategories } = useQuery({
    queryKey: ['/api/subcategories'],
  });

  const { data: feeds, refetch: refetchFeeds } = useQuery({
    queryKey: ['/api/rss-feeds'],
    staleTime: 5000, // Refresh more frequently to show status updates
  });

  // Mutations
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create subcategory');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      setShowAddSubcategory(false);
      // Reset form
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
    mutationFn: async (subcategories: any[]) => {
      const response = await fetch('/api/admin/subcategories/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subcategories })
      });
      if (!response.ok) throw new Error('Failed to reorder subcategories');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      toast({
        title: "تم إعادة ترتيب التصنيفات الفرعية",
        description: "تم حفظ الترتيب الجديد بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في إعادة الترتيب",
        description: error.message || "حدث خطأ أثناء إعادة ترتيب التصنيفات الفرعية",
        variant: "destructive",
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
    }
  });

  // Update subcategory mutation
  const updateSubcategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/admin/subcategories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      setShowEditSubcategory(false);
      setEditingSubcategory(null);
      toast({
        title: "تم تحديث التصنيف الفرعي",
        description: "تم تحديث التصنيف الفرعي بنجاح",
      });
    }
  });

  // Delete subcategory mutation
  const deleteSubcategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/subcategories/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete subcategory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      toast({
        title: "تم حذف التصنيف الفرعي",
        description: "تم حذف التصنيف الفرعي بنجاح",
      });
    }
  });

  // Update RSS feed mutation
  const updateFeedMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/rss-feeds/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      setShowEditFeed(false);
      setEditingFeed(null);
      toast({
        title: "تم تحديث مصدر RSS",
        description: "تم تحديث مصدر RSS بنجاح",
      });
    }
  });

  // Delete RSS feed mutation
  const deleteFeedMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/rss-feeds/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete feed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rss-feeds'] });
      toast({
        title: "تم حذف مصدر RSS",
        description: "تم حذف مصدر RSS بنجاح",
      });
    }
  });

  // Helper functions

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

  const handleEditSubcategory = (subcategory: any) => {
    setEditingSubcategory(subcategory);
    setSubcategoryForm({
      nameAr: subcategory.nameAr || subcategory.name,
      nameEn: subcategory.nameEn || '',
      icon: subcategory.icon || 'Newspaper',
      isActive: subcategory.isActive,
      sortOrder: subcategory.sortOrder || 0
    });
    setShowEditSubcategory(true);
  };

  const handleEditFeed = (feed: any) => {
    setEditingFeed(feed);
    setFeedForm({
      name: feed.name,
      url: feed.url,
      language: feed.language || 'ar',
      keywords: feed.keywords || [],
      isActive: feed.isActive,
      updateFrequency: feed.updateFrequency || 60,
      feedWeight: feed.feedWeight || 1.0
    });
    setShowEditFeed(true);
  };

  const handleToggleSubcategoryStatus = (subcategory: any) => {
    updateSubcategoryMutation.mutate({
      id: subcategory.id,
      data: { isActive: !subcategory.isActive }
    });
  };

  const handleToggleFeedStatus = (feed: any) => {
    updateFeedMutation.mutate({
      id: feed.id,
      data: { isActive: !feed.isActive }
    });
  };

  const handleDeleteSubcategory = (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا التصنيف الفرعي؟')) {
      deleteSubcategoryMutation.mutate(id);
    }
  };

  const handleDeleteFeed = (id: number) => {
    if (confirm('هل أنت متأكد من حذف مصدر RSS هذا؟')) {
      deleteFeedMutation.mutate(id);
    }
  };

  const handleCreateSubcategory = () => {
    if (!selectedCategory) return;
    
    const data = {
      ...subcategoryForm,
      categoryId: selectedCategory.type === 'category' ? selectedCategory.originalId : null,
      countryId: selectedCategory.type === 'country' ? selectedCategory.originalId : null
    };
    
    createSubcategoryMutation.mutate(data);
  };

  const handleUpdateSubcategory = () => {
    if (!editingSubcategory) return;
    
    const data = {
      ...subcategoryForm,
      categoryId: editingSubcategory.categoryId,
      countryId: editingSubcategory.countryId
    };
    
    updateSubcategoryMutation.mutate({
      id: editingSubcategory.id,
      data
    });
  };

  const handleCreateFeed = () => {
    if (!selectedSubcategoryId) return;
    
    const data = {
      ...feedForm,
      subcategoryId: selectedSubcategoryId
    };
    
    createFeedMutation.mutate(data);
  };

  const handleUpdateFeed = () => {
    if (!editingFeed) return;
    
    const data = {
      ...feedForm,
      subcategoryId: editingFeed.subcategoryId
    };
    
    updateFeedMutation.mutate({
      id: editingFeed.id,
      data
    });
  };

  const getFilteredSubcategories = () => {
    if (!selectedCategory || !Array.isArray(subcategories)) return [];
    
    return subcategories.filter((sub: any) => {
      if (selectedCategory.type === 'category') {
        return sub.categoryId === selectedCategory.originalId;
      } else {
        return sub.countryId === selectedCategory.originalId;
      }
    });
  };

  const getFilteredFeeds = () => {
    if (!Array.isArray(feeds) || !selectedSubcategoryId) return [];
    
    // Only show feeds for the specifically selected subcategory
    return feeds.filter((feed: any) => feed.subcategoryId === selectedSubcategoryId);
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إعدادات الأخبار</h1>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                let previewUrl = '/';
                
                if (selectedCategory) {
                  console.log('Selected category:', selectedCategory); // Debug log
                  
                  if (selectedCategory.type === 'category') {
                    // Map to existing English category routes - handle multiple possible names
                    const categoryMappings: Record<string, string> = {
                      'Politics': '/politics',
                      'politics': '/politics',
                      'POLITICS': '/politics',
                      'سياسة': '/politics',
                      'Business': '/business',
                      'business': '/business', 
                      'Sports': '/sports',
                      'sports': '/sports',
                      'Technology': '/technology',
                      'technology': '/technology',
                      'Entertainment': '/entertainment',
                      'entertainment': '/entertainment',
                      'Science': '/science',
                      'science': '/science',
                      'Health': '/health',
                      'health': '/health',
                      'Culture': '/culture',
                      'culture': '/culture',
                      'Religion': '/religion',
                      'religion': '/religion',
                      'YouTube': '/youtube',
                      'youtube': '/youtube',
                      'Twitter': '/twitter',
                      'twitter': '/twitter'
                    };
                    
                    // Use nameEn field for mapping since name field contains Arabic
                    const categoryKey = selectedCategory.nameEn || selectedCategory.name;
                    previewUrl = categoryMappings[categoryKey] || 
                                categoryMappings[categoryKey?.toLowerCase()] || 
                                '/';
                                
                    console.log('Category nameEn:', selectedCategory.nameEn, 'name:', selectedCategory.name, 'Preview URL:', previewUrl); // Debug log
                  } else if (selectedCategory.type === 'country') {
                    // Map to existing country routes
                    const countryMappings: Record<string, string> = {
                      'Saudi Arabia': '/countries/saudi-arabia',
                      'UAE': '/countries/uae',
                      'Egypt': '/countries/egypt',
                      'Qatar': '/countries/qatar',
                      'Kuwait': '/countries/kuwait',
                      'Bahrain': '/countries/bahrain',
                      'Oman': '/countries/oman',
                      'Jordan': '/countries/jordan',
                      'Lebanon': '/countries/lebanon',
                      'Syria': '/countries/syria',
                      'Iraq': '/countries/iraq',
                      'Palestine': '/countries/palestine',
                      'Morocco': '/countries/morocco',
                      'Algeria': '/countries/algeria',
                      'Tunisia': '/countries/tunisia',
                      'Libya': '/countries/libya',
                      'Sudan': '/countries/sudan',
                      'Somalia': '/countries/somalia',
                      'Djibouti': '/countries/djibouti',
                      'Comoros': '/countries/comoros',
                      'Mauritania': '/countries/mauritania',
                      'Yemen': '/countries/yemen'
                    };
                    const countryKey = selectedCategory.nameEn || selectedCategory.name;
                    previewUrl = countryMappings[countryKey] || '/countries';
                  }
                }
                
                window.open(previewUrl, '_blank');
              }}
              disabled={!selectedCategory}
            >
              <Eye className="h-4 w-4 ml-2" />
              {selectedCategory ? `معاينة ${selectedCategory.nameAr || selectedCategory.name}` : 'معاينة الصفحة'}
            </Button>

          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات والدول</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{Array.isArray(allCategories) ? allCategories.length : 0}</div>
              <p className="text-xs text-muted-foreground">تصنيف وبلد (31 عنصر)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات الفرعية</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{Array.isArray(subcategories) ? subcategories.length : 0}</div>
              <p className="text-xs text-muted-foreground">تصنيف فرعي</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مصادر RSS</CardTitle>
              <Rss className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{Array.isArray(feeds) ? feeds.length : 0}</div>
              <p className="text-xs text-muted-foreground">مصدر نشط</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">حالة النظام</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">مباشر</div>
              <p className="text-xs text-muted-foreground">تحديثات لحظية</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories Panel */}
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
                          {item.flag && <span>{item.flag}</span>}
                          <span>{item.name}</span>
                          <span className="text-xs text-gray-500">({item.type === 'category' ? 'تصنيف' : 'دولة'})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedCategory && (
                  <div className="space-y-6">
                    {/* Selected Category Info */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        {selectedCategory.flag && <span className="text-2xl">{selectedCategory.flag}</span>}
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
                                إضافة تصنيف فرعي جديد لـ {selectedCategory.name}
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
                                  <TabsList className="grid w-full grid-cols-3 text-xs">
                                    {Object.keys(iconCategories).slice(0, 3).map((category) => (
                                      <TabsTrigger key={category} value={category} className="text-xs">
                                        {category.split(' ')[0]}
                                      </TabsTrigger>
                                    ))}
                                  </TabsList>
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
                <Select onValueChange={(value) => setSelectedSubcategoryId(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder={selectedCategory ? "اختر التصنيف الفرعي" : "اختر تصنيف أو دولة أولاً"} />
                  </SelectTrigger>
                  <SelectContent>
                    {getFilteredSubcategories().map((subcategory: any) => (
                      <SelectItem key={subcategory.id} value={subcategory.id.toString()}>
                        {subcategory.nameAr || subcategory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Dialog open={showAddFeed} onOpenChange={setShowAddFeed}>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      disabled={!selectedSubcategoryId}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة مصدر RSS
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>إضافة مصدر RSS جديد</DialogTitle>
                      <DialogDescription>
                        إضافة مصدر RSS جديد للتصنيف الفرعي المحدد
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="feedName">اسم المصدر</Label>
                        <Input
                          id="feedName"
                          value={feedForm.name}
                          onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="اسم مصدر RSS"
                        />
                      </div>
                      <div>
                        <Label htmlFor="feedUrl">رابط RSS</Label>
                        <Input
                          id="feedUrl"
                          value={feedForm.url}
                          onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                          placeholder="https://example.com/feed.xml"
                        />
                      </div>
                      <div>
                        <Label>اللغة</Label>
                        <Select onValueChange={(value: 'ar' | 'en') => setFeedForm(prev => ({ ...prev, language: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر اللغة" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ar">العربية</SelectItem>
                            <SelectItem value="en">الإنجليزية</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>الكلمات المفتاحية للتصفية</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={feedKeywordInput}
                            onChange={(e) => setFeedKeywordInput(e.target.value)}
                            placeholder="أضف كلمة مفتاحية للتصفية"
                            onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                          />
                          <Button type="button" onClick={addFeedKeyword} size="sm">
                            إضافة
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {feedForm.keywords.map((keyword, index) => (
                            <Badge key={index} variant="secondary" className="cursor-pointer"
                              onClick={() => removeFeedKeyword(keyword)}>
                              {keyword} ×
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          ستعرض الأخبار التي تحتوي على هذه الكلمات المفتاحية فقط
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleCreateFeed}
                        disabled={createFeedMutation.isPending}
                      >
                        {createFeedMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="space-y-2">
                  {getFilteredFeeds().slice(0, 5).map((feed: any) => (
                    <div key={feed.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-medium">{feed.name}</div>
                          {/* RSS Feed Status Indicator */}
                          {feed.status === 'blocked' && (
                            <Badge variant="destructive" className="text-xs">
                              🚫 محظور (403)
                            </Badge>
                          )}
                          {feed.status === 'error' && (
                            <Badge variant="destructive" className="text-xs">
                              ⚠️ خطأ
                            </Badge>
                          )}
                          {feed.status === 'active' && feed.lastSuccessfulFetch && (
                            <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                              ✓ يعمل
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">{feed.url}</div>
                        {feed.lastError && (
                          <div className="text-xs text-red-600 mt-1 p-1 bg-red-50 rounded">
                            آخر خطأ: {feed.lastError}
                          </div>
                        )}
                        {feed.lastChecked && (
                          <div className="text-xs text-gray-400 mt-1">
                            آخر فحص: {new Date(feed.lastChecked).toLocaleString('ar-SA')}
                          </div>
                        )}
                        {feed.keywords && feed.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="text-xs text-gray-600">الكلمات المفتاحية:</span>
                            {feed.keywords.map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={feed.isActive} 
                            onCheckedChange={() => handleToggleFeedStatus(feed)}
                            className="data-[state=checked]:bg-green-600"
                          />
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            feed.isActive 
                              ? 'bg-green-100 text-green-800 border border-green-200' 
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}>
                            {feed.isActive ? '✓ نشط' : '○ معطل'}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="hover:bg-blue-50 hover:border-blue-300"
                            onClick={() => handleEditFeed(feed)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="hover:bg-red-50 hover:border-red-300 hover:text-red-600"
                            onClick={() => handleDeleteFeed(feed.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {getFilteredFeeds().length === 0 && selectedSubcategoryId && (
                    <div className="text-center py-8 text-gray-500">
                      <Rss className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>لا توجد مصادر RSS لهذا التصنيف الفرعي</p>
                      <p className="text-sm">أضف مصدر RSS جديد لهذا التصنيف الفرعي</p>
                    </div>
                  )}
                  {!selectedSubcategoryId && (
                    <div className="text-center py-8 text-gray-500">
                      <Rss className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>اختر تصنيف فرعي محدد لعرض مصادر RSS</p>
                      <p className="text-sm">مصادر RSS تظهر فقط بعد اختيار تصنيف فرعي</p>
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
              <DialogDescription>
                تعديل بيانات التصنيف الفرعي
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editNameAr">الاسم بالعربية</Label>
                <Input
                  id="editNameAr"
                  value={subcategoryForm.nameAr}
                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameAr: e.target.value }))}
                  placeholder="اسم التصنيف الفرعي بالعربية"
                />
              </div>
              <div>
                <Label htmlFor="editNameEn">الاسم بالإنجليزية</Label>
                <Input
                  id="editNameEn"
                  value={subcategoryForm.nameEn}
                  onChange={(e) => setSubcategoryForm(prev => ({ ...prev, nameEn: e.target.value }))}
                  placeholder="اسم التصنيف الفرعي بالإنجليزية"
                />
              </div>
              <div>
                <Label>الأيقونة</Label>
                <div className="grid grid-cols-5 gap-2 mt-2 p-3 border rounded-lg max-h-32 overflow-y-auto">
                  {availableIcons.map((iconOption) => {
                    const IconComponent = iconOption.icon;
                    return (
                      <button
                        key={iconOption.name}
                        type="button"
                        onClick={() => setSubcategoryForm(prev => ({ ...prev, icon: iconOption.name }))}
                        className={`p-2 rounded-md border transition-colors ${
                          subcategoryForm.icon === iconOption.name 
                            ? 'bg-blue-100 border-blue-500' 
                            : 'hover:bg-gray-100'
                        }`}
                        title={iconOption.label}
                      >
                        <IconComponent className="h-5 w-5 mx-auto" />
                      </button>
                    );
                  })}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  الأيقونة المحددة: {availableIcons.find(i => i.name === subcategoryForm.icon)?.label}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="editIsActive"
                  checked={subcategoryForm.isActive}
                  onCheckedChange={(checked) => setSubcategoryForm(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="editIsActive">تفعيل التصنيف الفرعي</Label>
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

        {/* Edit RSS Feed Dialog */}
        <Dialog open={showEditFeed} onOpenChange={setShowEditFeed}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل مصدر RSS</DialogTitle>
              <DialogDescription>
                تعديل بيانات مصدر RSS
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editFeedName">اسم المصدر</Label>
                <Input
                  id="editFeedName"
                  value={feedForm.name}
                  onChange={(e) => setFeedForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="اسم مصدر RSS"
                />
              </div>
              <div>
                <Label htmlFor="editFeedUrl">رابط RSS</Label>
                <Input
                  id="editFeedUrl"
                  value={feedForm.url}
                  onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://example.com/feed.xml"
                />
              </div>
              <div>
                <Label>اللغة</Label>
                <Select value={feedForm.language} onValueChange={(value: 'ar' | 'en') => setFeedForm(prev => ({ ...prev, language: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر اللغة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">الإنجليزية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="editUpdateFrequency">تكرار التحديث (دقيقة)</Label>
                <Input
                  id="editUpdateFrequency"
                  type="number"
                  value={feedForm.updateFrequency}
                  onChange={(e) => setFeedForm(prev => ({ ...prev, updateFrequency: parseInt(e.target.value) || 60 }))}
                  placeholder="60"
                />
              </div>
              <div>
                <Label htmlFor="editFeedWeight">وزن المصدر</Label>
                <Input
                  id="editFeedWeight"
                  type="number"
                  step="0.1"
                  value={feedForm.feedWeight}
                  onChange={(e) => setFeedForm(prev => ({ ...prev, feedWeight: parseFloat(e.target.value) || 1.0 }))}
                  placeholder="1.0"
                />
              </div>
              <div>
                <Label>الكلمات المفتاحية للتصفية</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={feedKeywordInput}
                    onChange={(e) => setFeedKeywordInput(e.target.value)}
                    placeholder="أضف كلمة مفتاحية للتصفية"
                    onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                  />
                  <Button type="button" onClick={addFeedKeyword} size="sm">
                    إضافة
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {feedForm.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer"
                      onClick={() => removeFeedKeyword(keyword)}>
                      {keyword} ×
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  ستعرض الأخبار التي تحتوي على هذه الكلمات المفتاحية فقط
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="editFeedIsActive"
                  checked={feedForm.isActive}
                  onCheckedChange={(checked) => setFeedForm(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="editFeedIsActive">تفعيل المصدر</Label>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleUpdateFeed}
                disabled={updateFeedMutation.isPending}
              >
                {updateFeedMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* System Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              حالة النظام - 31 عنصر متاح
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Settings className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-green-800 mb-2">لوحة التحكم الموحدة</h4>
                  <p className="text-sm text-green-700">
                    يعرض نظام إدارة المحتوى الآن 31 عنصرًا في القائمة المنسدلة: 9 تصنيفات أساسية + 22 دولة.
                    كل دولة تعمل كفئة مستقلة يمكن أن تحتوي على تصنيفات فرعية ومصادر RSS خاصة بها.
                  </p>
                  <div className="mt-3 text-xs text-green-600">
                    البيانات المتاحة: {Array.isArray(allCategories) ? allCategories.length : 0} عنصر، 
                    {Array.isArray(subcategories) ? subcategories.length : 0} تصنيف فرعي، 
                    {Array.isArray(feeds) ? feeds.length : 0} مصدر RSS
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div> 
    </AdminDashboard>
  );
}