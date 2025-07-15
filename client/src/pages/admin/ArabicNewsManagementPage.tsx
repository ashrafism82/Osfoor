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
import { 
  Plus, Edit, Trash2, RotateCw, Globe, Rss, Eye, EyeOff, Settings, RefreshCw,
  Newspaper, BookOpen, Trophy, Heart, Car, Plane, Building2, 
  Briefcase, GraduationCap, Users, Map, Camera, Music, Film,
  ShoppingBag, Utensils, Home, Smartphone, Laptop, Gamepad2,
  Stethoscope, Scale, Gavel, Shield, Flag, Zap, Lightbulb, Palette,
  GripVertical, Search, ChevronDown, DollarSign,
  // News & Media
  Tv, Radio, Megaphone, Mic, Video, FileText, Calendar, Clock,
  // Politics & Government
  Building, Vote, Landmark, Crown, Scroll,
  // Business & Finance
  TrendingUp, TrendingDown, Euro, PoundSterling, Bitcoin,
  CreditCard, Wallet, PiggyBank, Calculator, BarChart3, LineChart,
  // Sports & Activities
  Bike, Medal, Award, Target, Dumbbell,
  // Technology & Science
  Computer, Monitor, HardDrive, Cpu, Wifi, Bluetooth,
  Microscope, TestTube, Atom, Rocket, Satellite, Globe2,
  // Health & Medicine
  Pill, Syringe, Thermometer, HeartPulse, Brain, Cross,
  Ambulance, Hospital, Activity,
  // Entertainment & Culture
  Theater, Brush, Mic2, Headphones, Speaker,
  Guitar, Piano, Ticket,
  // Transportation & Travel
  Ship, Train, Bus, Truck,
  MapPin, Compass, Luggage, Hotel, Mountain,
  // Food & Lifestyle
  Coffee, Pizza, Wine, ChefHat, UtensilsCrossed, Apple,
  // Education & Learning
  Library, Pen, Pencil, Ruler, Glasses, Presentation,
  // Nature & Environment
  TreePine, Flower, Sun, Cloud, Snowflake, Umbrella,
  Leaf, Sprout, Waves,
  // Social & Community
  MessageCircle, Share, ThumbsUp, ThumbsDown, Star,
  Handshake, UserPlus, UserMinus, Group, Baby,
  // Security & Safety
  Lock, Unlock, Key, ShieldCheck, AlertTriangle, Bell, Fingerprint,
  // Tools & Utilities
  Wrench, Hammer, Cog, Power, Battery, Plug, Archive, Folder, File,
  // Geography & Maps
  Navigation, Route, Signpost, Milestone, 
  Earth, Palmtree, Tent, 
  Church, Castle, Factory,
  TreeDeciduous, Moon, Wind
} from "lucide-react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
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

