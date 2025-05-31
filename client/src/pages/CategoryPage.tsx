import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, FlaskConical, HeartPulse, Palette } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignInModal } from "@/components/SignInModal";
import { useState } from "react";
import type { Category } from "@shared/schema";

interface SubCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const getCategorySubcategories = (categoryName: string): SubCategory[] => {
  const subcategoriesMap: Record<string, SubCategory[]> = {
    // Countries - All 22 Arab countries with 8 categories each
    'saudi-arabia': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في المملكة العربية السعودية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في السعودية' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في السعودية' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات السعودية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في السعودية' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في السعودية' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات السعودية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار والمواقع التراثية' }
    ],
    'uae': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في دولة الإمارات العربية المتحدة' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في الإمارات' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في الإمارات' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الإماراتية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في الإمارات' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في الإمارات' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الإماراتية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والمعالم السياحية في الإمارات' }
    ],
    'egypt': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جمهورية مصر العربية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في مصر' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في مصر' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات المصرية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في مصر' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في مصر' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات المصرية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار الفرعونية في مصر' }
    ],
    'qatar': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في دولة قطر' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في قطر' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في قطر' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية وكأس العالم في قطر' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في قطر' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في قطر' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات القطرية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والمعالم السياحية في قطر' }
    ],
    'kuwait': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في دولة الكويت' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في الكويت' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في الكويت' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الكويتية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في الكويت' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في الكويت' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الكويتية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والمعالم التاريخية في الكويت' }
    ],
    'bahrain': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في مملكة البحرين' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والمصرفية في البحرين' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في البحرين' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية وسباق الفورمولا ون في البحرين' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في البحرين' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في البحرين' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات البحرينية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار التاريخية في البحرين' }
    ],
    'oman': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في سلطنة عُمان' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في عُمان' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في عُمان' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات العُمانية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في عُمان' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في عُمان' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات العُمانية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والطبيعة الخلابة في عُمان' }
    ],
    'jordan': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في المملكة الأردنية الهاشمية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في الأردن' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في الأردن' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الأردنية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في الأردن' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في الأردن' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الأردنية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار في البتراء والأردن' }
    ],
    'lebanon': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية اللبنانية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والمصرفية في لبنان' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في لبنان' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات اللبنانية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في لبنان' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في لبنان' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات اللبنانية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والمعالم التاريخية في لبنان' }
    ],
    'syria': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية العربية السورية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في سوريا' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في سوريا' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات السورية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في سوريا' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في سوريا' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات السورية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار التاريخية في سوريا' }
    ],
    'palestine': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في دولة فلسطين' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في فلسطين' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في فلسطين' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الفلسطينية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في فلسطين' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في فلسطين' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الفلسطينية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والمقدسات في فلسطين' }
    ],
    'iraq': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جمهورية العراق' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والنفطية في العراق' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في العراق' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات العراقية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في العراق' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في العراق' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات العراقية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار الحضارية في العراق' }
    ],
    'libya': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في دولة ليبيا' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والنفطية في ليبيا' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في ليبيا' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الليبية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في ليبيا' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في ليبيا' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الليبية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار الرومانية في ليبيا' }
    ],
    'tunisia': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية التونسية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في تونس' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في تونس' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات التونسية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في تونس' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في تونس' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات التونسية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار القرطاجية في تونس' }
    ],
    'algeria': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية الجزائرية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والغازية في الجزائر' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في الجزائر' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الجزائرية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في الجزائر' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في الجزائر' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الجزائرية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والصحراء الكبرى في الجزائر' }
    ],
    'morocco': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في المملكة المغربية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في المغرب' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في المغرب' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية وكأس العالم في المغرب' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في المغرب' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في المغرب' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات المغربية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة في مراكش وفاس والدار البيضاء' }
    ],
    'sudan': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جمهورية السودان' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والزراعية في السودان' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في السودان' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات السودانية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في السودان' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في السودان' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات السودانية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار النوبية في السودان' }
    ],
    'somalia': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جمهورية الصومال' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والتجارية في الصومال' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في الصومال' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الصومالية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في الصومال' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في الصومال' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الصومالية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والساحل الصومالي' }
    ],
    'djibouti': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جمهورية جيبوتي' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والمواني في جيبوتي' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في جيبوتي' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الجيبوتية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في جيبوتي' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في جيبوتي' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الجيبوتية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والطبيعة البركانية في جيبوتي' }
    ],
    'comoros': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في جزر القمر' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والزراعية في جزر القمر' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في جزر القمر' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات القمرية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في جزر القمر' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في جزر القمر' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات القمرية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والجزر الاستوائية في جزر القمر' }
    ],
    'mauritania': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية الموريتانية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والثروة السمكية في موريتانيا' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في موريتانيا' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات الموريتانية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في موريتانيا' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في موريتانيا' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات الموريتانية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والصحراء في موريتانيا' }
    ],
    'yemen': [
      { id: 'politics', name: 'Politics', nameAr: 'السياسة', icon: BookOpen, description: 'الأخبار السياسية في الجمهورية اليمنية' },
      { id: 'economy', name: 'Economy', nameAr: 'الاقتصاد', icon: BookOpen, description: 'الأخبار الاقتصادية والنفطية في اليمن' },
      { id: 'society', name: 'Society', nameAr: 'المجتمع', icon: BookOpen, description: 'الأخبار الاجتماعية والثقافية في اليمن' },
      { id: 'sports', name: 'Sports', nameAr: 'الرياضة', icon: BookOpen, description: 'الأخبار الرياضية والبطولات اليمنية' },
      { id: 'technology', name: 'Technology', nameAr: 'التكنولوجيا', icon: BookOpen, description: 'التطورات التقنية والرقمية في اليمن' },
      { id: 'health', name: 'Health', nameAr: 'الصحة', icon: BookOpen, description: 'أخبار الصحة والرعاية الطبية في اليمن' },
      { id: 'education', name: 'Education', nameAr: 'التعليم', icon: BookOpen, description: 'أخبار التعليم والجامعات اليمنية' },
      { id: 'tourism', name: 'Tourism', nameAr: 'السياحة', icon: BookOpen, description: 'السياحة والآثار التاريخية في اليمن' }
    ],
    
    // Original categories
    'دين': [
      {
        id: 'quran',
        name: 'Quran',
        nameAr: 'القرآن الكريم',
        icon: BookOpen,
        description: 'تفسير وتلاوة القرآن الكريم'
      },
      {
        id: 'hadith',
        name: 'Hadith',
        nameAr: 'الحديث الشريف',
        icon: BookOpen,
        description: 'أحاديث النبي محمد صلى الله عليه وسلم'
      },
      {
        id: 'fiqh',
        name: 'Fiqh',
        nameAr: 'الفقه الإسلامي',
        icon: BookOpen,
        description: 'الأحكام الشرعية والفتاوى'
      },
      {
        id: 'islamic-history',
        name: 'Islamic History',
        nameAr: 'التاريخ الإسلامي',
        icon: BookOpen,
        description: 'تاريخ الإسلام والحضارة الإسلامية'
      }
    ],
    'علوم': [
      {
        id: 'physics',
        name: 'Physics',
        nameAr: 'الفيزياء',
        icon: FlaskConical,
        description: 'علم الفيزياء والاكتشافات العلمية'
      },
      {
        id: 'chemistry',
        name: 'Chemistry',
        nameAr: 'الكيمياء',
        icon: FlaskConical,
        description: 'علم الكيمياء والتفاعلات'
      },
      {
        id: 'biology',
        name: 'Biology',
        nameAr: 'الأحياء',
        icon: FlaskConical,
        description: 'علم الأحياء والطبيعة'
      },
      {
        id: 'astronomy',
        name: 'Astronomy',
        nameAr: 'علم الفلك',
        icon: FlaskConical,
        description: 'علم الفلك والفضاء'
      }
    ],
    'صحة': [
      {
        id: 'medicine',
        name: 'Medicine',
        nameAr: 'الطب',
        icon: HeartPulse,
        description: 'الأخبار الطبية والعلاجات'
      },
      {
        id: 'nutrition',
        name: 'Nutrition',
        nameAr: 'التغذية',
        icon: HeartPulse,
        description: 'التغذية الصحية والحميات'
      },
      {
        id: 'fitness',
        name: 'Fitness',
        nameAr: 'اللياقة البدنية',
        icon: HeartPulse,
        description: 'التمارين الرياضية واللياقة'
      },
      {
        id: 'mental-health',
        name: 'Mental Health',
        nameAr: 'الصحة النفسية',
        icon: HeartPulse,
        description: 'الصحة النفسية والعلاج النفسي'
      }
    ],
    'ثقافة': [
      {
        id: 'literature',
        name: 'Literature',
        nameAr: 'الأدب',
        icon: Palette,
        description: 'الأدب العربي والعالمي'
      },
      {
        id: 'arts',
        name: 'Arts',
        nameAr: 'الفنون',
        icon: Palette,
        description: 'الفنون التشكيلية والبصرية'
      },
      {
        id: 'music',
        name: 'Music',
        nameAr: 'الموسيقى',
        icon: Palette,
        description: 'الموسيقى العربية والعالمية'
      },
      {
        id: 'theater',
        name: 'Theater',
        nameAr: 'المسرح',
        icon: Palette,
        description: 'المسرح والعروض الثقافية'
      }
    ]
  };

  return subcategoriesMap[categoryName] || [];
};

