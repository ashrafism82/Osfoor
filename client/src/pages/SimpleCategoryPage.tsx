import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useLocation } from "wouter";
import AdminControlledCategoryPage from "./AdminControlledCategoryPage";
import NotFound from "./not-found";

interface SimpleCategoryPageProps {
  category: string;
}

// List of valid categories that should use AdminControlledCategoryPage
const validCategories = [
  'politics', 'sports', 'technology', 'business', 'entertainment', 
  'health', 'science', 'culture', 'religion'
];

export function SimpleCategoryPage({ category }: SimpleCategoryPageProps) {
  const [, setLocation] = useLocation();
  
  // Check if this is a valid category
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
  });

  useEffect(() => {
    // If we have categories data, check if this category exists
    if (categories) {
      const categoryExists = Array.isArray(categories) && categories.some((cat: any) => 
        cat.name.toLowerCase() === category.toLowerCase() ||
        cat.nameAr === category
      );
      
      // If category doesn't exist, redirect to 404
      if (!categoryExists && !validCategories.includes(category.toLowerCase())) {
        setLocation('/404');
        return;
      }
    }
  }, [categories, category, setLocation]);

  // If it's a valid hardcoded category, use AdminControlledCategoryPage
  if (validCategories.includes(category.toLowerCase())) {
    return <AdminControlledCategoryPage category={category} />;
  }

  // If categories are still loading, show loading state
  if (!categories) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EC4E20] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // Check if category exists in database
  const categoryExists = Array.isArray(categories) && categories.some((cat: any) => 
    cat.name.toLowerCase() === category.toLowerCase() ||
    cat.nameAr === category
  );

  if (!categoryExists) {
    return <NotFound />;
  }

  // If category exists in database, use AdminControlledCategoryPage
  return <AdminControlledCategoryPage category={category} />;
}

export default SimpleCategoryPage;