// Global icon component function - accessible to all components
const getGlobalIconComponent = (iconName: string, feeds?: any[]) => {
  // Check if it's a favicon
  if (iconName && iconName.startsWith('favicon-')) {
    const feedId = parseInt(iconName.replace('favicon-', ''));
    const feed = Array.isArray(feeds) ? feeds.find((f: any) => f.id === feedId) : null;
    
    if (feed) {
      try {
        // Enhanced domain mapping for RSS proxy services and direct feeds
        const getDomainForFavicon = (feedUrl: string, feedName: string): string => {
          const urlObj = new URL(feedUrl);
          const hostname = urlObj.hostname;
          
          // RSS.app generated feeds - extract original website from feed name
          if (hostname === 'rss.app') {
            const nameToFaviconDomain: Record<string, string> = {
              'المصري اليوم': 'almasryalyoum.com',
              'Al Masry Al Youm': 'almasryalyoum.com',
              'الجزيرة': 'aljazeera.net',
              'Al Jazeera': 'aljazeera.net',
              'سكاي نيوز عربي': 'skynewsarabia.com',
              'Sky News Arabia': 'skynewsarabia.com',
              'بي بي سي عربي': 'bbc.com',
              'BBC Arabic': 'bbc.com',
              'العربية': 'alarabiya.net',
              'Al Arabiya': 'alarabiya.net',
              'الشرق الأوسط': 'aawsat.com',
              'Asharq Al-Awsat': 'aawsat.com',
              'روسيا اليوم': 'rt.com',
              'Russia Today': 'rt.com'
            };
            
            // Check feed name against known mappings
            for (const [name, domain] of Object.entries(nameToFaviconDomain)) {
              if (feedName.includes(name)) {
                return domain;
              }
            }
            
            // If no specific mapping found, try to extract from feed name
            // For feeds like "Site Name RSS" or similar patterns
            const cleanName = feedName.toLowerCase().replace(/rss|feed|xml|news|أخبار/g, '').trim();
            if (cleanName.includes('masry') || cleanName.includes('مصري')) return 'almasryalyoum.com';
            if (cleanName.includes('jazeera') || cleanName.includes('جزيرة')) return 'aljazeera.net';
            if (cleanName.includes('sky') || cleanName.includes('سكاي')) return 'skynewsarabia.com';
            if (cleanName.includes('russia') || cleanName.includes('روسيا') || cleanName.includes('rt')) return 'rt.com';
            
            // Fallback for RSS.app feeds
            return 'rss.app';
          }
          
          // Direct domain mappings for feed proxies
          const directDomainMapping: Record<string, string> = {
            'feedfry.com': 'aljazeera.net',
            'feeds.skynewsarabia.com': 'skynewsarabia.com',
            'www.bbc.co.uk': 'bbc.com',
            'feeds.bbci.co.uk': 'bbc.com',
            'rss.cnn.com': 'cnn.com',
            'feeds.reuters.com': 'reuters.com'
          };
          
          return directDomainMapping[hostname] || hostname;
        };
        
        const faviconDomain = getDomainForFavicon(feed.url, feed.name);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=32`;
        return (
          <img 
            src={faviconUrl} 
            alt={feed.name}
            className="h-5 w-5 object-contain favicon-orange-theme"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              img.style.display = 'none';
              const parent = img.parentElement;
              if (parent) {
                const fallbackIcon = document.createElement('div');
                fallbackIcon.innerHTML = '📡';
                fallbackIcon.className = 'h-5 w-5 flex items-center justify-center text-[#EC4E20]';
                parent.appendChild(fallbackIcon);
              }
            }}
          />
        );
      } catch (error) {
        console.warn('Invalid RSS feed URL for favicon:', feed.url);
        // Fall through to default icon handling
      }
    } else {
      console.warn('RSS feed not found for favicon ID:', feedId);
      // Fall through to default icon handling
    }
  }
  
  // Standard Lucide icons - use the global enhanced library
  
  const iconData = enhancedAvailableIcons.find((icon: any) => icon.name === iconName);
  const IconComponent = iconData ? iconData.icon : Newspaper;
  return <IconComponent className="h-5 w-5 text-[#EC4E20]" />;
};

// Sortable Item Component for Subcategories
function SortableSubcategoryItem({ subcategory, feeds, onEdit, onDelete, onToggleStatus }: { 
  subcategory: any,
  feeds?: any[],
  onEdit: (subcategory: any) => void,
  onDelete: (id: number) => void,
  onToggleStatus: (subcategory: any) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subcategory.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between p-3 border rounded-lg"
    >
      <div className="flex items-center gap-3">
        <button
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="p-2 bg-blue-50 rounded-lg">
          {getGlobalIconComponent(subcategory.icon || 'Newspaper', feeds)}
        </div>
        <div>
          <div className="font-medium">{subcategory.nameAr || subcategory.name}</div>
          <div className="text-sm text-gray-500">{subcategory.nameEn}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center">
          <Switch 
            checked={subcategory.isActive} 
            onCheckedChange={() => onToggleStatus(subcategory)}
          />
        </div>
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline"
            className="hover:bg-blue-50 hover:border-blue-300"
            onClick={() => onEdit(subcategory)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            className="hover:bg-red-50 hover:border-red-300 hover:text-red-600"
            onClick={() => onDelete(subcategory.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Enhanced comprehensive icon library organized by categories
const enhancedAvailableIcons = [
  // إعلام وأخبار
  { name: 'Newspaper', icon: Newspaper, label: 'أخبار عامة', category: 'إعلام وأخبار' },
  { name: 'Tv', icon: Tv, label: 'تلفزيون', category: 'إعلام وأخبار' },
  { name: 'Radio', icon: Radio, label: 'راديو', category: 'إعلام وأخبار' },
  { name: 'Megaphone', icon: Megaphone, label: 'إعلانات', category: 'إعلام وأخبار' },
  { name: 'Mic', icon: Mic, label: 'ميكروفون', category: 'إعلام وأخبار' },
  { name: 'Video', icon: Video, label: 'فيديو', category: 'إعلام وأخبار' },
  { name: 'FileText', icon: FileText, label: 'مقالات', category: 'إعلام وأخبار' },
  { name: 'Calendar', icon: Calendar, label: 'تقويم', category: 'إعلام وأخبار' },
  { name: 'Clock', icon: Clock, label: 'وقت', category: 'إعلام وأخبار' },
  
  // سياسة وحكومة
  { name: 'Building', icon: Building, label: 'مباني حكومية', category: 'سياسة وحكومة' },
  { name: 'Vote', icon: Vote, label: 'انتخابات', category: 'سياسة وحكومة' },
  { name: 'Landmark', icon: Landmark, label: 'معالم', category: 'سياسة وحكومة' },
  { name: 'Crown', icon: Crown, label: 'ملكية', category: 'سياسة وحكومة' },
  { name: 'Scroll', icon: Scroll, label: 'قوانين', category: 'سياسة وحكومة' },
  { name: 'Flag', icon: Flag, label: 'سياسة', category: 'سياسة وحكومة' },
  { name: 'Globe', icon: Globe, label: 'عالمي', category: 'سياسة وحكومة' },
  { name: 'Shield', icon: Shield, label: 'أمان', category: 'سياسة وحكومة' },
  
  // أعمال ومالية
  { name: 'TrendingUp', icon: TrendingUp, label: 'نمو', category: 'أعمال ومالية' },
  { name: 'TrendingDown', icon: TrendingDown, label: 'انخفاض', category: 'أعمال ومالية' },
  { name: 'DollarSign', icon: DollarSign, label: 'دولار', category: 'أعمال ومالية' },
  { name: 'Euro', icon: Euro, label: 'يورو', category: 'أعمال ومالية' },
  { name: 'Bitcoin', icon: Bitcoin, label: 'بيتكوين', category: 'أعمال ومالية' },
  { name: 'CreditCard', icon: CreditCard, label: 'بطاقة ائتمان', category: 'أعمال ومالية' },
  { name: 'Wallet', icon: Wallet, label: 'محفظة', category: 'أعمال ومالية' },
  { name: 'Calculator', icon: Calculator, label: 'حاسبة', category: 'أعمال ومالية' },
  { name: 'BarChart3', icon: BarChart3, label: 'مخططات', category: 'أعمال ومالية' },
  { name: 'Briefcase', icon: Briefcase, label: 'أعمال', category: 'أعمال ومالية' },
  
  // رياضة وأنشطة
  { name: 'Trophy', icon: Trophy, label: 'رياضة', category: 'رياضة وأنشطة' },
  { name: 'Medal', icon: Medal, label: 'ميدالية', category: 'رياضة وأنشطة' },
  { name: 'Award', icon: Award, label: 'جائزة', category: 'رياضة وأنشطة' },
  { name: 'Target', icon: Target, label: 'هدف', category: 'رياضة وأنشطة' },
  { name: 'Dumbbell', icon: Dumbbell, label: 'لياقة', category: 'رياضة وأنشطة' },
  { name: 'Bike', icon: Bike, label: 'دراجة', category: 'رياضة وأنشطة' },
  
  // تكنولوجيا وعلوم
  { name: 'Smartphone', icon: Smartphone, label: 'تقنية', category: 'تكنولوجيا وعلوم' },
  { name: 'Computer', icon: Computer, label: 'حاسوب', category: 'تكنولوجيا وعلوم' },
  { name: 'Laptop', icon: Laptop, label: 'لابتوب', category: 'تكنولوجيا وعلوم' },
  { name: 'Monitor', icon: Monitor, label: 'شاشة', category: 'تكنولوجيا وعلوم' },
  { name: 'Wifi', icon: Wifi, label: 'واي فاي', category: 'تكنولوجيا وعلوم' },
  { name: 'Bluetooth', icon: Bluetooth, label: 'بلوتوث', category: 'تكنولوجيا وعلوم' },
  { name: 'Microscope', icon: Microscope, label: 'مجهر', category: 'تكنولوجيا وعلوم' },
  { name: 'TestTube', icon: TestTube, label: 'أنبوب اختبار', category: 'تكنولوجيا وعلوم' },
  { name: 'Atom', icon: Atom, label: 'ذرة', category: 'تكنولوجيا وعلوم' },
  { name: 'Rocket', icon: Rocket, label: 'صاروخ', category: 'تكنولوجيا وعلوم' },
  { name: 'Satellite', icon: Satellite, label: 'قمر صناعي', category: 'تكنولوجيا وعلوم' },
  { name: 'Zap', icon: Zap, label: 'طاقة', category: 'تكنولوجيا وعلوم' },
  { name: 'Lightbulb', icon: Lightbulb, label: 'إبداع', category: 'تكنولوجيا وعلوم' },
  
  // صحة وطب
  { name: 'Stethoscope', icon: Stethoscope, label: 'طب', category: 'صحة وطب' },
  { name: 'Heart', icon: Heart, label: 'صحة ولياقة', category: 'صحة وطب' },
  { name: 'Pill', icon: Pill, label: 'دواء', category: 'صحة وطب' },
  { name: 'Syringe', icon: Syringe, label: 'حقنة', category: 'صحة وطب' },
  { name: 'Thermometer', icon: Thermometer, label: 'ميزان حرارة', category: 'صحة وطب' },
  { name: 'HeartPulse', icon: HeartPulse, label: 'نبضات القلب', category: 'صحة وطب' },
  { name: 'Brain', icon: Brain, label: 'دماغ', category: 'صحة وطب' },
  { name: 'Cross', icon: Cross, label: 'صحة', category: 'صحة وطب' },
  { name: 'Ambulance', icon: Ambulance, label: 'إسعاف', category: 'صحة وطب' },
  { name: 'Hospital', icon: Hospital, label: 'مستشفى', category: 'صحة وطب' },
  { name: 'Activity', icon: Activity, label: 'نشاط', category: 'صحة وطب' },
  
  // ترفيه وثقافة
  { name: 'Camera', icon: Camera, label: 'تصوير', category: 'ترفيه وثقافة' },
  { name: 'Music', icon: Music, label: 'موسيقى', category: 'ترفيه وثقافة' },
  { name: 'Film', icon: Film, label: 'سينما', category: 'ترفيه وثقافة' },
  { name: 'Theater', icon: Theater, label: 'مسرح', category: 'ترفيه وثقافة' },
  { name: 'Brush', icon: Brush, label: 'رسم', category: 'ترفيه وثقافة' },
  { name: 'Mic2', icon: Mic2, label: 'غناء', category: 'ترفيه وثقافة' },
  { name: 'Headphones', icon: Headphones, label: 'سماعات', category: 'ترفيه وثقافة' },
  { name: 'Speaker', icon: Speaker, label: 'مكبر صوت', category: 'ترفيه وثقافة' },
  { name: 'Guitar', icon: Guitar, label: 'جيتار', category: 'ترفيه وثقافة' },
  { name: 'Piano', icon: Piano, label: 'بيانو', category: 'ترفيه وثقافة' },
  { name: 'Ticket', icon: Ticket, label: 'تذكرة', category: 'ترفيه وثقافة' },
  { name: 'Palette', icon: Palette, label: 'فن', category: 'ترفيه وثقافة' },
  
  // نقل وسفر
  { name: 'Car', icon: Car, label: 'سيارات', category: 'نقل وسفر' },
  { name: 'Plane', icon: Plane, label: 'طيران', category: 'نقل وسفر' },
  { name: 'Ship', icon: Ship, label: 'سفينة', category: 'نقل وسفر' },
  { name: 'Train', icon: Train, label: 'قطار', category: 'نقل وسفر' },
  { name: 'Bus', icon: Bus, label: 'حافلة', category: 'نقل وسفر' },
  { name: 'Truck', icon: Truck, label: 'شاحنة', category: 'نقل وسفر' },
  { name: 'MapPin', icon: MapPin, label: 'موقع', category: 'نقل وسفر' },
  { name: 'Compass', icon: Compass, label: 'بوصلة', category: 'نقل وسفر' },
  { name: 'Luggage', icon: Luggage, label: 'حقائب', category: 'نقل وسفر' },
  { name: 'Hotel', icon: Hotel, label: 'فندق', category: 'نقل وسفر' },
  { name: 'Mountain', icon: Mountain, label: 'جبل', category: 'نقل وسفر' },
  { name: 'Map', icon: Map, label: 'سفر', category: 'نقل وسفر' },
  
  // طعام ونمط حياة
  { name: 'Utensils', icon: Utensils, label: 'طعام', category: 'طعام ونمط حياة' },
  { name: 'Coffee', icon: Coffee, label: 'قهوة', category: 'طعام ونمط حياة' },
  { name: 'Pizza', icon: Pizza, label: 'بيتزا', category: 'طعام ونمط حياة' },
  { name: 'Wine', icon: Wine, label: 'نبيذ', category: 'طعام ونمط حياة' },
  { name: 'ChefHat', icon: ChefHat, label: 'طبخ', category: 'طعام ونمط حياة' },
  { name: 'Apple', icon: Apple, label: 'تفاح', category: 'طعام ونمط حياة' },
  { name: 'ShoppingBag', icon: ShoppingBag, label: 'تسوق', category: 'طعام ونمط حياة' },
  { name: 'Home', icon: Home, label: 'منزل', category: 'طعام ونمط حياة' },
  
  // تعليم وتعلم
  { name: 'GraduationCap', icon: GraduationCap, label: 'تعليم', category: 'تعليم وتعلم' },
  { name: 'BookOpen', icon: BookOpen, label: 'كتب', category: 'تعليم وتعلم' },
  { name: 'Library', icon: Library, label: 'مكتبة', category: 'تعليم وتعلم' },
  { name: 'Pen', icon: Pen, label: 'قلم', category: 'تعليم وتعلم' },
  { name: 'Pencil', icon: Pencil, label: 'قلم رصاص', category: 'تعليم وتعلم' },
  { name: 'Ruler', icon: Ruler, label: 'مسطرة', category: 'تعليم وتعلم' },
  { name: 'Glasses', icon: Glasses, label: 'نظارات', category: 'تعليم وتعلم' },
  { name: 'Presentation', icon: Presentation, label: 'عرض', category: 'تعليم وتعلم' },
  
  // طبيعة وبيئة
  { name: 'TreePine', icon: TreePine, label: 'شجرة', category: 'طبيعة وبيئة' },
  { name: 'Flower', icon: Flower, label: 'زهرة', category: 'طبيعة وبيئة' },
  { name: 'Sun', icon: Sun, label: 'شمس', category: 'طبيعة وبيئة' },
  { name: 'Cloud', icon: Cloud, label: 'سحابة', category: 'طبيعة وبيئة' },
  { name: 'Snowflake', icon: Snowflake, label: 'ثلج', category: 'طبيعة وبيئة' },
  { name: 'Umbrella', icon: Umbrella, label: 'مظلة', category: 'طبيعة وبيئة' },
  { name: 'Leaf', icon: Leaf, label: 'ورقة', category: 'طبيعة وبيئة' },
  { name: 'Sprout', icon: Sprout, label: 'براعم', category: 'طبيعة وبيئة' },
  { name: 'Waves', icon: Waves, label: 'أمواج', category: 'طبيعة وبيئة' },
  
  // مجتمع وتواصل
  { name: 'Users', icon: Users, label: 'مجتمع', category: 'مجتمع وتواصل' },
  { name: 'MessageCircle', icon: MessageCircle, label: 'رسائل', category: 'مجتمع وتواصل' },
  { name: 'Share', icon: Share, label: 'مشاركة', category: 'مجتمع وتواصل' },
  { name: 'ThumbsUp', icon: ThumbsUp, label: 'إعجاب', category: 'مجتمع وتواصل' },
  { name: 'Star', icon: Star, label: 'نجمة', category: 'مجتمع وتواصل' },
  { name: 'Handshake', icon: Handshake, label: 'مصافحة', category: 'مجتمع وتواصل' },
  { name: 'Group', icon: Group, label: 'مجموعة', category: 'مجتمع وتواصل' },
  { name: 'Baby', icon: Baby, label: 'طفل', category: 'مجتمع وتواصل' },
  
  // أمان وحماية
  { name: 'Lock', icon: Lock, label: 'قفل', category: 'أمان وحماية' },
  { name: 'Unlock', icon: Unlock, label: 'فتح', category: 'أمان وحماية' },
  { name: 'Key', icon: Key, label: 'مفتاح', category: 'أمان وحماية' },
  { name: 'ShieldCheck', icon: ShieldCheck, label: 'حماية', category: 'أمان وحماية' },
  { name: 'AlertTriangle', icon: AlertTriangle, label: 'تحذير', category: 'أمان وحماية' },
  { name: 'Bell', icon: Bell, label: 'جرس', category: 'أمان وحماية' },
  { name: 'Fingerprint', icon: Fingerprint, label: 'بصمة', category: 'أمان وحماية' },
  
  // أدوات ومرافق
  { name: 'Wrench', icon: Wrench, label: 'مفتاح ربط', category: 'أدوات ومرافق' },
  { name: 'Hammer', icon: Hammer, label: 'مطرقة', category: 'أدوات ومرافق' },
  { name: 'Cog', icon: Cog, label: 'إعدادات', category: 'أدوات ومرافق' },
  { name: 'Power', icon: Power, label: 'طاقة', category: 'أدوات ومرافق' },
  { name: 'Battery', icon: Battery, label: 'بطارية', category: 'أدوات ومرافق' },
  { name: 'Plug', icon: Plug, label: 'قابس', category: 'أدوات ومرافق' },
  { name: 'Archive', icon: Archive, label: 'أرشيف', category: 'أدوات ومرافق' },
  { name: 'Folder', icon: Folder, label: 'مجلد', category: 'أدوات ومرافق' },
  { name: 'File', icon: File, label: 'ملف', category: 'أدوات ومرافق' },
  { name: 'Scale', icon: Scale, label: 'قانون', category: 'أدوات ومرافق' },
  { name: 'Gavel', icon: Gavel, label: 'محكمة', category: 'أدوات ومرافق' },
  { name: 'Settings', icon: Settings, label: 'إعدادات', category: 'أدوات ومرافق' },
  
  // جغرافيا وخرائط
  { name: 'Navigation', icon: Navigation, label: 'ملاحة', category: 'جغرافيا وخرائط' },
  { name: 'Route', icon: Route, label: 'طريق', category: 'جغرافيا وخرائط' },
  { name: 'Signpost', icon: Signpost, label: 'لافتة', category: 'جغرافيا وخرائط' },
  { name: 'Milestone', icon: Milestone, label: 'معلم كيلومتري', category: 'جغرافيا وخرائط' },
  { name: 'Earth', icon: Earth, label: 'الأرض', category: 'جغرافيا وخرائط' },
  { name: 'Globe', icon: Globe, label: 'خريطة العالم', category: 'جغرافيا وخرائط' },
  { name: 'Palmtree', icon: Palmtree, label: 'نخلة', category: 'جغرافيا وخرائط' },
  { name: 'Tent', icon: Tent, label: 'خيمة', category: 'جغرافيا وخرائط' },
  { name: 'Church', icon: Church, label: 'كنيسة', category: 'جغرافيا وخرائط' },
  { name: 'Castle', icon: Castle, label: 'قلعة', category: 'جغرافيا وخرائط' },
  { name: 'Factory', icon: Factory, label: 'مصنع', category: 'جغرافيا وخرائط' },
  { name: 'TreeDeciduous', icon: TreeDeciduous, label: 'شجرة نفضية', category: 'جغرافيا وخرائط' },
  { name: 'Mountain', icon: Mountain, label: 'جبال', category: 'جغرافيا وخرائط' },
  { name: 'TreePine', icon: TreePine, label: 'شجرة صنوبر', category: 'جغرافيا وخرائط' },
  { name: 'Waves', icon: Waves, label: 'أمواج', category: 'جغرافيا وخرائط' },
  { name: 'Snowflake', icon: Snowflake, label: 'ثلوج', category: 'جغرافيا وخرائط' },
  { name: 'Sun', icon: Sun, label: 'شمس', category: 'جغرافيا وخرائط' },
  { name: 'Moon', icon: Moon, label: 'قمر', category: 'جغرافيا وخرائط' },
  { name: 'Wind', icon: Wind, label: 'رياح', category: 'جغرافيا وخرائط' },
  { name: 'Cloud', icon: Cloud, label: 'غيوم', category: 'جغرافيا وخرائط' },
  { name: 'Umbrella', icon: Umbrella, label: 'مظلة', category: 'جغرافيا وخرائط' },
  { name: 'Compass', icon: Compass, label: 'بوصلة', category: 'جغرافيا وخرائط' },
  { name: 'MapPin', icon: MapPin, label: 'موقع', category: 'جغرافيا وخرائط' },
  { name: 'Map', icon: Map, label: 'خريطة', category: 'جغرافيا وخرائط' },
  { name: 'Building', icon: Building, label: 'مباني', category: 'جغرافيا وخرائط' },
  { name: 'Landmark', icon: Landmark, label: 'معلم تاريخي', category: 'جغرافيا وخرائط' }
];

// Group icons by category for organized display
const iconsByCategory = enhancedAvailableIcons.reduce((acc, icon) => {
  if (!acc[icon.category]) {
    acc[icon.category] = [];
  }
  acc[icon.category].push(icon);
  return acc;
}, {} as Record<string, typeof enhancedAvailableIcons>);

export default function ArabicNewsManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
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
    excludeKeywords: [] as string[],
    isActive: true,
    updateFrequency: 60,
    feedWeight: 1.0
  });

  const [feedKeywordInput, setFeedKeywordInput] = useState('');
  const [feedExcludeKeywordInput, setFeedExcludeKeywordInput] = useState('');
  const [iconSelectorOpen, setIconSelectorOpen] = useState(false);
  const [iconSearchQuery, setIconSearchQuery] = useState('');

  // RSS Discovery state
  const [showRssDiscovery, setShowRssDiscovery] = useState(false);
  const [discoveryUrl, setDiscoveryUrl] = useState('');
  const [discoveredFeeds, setDiscoveredFeeds] = useState<Array<{url: string, title: string, type: string}>>([]);
  const [isDiscovering, setIsDiscovering] = useState(false);

  // Native Ads state
  const [showAddNativeAd, setShowAddNativeAd] = useState(false);
  const [showEditNativeAd, setShowEditNativeAd] = useState(false);
  const [editingNativeAd, setEditingNativeAd] = useState<any>(null);
  const [nativeAdForm, setNativeAdForm] = useState({
    title: '',
    url: '',
    subcategoryId: null as number | null,
    categoryId: null as number | null,
    countryId: null as number | null,
    isActive: true,
    expiresAt: ''
  });

  // Available icons for subcategories (use enhanced library)
  const availableIcons = enhancedAvailableIcons;



  // Fetch data
  const { data: allCategories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/admin/all-categories'],
  });

  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
  });

  const { data: subcategories } = useQuery({
    queryKey: ['/api/subcategories'],
  });

  const { data: feeds, refetch: refetchFeeds } = useQuery({
    queryKey: ['/api/rss-feeds'],
    staleTime: 5000, // Refresh more frequently to show status updates
  });

  const { data: nativeAds, refetch: refetchNativeAds } = useQuery({
    queryKey: ['/api/admin/native-ads'],
  });

  // Mutations
  // Native Ads mutations
  const createNativeAdMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/native-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create native ad');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/native-ads'] });
      setShowAddNativeAd(false);
      resetNativeAdForm();
      toast({
        title: "تم إنشاء المحتوى المدعوم",
        description: "تم إضافة المحتوى المدعوم بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في إنشاء المحتوى المدعوم",
        description: error.message || "حدث خطأ أثناء إنشاء المحتوى المدعوم",
        variant: "destructive",
      });
    }
  });

  const updateNativeAdMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/admin/native-ads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update native ad');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/native-ads'] });
      setShowEditNativeAd(false);
      setEditingNativeAd(null);
      resetNativeAdForm();
      toast({
        title: "تم تحديث المحتوى المدعوم",
        description: "تم تحديث المحتوى المدعوم بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في تحديث المحتوى المدعوم",
        description: error.message || "حدث خطأ أثناء تحديث المحتوى المدعوم",
        variant: "destructive",
      });
    }
  });

  const deleteNativeAdMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/native-ads/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete native ad');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/native-ads'] });
      toast({
        title: "تم حذف المحتوى المدعوم",
        description: "تم حذف المحتوى المدعوم بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في حذف المحتوى المدعوم",
        description: error.message || "حدث خطأ أثناء حذف المحتوى المدعوم",
        variant: "destructive",
      });
    }
  });

  // Reset native ad form
  const resetNativeAdForm = () => {
    setNativeAdForm({
      title: '',
      url: '',
      subcategoryId: null,
      categoryId: null,
      countryId: null,
      isActive: true,
      expiresAt: ''
    });
  };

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
      setShowAddFeed(false);
      setFeedForm({
        name: '',
        url: '',
        language: 'ar',
        keywords: [],
        excludeKeywords: [],
        isActive: true,
        updateFrequency: 60,
        feedWeight: 1.0
      });
      setFeedKeywordInput('');
      setFeedExcludeKeywordInput('');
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
      if (!response.ok) {
        throw new Error(`Failed to update subcategory: ${response.status}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories-with-subcategories'] });
      setShowEditSubcategory(false);
      setEditingSubcategory(null);
      toast({
        title: "تم تحديث التصنيف الفرعي",
        description: "تم تحديث التصنيف الفرعي بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في تحديث التصنيف الفرعي",
        description: error.message || "حدث خطأ أثناء تحديث التصنيف الفرعي",
        variant: "destructive",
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

  // Reorder subcategories mutation
  const reorderSubcategoriesMutation = useMutation({
    mutationFn: async (reorderedItems: any[]) => {
      const response = await fetch('/api/admin/subcategories/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subcategories: reorderedItems })
      });
      if (!response.ok) throw new Error('Failed to reorder subcategories');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subcategories'] });
      toast({
        title: "تم إعادة ترتيب التصنيفات الفرعية",
        description: "تم حفظ الترتيب الجديد بنجاح",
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

  const addFeedExcludeKeyword = () => {
    if (feedExcludeKeywordInput.trim() && !feedForm.excludeKeywords.includes(feedExcludeKeywordInput.trim())) {
      setFeedForm(prev => ({
        ...prev,
        excludeKeywords: [...prev.excludeKeywords, feedExcludeKeywordInput.trim()]
      }));
      setFeedExcludeKeywordInput('');
    }
  };

  const removeFeedExcludeKeyword = (keyword: string) => {
    setFeedForm(prev => ({
      ...prev,
      excludeKeywords: prev.excludeKeywords.filter(k => k !== keyword)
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
      excludeKeywords: feed.excludeKeywords || [],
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

  // RSS Discovery function
  const handleDiscoverRss = async () => {
    if (!discoveryUrl.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال رابط الموقع",
        variant: "destructive",
      });
      return;
    }

    setIsDiscovering(true);
    try {
      const response = await fetch('/api/admin/discover-rss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: discoveryUrl })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to discover RSS feeds');
      }

      const result = await response.json();
      setDiscoveredFeeds(result.feeds || []);
      
      toast({
        title: result.feeds?.length > 0 ? "نجح الاكتشاف" : "لم يتم العثور على RSS",
        description: result.message,
        variant: result.feeds?.length > 0 ? "default" : "destructive",
      });
    } catch (error: any) {
      toast({
        title: "خطأ في اكتشاف RSS",
        description: error.message || "حدث خطأ أثناء اكتشاف RSS feeds",
        variant: "destructive",
      });
      setDiscoveredFeeds([]);
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleSelectDiscoveredFeed = (feed: {url: string, title: string, type: string}) => {
    setFeedForm(prev => ({
      ...prev,
      url: feed.url,
      name: feed.title
    }));
    setShowRssDiscovery(false);
    setShowAddFeed(true);
    
    toast({
      title: "تم تحديد RSS Feed",
      description: `تم تحديد ${feed.title} - يمكنك الآن إضافة التفاصيل المتبقية`,
    });
  };

  // Handle drag end for subcategories reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      return;
    }

    const filteredSubcategories = getFilteredSubcategories();
    const activeIndex = filteredSubcategories?.findIndex((item: any) => item.id === active.id);
    const overIndex = filteredSubcategories?.findIndex((item: any) => item.id === over.id);
    
    if (activeIndex !== undefined && overIndex !== undefined) {
      const reorderedItems = arrayMove(filteredSubcategories, activeIndex, overIndex);
      
      // Update sort orders
      const itemsWithNewOrder = reorderedItems.map((item: any, index: number) => ({
        id: item.id,
        sortOrder: index
      }));
      
      reorderSubcategoriesMutation.mutate(itemsWithNewOrder);
    }
  };

  const getFilteredSubcategories = () => {
    if (!selectedCategory || !Array.isArray(subcategories)) return [];
    
    return subcategories.filter((sub: any) => {
      if (selectedCategory.type === 'category') {
        return sub.categoryId === selectedCategory.originalId;
      } else {
        // For countries, check both countryId and the temporary categoryId mapping
        // Since countries are temporarily mapped to categories during database transition
        if (sub.countryId === selectedCategory.originalId) {
          return true;
        }
        
        // Handle temporary mapping for countries during database transition
        // Each country ID maps to a corresponding category ID temporarily
        const countryToCategoryMapping: Record<number, number> = {
          1: 1,   // Egypt -> Politics
          2: 2,   // Saudi Arabia -> Sports  
          3: 3,   // UAE -> Technology
          4: 4,   // Qatar -> Business
          5: 5,   // Kuwait -> Entertainment
          6: 6,   // Bahrain -> Health
          7: 7,   // Oman -> Science
          8: 8,   // Jordan -> Culture
          9: 9,   // Lebanon -> Religion
          10: 1,  // Syria -> Politics (fallback)
          11: 1,  // Iraq -> Politics (fallback)
          12: 1,  // Palestine -> Politics (fallback)
          13: 1,  // Morocco -> Politics (fallback)
          14: 1,  // Algeria -> Politics (fallback)
          15: 1,  // Tunisia -> Politics (fallback)
          16: 1,  // Libya -> Politics (fallback)
          17: 1,  // Sudan -> Politics (fallback)
          18: 1,  // Somalia -> Politics (fallback)
          19: 1,  // Djibouti -> Politics (fallback)
          20: 1,  // Comoros -> Politics (fallback)
          21: 1,  // Mauritania -> Politics (fallback)
          22: 1   // Yemen -> Politics (fallback)
        };
        
        const mappedCategoryId = countryToCategoryMapping[selectedCategory.originalId] || 1;
        
        // For Egypt specifically, use name-based filtering for more precision
        if (selectedCategory.originalId === 1) { // Egypt
          return sub.categoryId === mappedCategoryId && 
                 (sub.nameAr.includes('المصري') || sub.nameEn.includes('Egypt') || sub.nameEn.includes('Masry'));
        }
        
        // For other countries, show all subcategories in their mapped category
        return sub.categoryId === mappedCategoryId;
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
              <div className="text-2xl font-bold text-[#EC4E20]">{Array.isArray(allCategories) ? allCategories.length : 0}</div>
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
                    {Array.isArray(allCategories) && (() => {
                      // Separate categories and countries
                      const categories = allCategories.filter((item: any) => item.type === 'category');
                      const countries = allCategories.filter((item: any) => item.type === 'country');
                      
                      // Sort each group alphabetically by Arabic name
                      const sortedCategories = categories.sort((a: any, b: any) => a.name.localeCompare(b.name, 'ar'));
                      const sortedCountries = countries.sort((a: any, b: any) => a.name.localeCompare(b.name, 'ar'));
                      
                      return (
                        <>
                          {/* Categories Section */}
                          {sortedCategories.length > 0 && (
                            <>
                              <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50 dark:bg-gray-800">
                                التصنيفات ({sortedCategories.length})
                              </div>
                              {sortedCategories.map((item: any) => (
                                <SelectItem key={item.id} value={item.id}>
                                  <div className="flex items-center gap-2">
                                    <span>{item.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </>
                          )}
                          
                          {/* Countries Section */}
                          {sortedCountries.length > 0 && (
                            <>
                              <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50 dark:bg-gray-800">
                                الدول ({sortedCountries.length})
                              </div>
                              {sortedCountries.map((item: any) => (
                                <SelectItem key={item.id} value={item.id}>
                                  <div className="flex items-center gap-2">
                                    {item.flag && <span>{item.flag}</span>}
                                    <span>{item.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </>
                          )}
                        </>
                      );
                    })()}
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
                          items={getFilteredSubcategories().map((sub: any) => sub.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="space-y-2">
                            {getFilteredSubcategories().map((subcategory: any) => (
                              <SortableSubcategoryItem
                                key={subcategory.id}
                                subcategory={subcategory}
                                feeds={feeds}
                                onEdit={handleEditSubcategory}
                                onDelete={handleDeleteSubcategory}
                                onToggleStatus={handleToggleSubcategoryStatus}
                              />
                            ))}
                            {getFilteredSubcategories().length === 0 && (
                              <div className="text-center py-8 text-gray-500">
                                <Globe className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                <p>لا توجد تصنيفات فرعية لهذا العنصر</p>
                                <p className="text-sm">أضف تصنيف فرعي للبدء</p>
                              </div>
                            )}
                          </div>
                        </SortableContext>
                      </DndContext>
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

                <div className="flex gap-2">
                  <Dialog open={showRssDiscovery} onOpenChange={setShowRssDiscovery}>
                    <DialogTrigger asChild>
                      <Button 
                        size="sm" 
                        disabled={!selectedSubcategoryId}
                        variant="outline"
                        className="flex-1"
                      >
                        <Search className="h-4 w-4 ml-2" />
                        اكتشاف RSS
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>اكتشاف RSS Feeds</DialogTitle>
                        <DialogDescription>
                          أدخل رابط الموقع لاكتشاف RSS feeds المتاحة تلقائياً
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="discoveryUrl">رابط الموقع</Label>
                          <Input
                            id="discoveryUrl"
                            value={discoveryUrl}
                            onChange={(e) => setDiscoveryUrl(e.target.value)}
                            placeholder="https://example.com"
                          />
                        </div>
                        <Button
                          onClick={handleDiscoverRss}
                          disabled={isDiscovering || !discoveryUrl.trim()}
                          className="w-full"
                        >
                          {isDiscovering ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin ml-2" />
                              جاري الاكتشاف...
                            </>
                          ) : (
                            <>
                              <Search className="h-4 w-4 ml-2" />
                              اكتشاف RSS Feeds
                            </>
                          )}
                        </Button>
                        
                        {discoveredFeeds.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-medium">RSS Feeds المكتشفة:</h4>
                            {discoveredFeeds.map((feed, index) => (
                              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                <div className="flex-1">
                                  <div className="font-medium">{feed.title}</div>
                                  <div className="text-sm text-gray-500 truncate">{feed.url}</div>
                                  <Badge variant="outline" className="text-xs mt-1">
                                    {feed.type === 'direct' ? 'RSS مباشر' : 
                                     feed.type === 'autodiscovery' ? 'اكتشاف تلقائي' : 'نمط شائع'}
                                  </Badge>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => handleSelectDiscoveredFeed(feed)}
                                >
                                  اختيار
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={showAddFeed} onOpenChange={setShowAddFeed}>
                    <DialogTrigger asChild>
                      <Button 
                        size="sm" 
                        disabled={!selectedSubcategoryId}
                        className="flex-1"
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
                        <Label>الكلمات المفتاحية للتضمين (Include Keywords)</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={feedKeywordInput}
                            onChange={(e) => setFeedKeywordInput(e.target.value)}
                            placeholder="أضف كلمة مفتاحية للتضمين"
                            onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                          />
                          <Button type="button" onClick={addFeedKeyword} size="sm">
                            إضافة
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {feedForm.keywords.map((keyword, index) => (
                            <Badge key={index} variant="secondary" className="cursor-pointer bg-green-100 text-green-800"
                              onClick={() => removeFeedKeyword(keyword)}>
                              ✓ {keyword} ×
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          ستعرض الأخبار التي تحتوي على هذه الكلمات المفتاحية فقط
                        </p>
                      </div>

                      <div>
                        <Label>الكلمات المفتاحية للاستبعاد (Exclude Keywords)</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={feedExcludeKeywordInput}
                            onChange={(e) => setFeedExcludeKeywordInput(e.target.value)}
                            placeholder="أضف كلمة مفتاحية للاستبعاد"
                            onKeyPress={(e) => e.key === 'Enter' && addFeedExcludeKeyword()}
                          />
                          <Button type="button" onClick={addFeedExcludeKeyword} size="sm">
                            إضافة
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {feedForm.excludeKeywords.map((keyword, index) => (
                            <Badge key={index} variant="secondary" className="cursor-pointer bg-red-100 text-red-800"
                              onClick={() => removeFeedExcludeKeyword(keyword)}>
                              🚫 {keyword} ×
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          سيتم استبعاد الأخبار التي تحتوي على هذه الكلمات المفتاحية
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
                </div>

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
                            آخر فحص: {new Date(feed.lastChecked).toLocaleString('en-GB')}
                          </div>
                        )}
                        {feed.keywords && feed.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="text-xs text-gray-600">تضمين:</span>
                            {feed.keywords.map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs bg-green-50 text-green-800 border-green-300">
                                ✓ {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {feed.excludeKeywords && feed.excludeKeywords.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="text-xs text-gray-600">استبعاد:</span>
                            {feed.excludeKeywords.map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs bg-red-50 text-red-800 border-red-300">
                                🚫 {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center">
                          <Switch 
                            checked={feed.isActive} 
                            onCheckedChange={() => handleToggleFeedStatus(feed)}
                          />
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
                <div className="relative">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-between mt-2"
                    onClick={() => setIconSelectorOpen(!iconSelectorOpen)}
                  >
                    <div className="flex items-center gap-2">
                      {subcategoryForm.icon && getGlobalIconComponent(subcategoryForm.icon, feeds)}
                      <span>{subcategoryForm.icon || "اختر أيقونة"}</span>
                    </div>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  
                  {iconSelectorOpen && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border rounded-md shadow-lg max-h-96 overflow-hidden">
                      <div className="p-3 border-b">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder="البحث في الأيقونات..."
                            className="w-full pl-10 pr-3 py-2 border rounded-md text-sm"
                            value={iconSearchQuery}
                            onChange={(e) => setIconSearchQuery(e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div className="max-h-80 overflow-y-auto">
                        {/* RSS Feed Favicons Section */}
                        {(() => {
                          const subcategoryFeeds = Array.isArray(feeds) ? feeds.filter((feed: any) => feed.subcategoryId === editingSubcategory?.id) : [];
                          
                          if (subcategoryFeeds.length > 0) {
                            const filteredFeeds = subcategoryFeeds.filter((feed: any) =>
                              feed.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) ||
                              'favicon'.includes(iconSearchQuery.toLowerCase()) ||
                              'مصادر الأخبار'.includes(iconSearchQuery)
                            );
                            
                            if (filteredFeeds.length > 0) {
                              return (
                                <div className="p-3 border-b bg-blue-50">
                                  <h4 className="text-sm font-semibold text-blue-700 mb-2 text-right">
                                    أيقونات مصادر الأخبار ({filteredFeeds.length})
                                  </h4>
                                  <div className="grid grid-cols-6 gap-2">
                                    {filteredFeeds.map((feed: any) => {
                                      const faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(feed.url).hostname}&sz=32`;
                                      const faviconKey = `favicon-${feed.id}`;
                                      
                                      return (
                                        <button
                                          key={faviconKey}
                                          type="button"
                                          className={`p-2 rounded-md border hover:bg-blue-100 transition-colors ${
                                            subcategoryForm.icon === faviconKey ? 'bg-blue-100 border-blue-300' : 'border-blue-200'
                                          }`}
                                          onClick={() => {
                                            setSubcategoryForm(prev => ({ ...prev, icon: faviconKey }));
                                            setIconSelectorOpen(false);
                                            setIconSearchQuery('');
                                          }}
                                          title={`${feed.name} - Favicon`}
                                        >
                                          <img 
                                            src={faviconUrl} 
                                            alt={feed.name}
                                            className="h-5 w-5 object-contain"
                                            onError={(e) => {
                                              // Fallback to RSS icon if favicon fails to load
                                              const img = e.target as HTMLImageElement;
                                              img.style.display = 'none';
                                              const parent = img.parentElement;
                                              if (parent) {
                                                const rssIcon = document.createElement('div');
                                                rssIcon.innerHTML = '📡';
                                                rssIcon.className = 'h-5 w-5 flex items-center justify-center text-[#EC4E20]';
                                                parent.appendChild(rssIcon);
                                              }
                                            }}
                                          />
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            }
                          }
                          return null;
                        })()}
                        
                        {/* Standard Icons */}
                        {Object.entries(iconsByCategory).map(([categoryName, categoryIcons]: [string, any[]]) => {
                          const filteredIcons = categoryIcons.filter((iconOption: any) => 
                            iconOption.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) ||
                            iconOption.label.toLowerCase().includes(iconSearchQuery.toLowerCase()) ||
                            categoryName.includes(iconSearchQuery)
                          );
                          
                          if (filteredIcons.length === 0) return null;
                          
                          return (
                            <div key={categoryName} className="p-3 border-b last:border-b-0">
                              <h4 className="text-sm font-semibold text-gray-700 mb-2 text-right">
                                {categoryName}
                              </h4>
                              <div className="grid grid-cols-6 gap-2">
                                {filteredIcons.map((iconOption: any) => {
                                  const IconComponent = iconOption.icon;
                                  return (
                                    <button
                                      key={iconOption.name}
                                      type="button"
                                      className={`p-2 rounded-md border hover:bg-gray-50 transition-colors ${
                                        subcategoryForm.icon === iconOption.name ? 'bg-blue-50 border-blue-200' : 'border-gray-200'
                                      }`}
                                      onClick={() => {
                                        setSubcategoryForm(prev => ({ ...prev, icon: iconOption.name }));
                                        setIconSelectorOpen(false);
                                        setIconSearchQuery('');
                                      }}
                                      title={iconOption.label}
                                    >
                                      <IconComponent className="h-5 w-5 text-[#EC4E20]" />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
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
                <div className="flex gap-2">
                  <Input
                    id="editFeedUrl"
                    value={feedForm.url}
                    onChange={(e) => setFeedForm(prev => ({ ...prev, url: e.target.value }))}
                    placeholder="https://example.com/feed.xml"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => feedForm.url && testUrlMutation.mutate(feedForm.url)}
                    disabled={!feedForm.url || testUrlMutation.isPending}
                  >
                    {testUrlMutation.isPending ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin ml-2" />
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
                <Label>الكلمات المفتاحية للتضمين (Include Keywords)</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={feedKeywordInput}
                    onChange={(e) => setFeedKeywordInput(e.target.value)}
                    placeholder="أضف كلمة مفتاحية للتضمين"
                    onKeyPress={(e) => e.key === 'Enter' && addFeedKeyword()}
                  />
                  <Button type="button" onClick={addFeedKeyword} size="sm">
                    إضافة
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {feedForm.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer bg-green-100 text-green-800"
                      onClick={() => removeFeedKeyword(keyword)}>
                      ✓ {keyword} ×
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  ستعرض الأخبار التي تحتوي على هذه الكلمات المفتاحية فقط
                </p>
              </div>

              <div>
                <Label>الكلمات المفتاحية للاستبعاد (Exclude Keywords)</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={feedExcludeKeywordInput}
                    onChange={(e) => setFeedExcludeKeywordInput(e.target.value)}
                    placeholder="أضف كلمة مفتاحية للاستبعاد"
                    onKeyPress={(e) => e.key === 'Enter' && addFeedExcludeKeyword()}
                  />
                  <Button type="button" onClick={addFeedExcludeKeyword} size="sm">
                    إضافة
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {feedForm.excludeKeywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer bg-red-100 text-red-800"
                      onClick={() => removeFeedExcludeKeyword(keyword)}>
                      🚫 {keyword} ×
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  سيتم استبعاد الأخبار التي تحتوي على هذه الكلمات المفتاحية
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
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

        {/* Native Ads Management Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              إدارة المحتوى المدعوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <DollarSign className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">المحتوى المدعوم</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      يمكنك إضافة روابط مدعومة لكل تصنيف أو دولة. هذه الروابط ستظهر كبطاقة منفصلة
                      مع تسمية "محتوى مدعوم" في صفحات التصنيفات والدول.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => setShowAddNativeAd(true)}
                  className="flex-1 bg-[#EC4E20] hover:bg-[#FF9505] text-white"
                >
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة محتوى مدعوم جديد
                </Button>
              </div>

              {/* Native Ads List */}
              {Array.isArray(nativeAds) && nativeAds.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h5 className="font-medium text-gray-900 dark:text-white">المحتوى المدعوم الحالي</h5>
                  {nativeAds.map((ad: any) => (
                    <div key={ad.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex-1">
                        <h6 className="font-medium text-gray-900 dark:text-white">{ad.title}</h6>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{ad.url}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={ad.isActive ? "default" : "secondary"}>
                            {ad.isActive ? "نشط" : "غير نشط"}
                          </Badge>
                          {ad.expiresAt && (
                            <span className="text-xs text-gray-500">
                              ينتهي: {new Date(ad.expiresAt).toLocaleDateString('ar-AE')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingNativeAd(ad);
                            setNativeAdForm({
                              title: ad.title,
                              url: ad.url,
                              subcategoryId: ad.subcategoryId,
                              categoryId: ad.categoryId,
                              countryId: ad.countryId,
                              isActive: ad.isActive,
                              expiresAt: ad.expiresAt ? new Date(ad.expiresAt).toISOString().split('T')[0] : ''
                            });
                            setShowEditNativeAd(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm('هل تريد حذف هذا المحتوى المدعوم؟')) {
                              // Delete native ad
                              deleteNativeAdMutation.mutate(ad.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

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

      {/* Add Native Ad Dialog */}
      <Dialog open={showAddNativeAd} onOpenChange={setShowAddNativeAd}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">إضافة محتوى مدعوم جديد</DialogTitle>
            <DialogDescription className="text-right">
              أضف محتوى مدعوم جديد (المحتوى المدعوم) لعرضه في الموقع
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="nativeAdTitle" className="text-right block">العنوان</Label>
              <Input
                id="nativeAdTitle"
                value={nativeAdForm.title}
                onChange={(e) => setNativeAdForm({...nativeAdForm, title: e.target.value})}
                placeholder="عنوان المحتوى المدعوم"
                className="text-right"
                dir="rtl"
              />
            </div>

            <div>
              <Label htmlFor="nativeAdUrl" className="text-right block">الرابط</Label>
              <Input
                id="nativeAdUrl"
                value={nativeAdForm.url}
                onChange={(e) => setNativeAdForm({...nativeAdForm, url: e.target.value})}
                placeholder="https://example.com"
                className="text-left"
                dir="ltr"
              />
            </div>

            <div>
              <Label className="text-right block">التصنيف أو الدولة</Label>
              <Select 
                value={
                  nativeAdForm.categoryId ? `category-${nativeAdForm.categoryId}` : 
                  nativeAdForm.countryId ? `country-${nativeAdForm.countryId}` : ""
                } 
                onValueChange={(value) => {
                  const [type, id] = value.split('-');
                  if (type === 'category') {
                    setNativeAdForm({
                      ...nativeAdForm, 
                      categoryId: parseInt(id), 
                      countryId: null,
                      subcategoryId: null
                    });
                  } else if (type === 'country') {
                    setNativeAdForm({
                      ...nativeAdForm, 
                      countryId: parseInt(id), 
                      categoryId: null,
                      subcategoryId: null
                    });
                  }
                }}
              >
                <SelectTrigger className="text-right" dir="rtl">
                  <SelectValue placeholder="اختر التصنيف أو الدولة" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {/* Categories Section */}
                  <div className="p-2 text-xs font-medium text-gray-500 border-b">التصنيفات</div>
                  {Array.isArray(categories) && categories.map((category: any) => (
                    <SelectItem key={`category-${category.id}`} value={`category-${category.id}`}>
                      {category.nameAr}
                    </SelectItem>
                  ))}
                  
                  {/* Countries Section */}
                  <div className="p-2 text-xs font-medium text-gray-500 border-b">الدول</div>
                  {Array.isArray(allCategories) && allCategories
                    .filter((item: any) => item.type === 'country')
                    .map((country: any) => (
                      <SelectItem key={`country-${country.originalId}`} value={`country-${country.originalId}`}>
                        {country.nameAr}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-right block">حالة التفعيل</Label>
                <Select 
                  value={nativeAdForm.isActive ? "true" : "false"} 
                  onValueChange={(value) => setNativeAdForm({...nativeAdForm, isActive: value === "true"})}
                >
                  <SelectTrigger className="text-right" dir="rtl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent dir="rtl">
                    <SelectItem value="true">نشط</SelectItem>
                    <SelectItem value="false">غير نشط</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="expiresAt" className="text-right block">تاريخ الانتهاء</Label>
                <Input
                  id="expiresAt"
                  type="date"
                  value={nativeAdForm.expiresAt}
                  onChange={(e) => setNativeAdForm({...nativeAdForm, expiresAt: e.target.value})}
                  className="text-right"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex-row-reverse gap-2">
            <Button 
              onClick={() => {
                const adData = {
                  ...nativeAdForm,
                  expiresAt: nativeAdForm.expiresAt ? new Date(nativeAdForm.expiresAt).toISOString() : null
                };
                createNativeAdMutation.mutate(adData);
              }}
              disabled={createNativeAdMutation.isPending || !nativeAdForm.title || !nativeAdForm.url}
              className="bg-[#EC4E20] hover:bg-[#FF9505] text-white"
            >
              {createNativeAdMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 ml-2 animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء المحتوى المدعوم
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => {
              setShowAddNativeAd(false);
              resetNativeAdForm();
            }}>
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Native Ad Dialog */}
      <Dialog open={showEditNativeAd} onOpenChange={setShowEditNativeAd}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">تعديل المحتوى المدعوم</DialogTitle>
            <DialogDescription className="text-right">
              تعديل بيانات المحتوى المدعوم
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="editNativeAdTitle" className="text-right block">العنوان</Label>
              <Input
                id="editNativeAdTitle"
                value={nativeAdForm.title}
                onChange={(e) => setNativeAdForm({...nativeAdForm, title: e.target.value})}
                placeholder="عنوان المحتوى المدعوم"
                className="text-right"
                dir="rtl"
              />
            </div>

            <div>
              <Label htmlFor="editNativeAdUrl" className="text-right block">الرابط</Label>
              <Input
                id="editNativeAdUrl"
                value={nativeAdForm.url}
                onChange={(e) => setNativeAdForm({...nativeAdForm, url: e.target.value})}
                placeholder="https://example.com"
                className="text-left"
                dir="ltr"
              />
            </div>

            <div>
              <Label className="text-right block">التصنيف أو الدولة</Label>
              <Select 
                value={
                  nativeAdForm.categoryId ? `category-${nativeAdForm.categoryId}` : 
                  nativeAdForm.countryId ? `country-${nativeAdForm.countryId}` : ""
                } 
                onValueChange={(value) => {
                  const [type, id] = value.split('-');
                  if (type === 'category') {
                    setNativeAdForm({
                      ...nativeAdForm, 
                      categoryId: parseInt(id), 
                      countryId: null,
                      subcategoryId: null
                    });
                  } else if (type === 'country') {
                    setNativeAdForm({
                      ...nativeAdForm, 
                      countryId: parseInt(id), 
                      categoryId: null,
                      subcategoryId: null
                    });
                  }
                }}
              >
                <SelectTrigger className="text-right" dir="rtl">
                  <SelectValue placeholder="اختر التصنيف أو الدولة" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {/* Categories Section */}
                  <div className="p-2 text-xs font-medium text-gray-500 border-b">التصنيفات</div>
                  {Array.isArray(categories) && categories.map((category: any) => (
                    <SelectItem key={`category-${category.id}`} value={`category-${category.id}`}>
                      {category.nameAr}
                    </SelectItem>
                  ))}
                  
                  {/* Countries Section */}
                  <div className="p-2 text-xs font-medium text-gray-500 border-b">الدول</div>
                  {Array.isArray(allCategories) && allCategories
                    .filter((item: any) => item.type === 'country')
                    .map((country: any) => (
                      <SelectItem key={`country-${country.originalId}`} value={`country-${country.originalId}`}>
                        {country.nameAr}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-right block">حالة التفعيل</Label>
                <Select 
                  value={nativeAdForm.isActive ? "true" : "false"} 
                  onValueChange={(value) => setNativeAdForm({...nativeAdForm, isActive: value === "true"})}
                >
                  <SelectTrigger className="text-right" dir="rtl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent dir="rtl">
                    <SelectItem value="true">نشط</SelectItem>
                    <SelectItem value="false">غير نشط</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="editExpiresAt" className="text-right block">تاريخ الانتهاء</Label>
                <Input
                  id="editExpiresAt"
                  type="date"
                  value={nativeAdForm.expiresAt}
                  onChange={(e) => setNativeAdForm({...nativeAdForm, expiresAt: e.target.value})}
                  className="text-right"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex-row-reverse gap-2">
            <Button 
              onClick={() => {
                if (editingNativeAd) {
                  const adData = {
                    ...nativeAdForm,
                    expiresAt: nativeAdForm.expiresAt ? new Date(nativeAdForm.expiresAt).toISOString() : null
                  };
                  updateNativeAdMutation.mutate({ id: editingNativeAd.id, data: adData });
                }
              }}
              disabled={updateNativeAdMutation.isPending || !nativeAdForm.title || !nativeAdForm.url}
              className="bg-[#EC4E20] hover:bg-[#FF9505] text-white"
            >
              {updateNativeAdMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 ml-2 animate-spin" />
                  جاري التحديث...
                </>
              ) : (
                <>
                  <Edit className="h-4 w-4 ml-2" />
                  تحديث المحتوى المدعوم
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setShowEditNativeAd(false)}>
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminDashboard>
  );
}