interface CategoryPageProps {
  category: string;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const [showSignIn, setShowSignIn] = useState(false);
  const subcategories = getCategorySubcategories(category);

  return (
    <>
      <Header onOpenAuth={() => setShowSignIn(true)} />
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Breadcrumb */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <span>الرئيسية</span>
              <ArrowRight className="h-4 w-4" />
              <span className="text-[#EC4E20]">{category}</span>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {category}
            </h1>
            <p className="text-gray-600 max-w-2xl">
              أحدث الأخبار في مجال {category}
            </p>
          </div>

        {/* Subcategories Grid */}
        {subcategories.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">الأقسام الفرعية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {subcategories.map((subcat) => {
                const IconComponent = subcat.icon;
                return (
                  <Card key={subcat.id} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                    <CardContent className="p-6 text-center">
                      <div className="mb-4">
                        <div className="w-12 h-12 bg-[#EC4E20]/10 rounded-full flex items-center justify-center mx-auto group-hover:bg-[#EC4E20]/20 transition-colors">
                          <IconComponent className="h-6 w-6 text-[#EC4E20]" />
                        </div>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {subcat.nameAr}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {subcat.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

          {/* News Section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">أحدث الأخبار</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <Card key={item} className="group hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                  <CardContent className="p-0">
                    <div className="aspect-video bg-gray-200 rounded-t-lg mb-4"></div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#EC4E20] transition-colors">
                        عنوان الخبر هنا - نص تجريبي لعرض شكل الخبر
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                        هذا نص تجريبي لعرض مقتطف من الخبر. يمكن أن يحتوي على معلومات مهمة حول الموضوع...
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>المصدر</span>
                        <span>منذ ساعتين</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} />
    </>
  );
}

export default CategoryPage;